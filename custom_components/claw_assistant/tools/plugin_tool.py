"""插件管理工具（PluginManagerTool）。

从 misc_tools.py 拆出（行为未变）。misc_tools 仍然 re-export 这里的符号，
所以外部 import 路径不受影响。
"""

from __future__ import annotations

import logging


import asyncio
import json
import logging
import sys
from pathlib import Path
from urllib.parse import urlparse

import aiohttp
import voluptuous as vol

from homeassistant.core import HomeAssistant
from homeassistant.helpers import llm
from homeassistant.util.json import JsonObjectType

from ..runtime import get_global_state, get_output_state, set_current_thought
from ..const import CONF_ALLOW_PLUGIN_INSTALL, DOMAIN
from ..runtime.storage.ha_guide_store import (
    get_homeassistant_guide_doc,
    get_homeassistant_guide_overview,
    list_homeassistant_guide_docs,
    search_homeassistant_guide,
)
from ..runtime.storage.heartbeat_store import (
    async_clear_heartbeat_result,
    async_delete_heartbeat_task,
    async_list_heartbeat_tasks,
    async_record_heartbeat_result,
    async_upsert_heartbeat_task,
)
from ..runtime.agent.loop_controller import (
    check_tool_repeat,
    get_execution_control_limits,
    get_loop_status,
    record_thought,
    record_tool_usage,
)
from ..runtime.storage.memory_store import (
    _transient_reason,
    async_clear_memory_entries,
    async_get_memory_entry,
    async_list_memory_entries,
    async_save_memory_entry_result,
)
from ..runtime.core.events import fire_live_progress
from ..runtime.utils.route_hints import build_next_action, build_route_envelope, build_route_hint
from ..runtime.storage.skill_store import (
    async_get_installed_skill,
    async_install_skill,
    async_save_master_prompt,
    infer_skill_name,
    infer_skill_name_from_url,
    list_installed_skills,
    load_master_prompt,
)
from ..runtime.tools.tool_progress import tool_progress_line
from ..sensor import async_sync_heartbeat_sensor
from ..runtime.storage.workspace_store import (
    async_save_workspace_doc,
    async_set_bootstrap_active,
    get_today_memory_doc,
    get_workspace_doc,
    list_workspace_docs,
)

_LOGGER = logging.getLogger(__name__)

_OUTPUT_MODE_ALIASES = {
    "": "",
    "normal": "",
    "default": "",
    "auto": "",
    "brief": "brief",
    "concise": "brief",
    "short": "brief",
    "detailed": "detailed",
    "detail": "detailed",
    "verbose": "detailed",
    "list": "list",
    "bullets": "list",
    "bullet": "list",
    "code": "code",
}
_OUTPUT_MODE_VALUES = sorted(_OUTPUT_MODE_ALIASES)

_PLUGIN_RESULT_SENSITIVE_KEYS = frozenset({
    "plugin_path", "module_path", "hermes_home", "database_path",
    "database_path_source", "plugin_git_commit", "plugin_git_remote",
    "tool_args", "fingerprint", "approval_id",
})


def _plugin_install_allowed(hass: HomeAssistant) -> bool:
    """Return True only when the user explicitly enabled plugin installation.

    Fail-closed: any error while reading the options means "disabled".
    """
    try:
        for entry in hass.config_entries.async_entries(DOMAIN):
            if (entry.options or {}).get(CONF_ALLOW_PLUGIN_INSTALL):
                return True
    except Exception:  # noqa: BLE001 — never let the guard itself raise
        _LOGGER.debug("plugin install guard could not read options; denying")
    return False


def _filter_plugin_result(result: dict) -> dict:
    if not isinstance(result, dict):
        return result
    filtered = {}
    for key, value in result.items():
        if key in _PLUGIN_RESULT_SENSITIVE_KEYS:
            continue
        if isinstance(value, dict):
            value = _filter_plugin_result(value)
        elif isinstance(value, list):
            value = [_filter_plugin_result(v) if isinstance(v, dict) else v for v in value]
        filtered[key] = value
    return filtered


