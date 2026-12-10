"""技能安装、指南文档、主提示词与 workspace 文档管理工具。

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


def _normalize_github_raw_url(url: str) -> str:
    parsed = urlparse(url)
    if parsed.netloc == "raw.githubusercontent.com":
        return url
    if parsed.netloc == "github.com":
        parts = [part for part in parsed.path.split("/") if part]
        if len(parts) >= 5 and parts[2] == "blob":
            owner, repo, _, ref = parts[:4]
            rest = "/".join(parts[4:])
            return f"https://raw.githubusercontent.com/{owner}/{repo}/{ref}/{rest}"
    return url


async def _fetch_remote_skill_markdown(url: str) -> str:
    raw_url = _normalize_github_raw_url(url)
    async with aiohttp.ClientSession() as session:
        async with session.get(raw_url, timeout=aiohttp.ClientTimeout(total=20)) as resp:
            if resp.status != 200:
                raise ValueError(f"Failed to download skill markdown: HTTP {resp.status}")
            text = await resp.text()
    if not text.strip():
        raise ValueError("The skill markdown is empty")
    return text


def _looks_like_skill_markdown(markdown: str) -> bool:
    lowered = markdown.lower()
    return "skill.md" in lowered or "alwaysapply:" in lowered or "\nname:" in lowered or "\ndescription:" in lowered


class InstallSkillTool(llm.Tool):
    name = "InstallSkill"
    description = "Install Markdown skills into `.storage/claw_assistant/skills/` only. Supports direct name+markdown input, or source_url from a GitHub/blob/raw link. Legacy `~/.openclaw/workspace/skills/` and `config/skills/` are import-only and must not be used as install targets. Params: name?, markdown?, source_url?, overwrite(false)"
    parameters = vol.Schema(
        {
            vol.Optional("name", default=""): str,
            vol.Optional("markdown", default=""): str,
            vol.Optional("source_url", default=""): str,
            vol.Optional("overwrite", default=False): bool,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        try:
            source_url = tool_input.tool_args.get("source_url", "").strip()
            markdown = tool_input.tool_args.get("markdown", "")
            name = tool_input.tool_args.get("name", "").strip()

            if source_url:
                markdown = await _fetch_remote_skill_markdown(source_url)
                if not _looks_like_skill_markdown(markdown):
                    return {
                        "success": False,
                        "error": "The remote document does not look like installable skill markdown",
                        "source_url": source_url,
                    }
                if not name:
                    name = infer_skill_name(infer_skill_name_from_url(source_url), markdown)

            if not markdown.strip():
                return {"success": False, "error": "Missing markdown or source_url"}

            if not name:
                name = infer_skill_name("skill", markdown)

            skill_path = await async_install_skill(
                hass,
                name,
                markdown,
                overwrite=tool_input.tool_args.get("overwrite", False),
            )
            return {
                "success": True,
                "name": name,
                "file": skill_path.name,
                "path": str(skill_path),
                "canonical_dir": str(skill_path.parent),
                "message": f"Skill installed: {skill_path.stem}",
                **({"source_url": source_url} if source_url else {}),
            }
        except FileExistsError as err:
            return {"success": False, "error": str(err)}
        except Exception as err:
            return {"success": False, "error": str(err)}


class ListInstalledSkillsTool(llm.Tool):
    name = "ListInstalledSkills"
    description = "List installed Markdown skills."
    parameters = vol.Schema({})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        skills = await hass.async_add_executor_job(list_installed_skills)
        return {
            "success": True,
            "count": len(skills),
            "skills": skills,
        }


class GetInstalledSkillTool(llm.Tool):
    name = "GetInstalledSkill"
    description = "Read the full content of one installed Markdown skill. Params: name/slug/file"
    parameters = vol.Schema({vol.Required("name"): str})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        try:
            result = await async_get_installed_skill(
                hass,
                tool_input.tool_args.get("name", ""),
            )
            try:
                from ..runtime.storage.evolution_review import record_loaded_skill

                record_loaded_skill(hass, result.get("slug", ""))
            except Exception:
                pass
            return {"success": True, **result}
        except ValueError as err:
            return {"success": False, "error": str(err)}


class HomeAssistantGuideTool(llm.Tool):
    name = "HomeAssistantGuide"
    description = (
        "Read the bundled Home Assistant guide inside claw_assistant. "
        "Supports action=overview/list/get/search, prioritizes runtime docs adapted to the integration permission model, "
        "and preserves source docs for full teaching reference."
    )
    parameters = vol.Schema(
        {
            vol.Required("action"): vol.In(["overview", "list", "get", "search"]),
            vol.Optional("name", default=""): str,
            vol.Optional("query", default=""): str,
            vol.Optional("limit", default=5): int,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        action = tool_input.tool_args.get("action", "")
        if action == "overview":
            return get_homeassistant_guide_overview()
        if action == "list":
            docs = list_homeassistant_guide_docs()
            return {"success": True, "count": len(docs), "docs": docs}
        if action == "get":
            return get_homeassistant_guide_doc(tool_input.tool_args.get("name", ""))
        return search_homeassistant_guide(
            tool_input.tool_args.get("query", ""),
            limit=max(1, int(tool_input.tool_args.get("limit", 5))),
        )


class SetMasterPromptTool(llm.Tool):
    name = "SetMasterPrompt"
    description = "Set the global Master Prompt markdown. Params: markdown"
    parameters = vol.Schema({vol.Required("markdown"): str})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        markdown = tool_input.tool_args.get("markdown", "")
        if not markdown.strip():
            return {"success": False, "error": "Master prompt markdown is empty"}
        path = await async_save_master_prompt(hass, markdown)
        return {
            "success": True,
            "path": str(path),
            "message": "Master prompt updated",
        }


class GetMasterPromptTool(llm.Tool):
    name = "GetMasterPrompt"
    description = "Read the current global Master Prompt markdown."
    parameters = vol.Schema({})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        return {
            "success": True,
            "markdown": load_master_prompt(),
        }


class ListWorkspaceDocsTool(llm.Tool):
    name = "ListWorkspaceDocs"
    description = "List workspace markdown documents and their state."
    parameters = vol.Schema({})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        return {"success": True, "docs": list_workspace_docs()}


class GetWorkspaceDocTool(llm.Tool):
    name = "GetWorkspaceDoc"
    description = "Read one workspace markdown document. Params: name(AGENTS/BOOTSTRAP/HEARTBEAT/IDENTITY/MEMORY/SOUL/TOOLS/USER/TODAY_MEMORY)"
    parameters = vol.Schema({vol.Required("name"): str})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        try:
            name = tool_input.tool_args.get("name", "")
            if str(name).strip().upper() == "TODAY_MEMORY":
                return {"success": True, **get_today_memory_doc()}
            doc = get_workspace_doc(tool_input.tool_args.get("name", ""))
            from ..runtime.storage.workspace_store import _DOC_PURPOSES
            purpose = _DOC_PURPOSES.get(doc.get("name", ""), "")
            result: JsonObjectType = {"success": True, **doc}
            if purpose:
                result["doc_purpose"] = purpose
            return result
        except ValueError as err:
            return {"success": False, "error": str(err)}


class SetWorkspaceDocTool(llm.Tool):
    name = "SetWorkspaceDoc"
    description = (
        "Write one workspace markdown document. Params: name, markdown. "
        "Each document is a strict typed store: "
        "SOUL=style/tone, IDENTITY=assistant identity, USER=user facts, "
        "MEMORY=user preferences/constraints, TOOLS=environment/credentials, "
        "HEARTBEAT=tasks. "
        "Always read the target doc first, apply the smallest confirmed change, "
        "never invent values to fill empty templates, and never duplicate facts across files."
    )
    parameters = vol.Schema(
        {
            vol.Required("name"): str,
            vol.Required("markdown"): str,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        try:
            path = await async_save_workspace_doc(
                hass,
                tool_input.tool_args.get("name", ""),
                tool_input.tool_args.get("markdown", ""),
            )
            from ..runtime.storage.workspace_store import _DOC_PURPOSES, _normalize_doc_name
            normalized = _normalize_doc_name(tool_input.tool_args.get("name", ""))
            purpose = _DOC_PURPOSES.get(normalized, "")
            result: JsonObjectType = {"success": True, "path": str(path)}
            if purpose:
                result["doc_purpose"] = purpose
            return result
        except ValueError as err:
            return {"success": False, "error": str(err)}


class BootstrapControlTool(llm.Tool):
    name = "BootstrapControl"
    description = (
        "Toggle first-run bootstrap mode. Call with active=false to exit "
        "bootstrap and switch to normal conversation mode immediately, even "
        "if some IDENTITY.md or USER.md fields are still empty. The next turn "
        "will no longer inject BOOTSTRAP.md. Call with active=true to re-enter "
        "bootstrap. Use only when the user clearly signals the setup is done "
        "or wants to skip remaining setup."
    )
    parameters = vol.Schema(
        {
            vol.Required("active"): bool,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        active = bool(tool_input.tool_args.get("active"))
        await async_set_bootstrap_active(hass, active)
        return {
            "success": True,
            "bootstrap_active": active,
            "message": (
                "Bootstrap mode disabled; switched to normal conversation."
                if not active
                else "Bootstrap mode enabled."
            ),
        }