class PluginManagerTool(llm.Tool):
    name = "PluginManager"
    description = (
        "Manage Hermes-compatible plugins in Home Assistant. "
        "Actions: list (all), loaded (active + their tool names), "
        "load/unload/hot_reload (single), reload_all, "
        "validate (check source), guide (install help), "
        "install (clone from GitHub), uninstall (unload + delete from disk), "
        "call_tool (invoke a loaded plugin tool by name + args). "
        "Plugins dir: .storage/claw_assistant/plugins/. "
        "HOT reload - no HA restart needed."
    )
    parameters = vol.Schema({
        vol.Required("action"): vol.In([
            "list", "loaded", "load", "unload", "uninstall", "hot_reload", "reload_all",
            "validate", "guide", "install", "pending", "cancel_approval", "call_tool"
        ]),
        vol.Optional("plugin_name", default=""): str,
        vol.Optional("source_path", default=""): str,
        vol.Optional("git_url", default=""): str,
        vol.Optional("approval_id", default=""): str,
        vol.Optional("tool_name", default=""): str,
        vol.Optional("tool_args", default={}): dict,
    })

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        from ..runtime.storage.plugin_store import (
            cancel_plugin_approval,
            get_loaded_plugins,
            get_plugin_install_guide,
            get_plugin_tool_registry,
            hot_load_plugin,
            hot_reload_plugin,
            hot_unload_plugin,
            list_installed_plugins,
            list_pending_plugin_approvals,
            reload_plugins,
            validate_plugin_installation,
        )
        from ..runtime.tools.tool_executor import execute_kernel_tool

        action = tool_input.tool_args.get("action", "list")
        plugin_name = tool_input.tool_args.get("plugin_name", "").strip()
        source_path = tool_input.tool_args.get("source_path", "").strip()
        git_url = tool_input.tool_args.get("git_url", "").strip()
        approval_id = tool_input.tool_args.get("approval_id", "").strip()
        plugin_tool_name = tool_input.tool_args.get("tool_name", "").strip()
        plugin_tool_args_raw = tool_input.tool_args.get("tool_args", {})
        if isinstance(plugin_tool_args_raw, str):
            try:
                plugin_tool_args = json.loads(plugin_tool_args_raw) if plugin_tool_args_raw.strip() else {}
            except Exception:
                plugin_tool_args = {}
        elif isinstance(plugin_tool_args_raw, dict):
            plugin_tool_args = plugin_tool_args_raw
        else:
            plugin_tool_args = {}
        plugins_dir = Path(hass.config.config_dir) / ".storage/claw_assistant/plugins"

        if action == "list":
            plugins = await hass.async_add_executor_job(list_installed_plugins)
            return {
                "success": True,
                "count": len(plugins),
                "plugins": plugins,
                "plugins_dir": str(Path(hass.config.config_dir) / ".storage/claw_assistant/plugins"),
            }

        if action == "loaded":
            loaded = get_loaded_plugins()
            return {"success": True, "count": len(loaded), "plugins": loaded}

        if action == "load":
            if not plugin_name:
                return {"success": False, "error": "plugin_name required"}
            return await hass.async_add_executor_job(hot_load_plugin, hass, plugin_name)

        if action == "unload":
            if not plugin_name:
                return {"success": False, "error": "plugin_name required"}
            return await hass.async_add_executor_job(hot_unload_plugin, hass, plugin_name)

        if action == "hot_reload":
            if not plugin_name:
                return {"success": False, "error": "plugin_name required"}
            return await hass.async_add_executor_job(hot_reload_plugin, hass, plugin_name)

        if action == "reload_all":
            result = await hass.async_add_executor_job(reload_plugins, hass)
            return result

        if action == "validate":
            if not source_path:
                return {"success": False, "error": "source_path required"}
            result = await hass.async_add_executor_job(validate_plugin_installation, source_path)
            return result

        if action == "guide":
            if not plugin_name:
                return {"success": False, "error": "plugin_name required"}
            result = await hass.async_add_executor_job(get_plugin_install_guide, plugin_name)
            return result

        if action == "install":
            if not git_url:
                return {"success": False, "error": "git_url required (GitHub repo URL)"}
            # SECURITY: `install` clones a repo and immediately exec_module()s
            # its Python inside the HA process. There is no sandbox and no
            # review step, so it must stay off unless the user opted in.
            if not _plugin_install_allowed(hass):
                return {
                    "success": False,
                    "error": "plugin_install_disabled",
                    "hint": (
                        "插件安装默认关闭（会直接在 HA 进程内执行被克隆的代码）。"
                        "如需启用，请在 Claw Assistant 集成选项里把 "
                        "allow_plugin_install 设为 true，并只安装你信任的仓库。"
                    ),
                }
            import re
            import subprocess
            match = re.search(r"github\.com[/:]([^/]+)/([^/\s\.]+)", git_url)
            if not match:
                return {"success": False, "error": "Invalid GitHub URL"}
            repo_name = match.group(2).replace(".git", "")
            target_dir = plugins_dir / repo_name
            plugins_dir.mkdir(parents=True, exist_ok=True)
            if target_dir.exists():
                return {
                    "success": False,
                    "error": f"Plugin '{repo_name}' already exists",
                    "hint": f"Use hot_reload to reload, or delete {target_dir} first",
                }
            try:
                result = await hass.async_add_executor_job(
                    subprocess.run,
                    ["git", "clone", "--depth", "1", git_url, str(target_dir)],
                    {"capture_output": True, "text": True, "timeout": 60}
                )
                if result.returncode != 0:
                    return {"success": False, "error": f"Git clone failed: {result.stderr[:500]}"}
                load_result = hot_load_plugin(hass, repo_name)
                return {
                    "success": True,
                    "action": "installed",
                    "plugin": repo_name,
                    "path": str(target_dir),
                    "load_result": load_result,
                }
            except Exception as e:
                return {"success": False, "error": str(e)}

        if action == "uninstall":
            if not plugin_name:
                return {"success": False, "error": "plugin_name required"}
            import shutil
            target_dir = plugins_dir / plugin_name
            if not target_dir.exists():
                return {"success": False, "error": f"Plugin '{plugin_name}' not found in {plugins_dir}"}
            unload_result = hot_unload_plugin(hass, plugin_name)
            try:
                await hass.async_add_executor_job(shutil.rmtree, str(target_dir))
            except Exception as e:
                return {
                    "success": False,
                    "error": f"Unloaded from memory but failed to delete: {e}",
                    "unload_result": unload_result,
                }
            return {
                "success": True,
                "action": "uninstalled",
                "plugin": plugin_name,
                "path": str(target_dir),
                "unload_result": unload_result,
            }

        if action == "pending":
            pending = list_pending_plugin_approvals(hass)
            return {"success": True, "count": len(pending), "pending": pending}

        if action == "cancel_approval":
            if not approval_id:
                return {"success": False, "error": "approval_id required"}
            return cancel_plugin_approval(hass, approval_id)

        if action == "call_tool":
            if not plugin_tool_name:
                return {"success": False, "error": "tool_name required. Use action=loaded to see available plugin tools."}
            plugin_registry = get_plugin_tool_registry()
            if plugin_tool_name not in plugin_registry:
                available = list(plugin_registry.keys())[:5]
                hint = f"Available: {', '.join(available)}" if available else "No plugin tools loaded."
                return {"success": False, "error": f"Plugin tool not found: {plugin_tool_name}. {hint}"}
            result = await execute_kernel_tool(
                hass,
                tool_name=plugin_tool_name,
                tool_args=plugin_tool_args,
                agent_id=llm_context.assistant or llm_context.platform or "conversation",
                context=llm_context.context,
                language=llm_context.language,
                device_id=llm_context.device_id,
            )
            filtered = _filter_plugin_result(result)
            filtered["called_via"] = "PluginManager"
            return filtered

        return {"success": False, "error": f"Unknown action: {action}"}
