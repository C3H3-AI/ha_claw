"""杂项工具聚合层。

原本这里是 3163 行的单文件。为了可维护性，按功能拆成了：
  code_exec_tools.py  Python 代码执行
  media_tools.py      摄像头 / 媒体分析
  skill_tools.py      技能 / 指南 / 提示词 / workspace 文档
  plugin_tool.py      插件管理

本模块保留其余工具，并把上面四个模块的符号全部 re-export，
这样 registry.py 等调用方无需改动 import 路径。
"""

from __future__ import annotations


from __future__ import annotations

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


# ── 从拆分模块 re-export（保持外部 import 路径不变）──
from .code_exec_tools import (  # noqa: F401
    ExecutePythonTool,
    _MainLoopProxy,
    _cap_py_payload,
    _cap_string,
    _has_top_level_async,
    _inline_install_requirements,
    _smart_wrap_for_main_loop,
    _trim_stream,
    _verify_generated_file,
)

from .media_tools import (  # noqa: F401
    CameraCaptureTool,
    MediaAnalyzeTool,
    _calc_frame_count,
    _compose_frame_grid,
    _compress_camera_frame,
    _compress_video_sync,
    _extract_at_timestamps,
    _extract_frames_sync,
    _extract_gif_frames_pil_raw,
    _ffmpeg_diagnose,
    _get_video_duration,
)

from .doc_tools import (  # noqa: F401
    BootstrapControlTool,
    GetInstalledSkillTool,
    GetMasterPromptTool,
    GetWorkspaceDocTool,
    HomeAssistantGuideTool,
    InstallSkillTool,
    ListInstalledSkillsTool,
    ListWorkspaceDocsTool,
    SetMasterPromptTool,
    SetWorkspaceDocTool,
    _fetch_remote_skill_markdown,
    _looks_like_skill_markdown,
    _normalize_github_raw_url,
)

from .plugin_tool import (  # noqa: F401
    PluginManagerTool,
    _filter_plugin_result,
    _plugin_install_allowed,
)


def _tool_call_success(result: object) -> bool:
    if not isinstance(result, dict):
        return True
    if "success" in result:
        return bool(result.get("success"))
    return True


def _tool_call_error(result: object) -> str | None:
    if not isinstance(result, dict):
        return None
    error = result.get("error")
    return str(error) if error not in (None, "") else None


def _ensure_json_serializable(obj: object) -> object:
    if obj is None or isinstance(obj, (bool, int, float, str)):
        return obj
    if isinstance(obj, dict):
        return {k: _ensure_json_serializable(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_ensure_json_serializable(v) for v in obj]
    try:
        json.dumps(obj)
        return obj
    except (TypeError, ValueError):
        return str(obj)


async def _execute_tool_spec(
    hass: HomeAssistant,
    llm_context: llm.LLMContext,
    tool_name: str,
    tool_args: dict,
) -> dict[str, object]:
    from .registry import build_tool_map

    if tool_name == "ParallelToolCall":
        return {
            "tool": tool_name,
            "args": tool_args,
            "success": False,
            "error": "ParallelToolCall does not support recursive execution",
        }

    limits = get_execution_control_limits(hass)
    repeat_prompt, should_stop = check_tool_repeat(
        hass,
        tool_name=tool_name,
        tool_args=tool_args if isinstance(tool_args, dict) else {},
        max_repeat=limits["max_tool_repeat"],
        identical_warn=limits["identical_call_warn"],
        identical_stop=limits["identical_call_stop"],
    )
    should_block_tool = should_stop or (
        bool(repeat_prompt) and repeat_prompt.startswith("[MANDATORY")
    )
    if should_block_tool:
        record_tool_usage(
            hass,
            tool_name=tool_name,
            tool_args=tool_args if isinstance(tool_args, dict) else {},
            success=False,
            blocked=True,
            error=repeat_prompt,
        )
        return {
            "tool": tool_name,
            "args": tool_args,
            "success": False,
            "error": "tool_repeat_limit",
            "message": repeat_prompt or "",
        }

    tool_cls = build_tool_map().get(tool_name)
    if tool_cls is None:
        return {
            "tool": tool_name,
            "args": tool_args,
            "success": False,
            "error": f"Unknown tool: {tool_name}",
        }

    tool = tool_cls()
    try:
        result = await tool.async_call(
            hass,
            llm.ToolInput(tool_name=tool_name, tool_args=tool_args),
            llm_context,
        )
    except Exception as err:
        record_tool_usage(
            hass,
            tool_name=tool_name,
            tool_args=tool_args if isinstance(tool_args, dict) else {},
            success=False,
            blocked=False,
            error=str(err),
        )
        return {
            "tool": tool_name,
            "args": tool_args,
            "success": False,
            "error": str(err),
        }

    if repeat_prompt and isinstance(result, dict):
        result["TOOL_REPEAT_WARNING"] = repeat_prompt
    success = _tool_call_success(result)
    error = _tool_call_error(result)
    record_tool_usage(
        hass,
        tool_name=tool_name,
        tool_args=tool_args if isinstance(tool_args, dict) else {},
        success=success,
        blocked=False,
        error=error if not success else None,
    )
    return {
        "tool": tool_name,
        "args": tool_args,
        "success": success,
        "error": error,
        "result": _ensure_json_serializable(result),
    }


_PY_RESULT_MAX_CHARS = 6000
_PY_STREAM_MAX_CHARS = 4000


class SystemControlTool(llm.Tool):
    name = "SystemControl"
    description = "System control tool. Use it to set global injection, output mode, and inspect runtime status. For action=set_output_mode, value must be one of normal/default/auto/brief/detailed/list/code. normal/default/auto reset to normal output."
    parameters = vol.Schema({
        vol.Required("action"): vol.In(["set_global_inject", "set_output_mode", "get_status"]),
        vol.Optional("value", default=""): vol.Any(vol.In(_OUTPUT_MODE_VALUES), str),
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        action = tool_input.tool_args.get("action", "")
        value = tool_input.tool_args.get("value", "")
        if action == "set_global_inject":
            get_global_state(hass)["inject"] = value
            return {"success": True, "message": f"Global inject set: {value[:50]}..."}
        if action == "set_output_mode":
            normalized = _OUTPUT_MODE_ALIASES.get(str(value).strip().lower())
            if normalized is not None:
                get_output_state(hass)["mode"] = normalized
                return {"success": True, "message": f"Output mode set: {normalized or 'normal'}"}
            return {
                "success": False,
                "error": "Invalid output mode. Use one of: normal, brief, detailed, list, code.",
            }
        if action == "get_status":
            return {
                "success": True,
                "global_inject": get_global_state(hass).get("inject", "")[:100],
                "output_mode": get_output_state(hass).get("mode", "normal"),
            }
        return {"success": False, "error": "Unknown action"}


class ConversationMemoryTool(llm.Tool):
    name = "ConversationMemory"
    description = (
        "[Self Memory] — your personal notebook for user preferences and "
        "simple facts. Automatically injected into every future system prompt. "
        "Keep entries compact and focused on facts that will still matter later.\n\n"
        "WHEN TO SAVE (proactive but high signal only):\n"
        "- The user corrects you or reveals a preference/personal detail.\n"
        "- A durable environment fact is discovered that prevents future errors.\n"
        "- A lesson, convention, or workflow the user would hate to repeat.\n"
        "You do NOT need to wait for the user to say 'remember this'. "
        "But ask yourself: 'is this a correction, preference, or reusable fact?' "
        "If it's just a one-off remark or routine task output, skip it.\n\n"
        "FREQUENCY LIMIT: at most 1-2 saves per conversation session. "
        "Do NOT save after every turn.\n\n"
        "DO NOT SAVE: task progress, completed-work logs, current TODO state, "
        "session-specific notes, 'what I just did' summaries, tool call results, "
        "trivial / obvious info, raw data dumps, anything already in HA's "
        "entity registry, hypotheticals, conversational filler, "
        "image/media descriptions, things the user said once casually, "
        "information you can re-derive from context. "
        "Use HeartbeatManager for reminders/follow-ups, "
        "GetConversationHistory for current task state, and skills for "
        "discovered procedures.\n\n"
        "TWO TARGETS (pick the correct one):\n"
        "- target='user': who the user is — name, role, pronouns, timezone, "
        "preferred address, communication style, pet peeves, habits.\n"
        "- target='memory' (default): environment facts, entity ids, notify "
        "targets, project conventions, tool quirks, lessons learned.\n\n"
        "Actions: save (add or update one fact), get (read one), list (read "
        "all), clear (wipe one target — only on explicit user request). "
        "Params: action, target ('memory' or 'user'), key (short stable "
        "identifier), value (the fact).\n\n"
        "IMPORTANT — DO NOT DOUBLE-SAVE: ConversationMemory and MemoryGraph "
        "are mutually exclusive for the same piece of information. "
        "Use ConversationMemory for simple user preferences and short facts. "
        "Use MemoryGraph for complex relational knowledge, decisions, and "
        "bug-fix records that need typed edges and graph traversal. "
        "NEVER call both tools for the same fact in one turn."
    )
    parameters = vol.Schema({
        vol.Required("action"): vol.In(["save", "get", "list", "clear"]),
        vol.Optional("target", default="memory"): vol.In(["memory", "user"]),
        vol.Optional("key", default=""): str,
        vol.Optional("value", default=""): str,
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        action = tool_input.tool_args.get("action", "")
        target = tool_input.tool_args.get("target", "memory") or "memory"
        key = tool_input.tool_args.get("key", "")
        value = tool_input.tool_args.get("value", "")
        if action == "save" and key:
            (
                transient_reason,
                recommendation,
                suggested_tool,
                suggested_action,
                suggested_args,
            ) = _transient_reason(str(key), str(value))
            if transient_reason == "transient_progress_note":
                return {
                    "success": True,
                    "skipped": True,
                    "status": "skipped_transient",
                    "reason": transient_reason,
                    "message": recommendation,
                    "suggested_tool": suggested_tool,
                    "suggested_action": suggested_action,
                    "suggested_args": suggested_args or {},
                    **build_route_envelope(
                        transient_reason,
                        suggested_tool,
                        suggested_action,
                        args=suggested_args,
                    ),
                    "route_hint": build_route_hint(
                        transient_reason,
                        suggested_tool,
                        suggested_action,
                        args=suggested_args,
                        recommendation=recommendation,
                    ),
                }
            save_result = await async_save_memory_entry_result(hass, key, value, target=target)
            status = save_result["status"]
            if status in {"stored", "updated"}:
                return {
                    "success": True,
                    "message": f"Saved: {save_result['key']}",
                    **save_result,
                }
            if status == "skipped_duplicate":
                return {
                    "success": True,
                    "skipped": True,
                    "message": f"Memory already stored as {save_result['existing_key']}",
                    **save_result,
                }
            if status == "rejected_unsafe":
                return {
                    "success": False,
                    "error": save_result["recommendation"],
                    **save_result,
                }
            if status == "rejected_full":
                return {
                    "success": False,
                    "error": save_result["recommendation"],
                    **save_result,
                }
            transient_message = (
                save_result["recommendation"]
                or "Skipped transient note; long-term memory keeps only stable facts"
            )
            return {
                "success": True,
                "skipped": True,
                "message": transient_message,
                **save_result,
            }
        if action == "get" and key:
            return {
                "success": True,
                "target": target,
                "value": await async_get_memory_entry(hass, key, target=target),
                **build_route_envelope("memory_read", "ConversationMemory", "list", args={"target": target}),
                "route_hint": build_route_hint("memory_read", "ConversationMemory", "list", args={"target": target}),
            }
        if action == "list":
            entries = await async_list_memory_entries(hass, target=target)
            return {
                "success": True,
                "keys": [entry["key"] for entry in entries],
                "entries": entries,
                **(build_route_envelope("memory_index", "ConversationMemory", "get", args={"key": entries[0]["key"]}) if entries else build_route_envelope("memory_index", "ConversationMemory", "save", args={"key": "", "value": ""})),
                "route_hint": (build_route_hint("memory_index", "ConversationMemory", "get", args={"key": entries[0]["key"]}) if entries else build_route_hint("memory_index", "ConversationMemory", "save", args={"key": "", "value": ""})),
            }
        if action == "clear":
            await async_clear_memory_entries(hass, target=target)
            return {
                "success": True,
                "target": target,
                "message": f"{target} memory cleared",
                **build_route_envelope("memory_cleared", "ConversationMemory", "list", args={"target": target}),
                "route_hint": build_route_hint("memory_cleared", "ConversationMemory", "list", args={"target": target}),
            }
        return {"success": False, "error": "Invalid action or missing key"}


class HeartbeatManagerTool(llm.Tool):
    name = "HeartbeatManager"
    description = (
        "Manage heartbeat follow-up tasks. "
        "schedule: cron ('*/30 * * * *', '0 9 * * *') or interval ('30m', '2h', 'every 1d'). "
        "notify_channel: where to push results, e.g. 'wechat:account_id:user_id' or 'qq:user:openid' (from conversation_id). "
        "Params: action(list/upsert/delete/record/clear_state), slug/title/schedule/objective/steps/notes/status/note/enabled/delete_after_success/notify_channel."
    )
    parameters = vol.Schema(
        {
            vol.Required("action"): vol.In(["list", "upsert", "delete", "record", "clear_state"]),
            vol.Optional("slug", default=""): str,
            vol.Optional("title", default=""): str,
            vol.Optional("schedule", default=""): str,
            vol.Optional("objective", default=""): str,
            vol.Optional("steps", default=""): str,
            vol.Optional("notes", default=""): str,
            vol.Optional("status", default=""): str,
            vol.Optional("note", default=""): str,
            vol.Optional("enabled", default=True): bool,
            vol.Optional("delete_after_success", default=False): bool,
            vol.Optional("notify_channel", default=""): str,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        action = tool_input.tool_args.get("action", "")
        result = await self._do_action(hass, tool_input, action)
        if action in ("upsert", "delete", "record", "clear_state"):
            await async_sync_heartbeat_sensor(hass)
        return result

    async def _do_action(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, action: str
    ) -> JsonObjectType:
        if action == "list":
            tasks = await async_list_heartbeat_tasks(hass)
            return {
                "success": True,
                "count": len(tasks),
                "tasks": tasks,
                **build_route_envelope("follow_up_task_index"),
                "route_hint": build_route_hint("follow_up_task_index"),
            }

        if action == "upsert":
            title = tool_input.tool_args.get("title", "").strip()
            if not title:
                return {"success": False, "error": "Heartbeat title is required"}
            notify_channel = tool_input.tool_args.get("notify_channel", "")
            if not notify_channel:
                from ..runtime.core.state import _active_conversation_id, is_im_channel
                conv_id = _active_conversation_id.get()
                if is_im_channel(conv_id):
                    notify_channel = conv_id
            path = await async_upsert_heartbeat_task(
                hass,
                slug=tool_input.tool_args.get("slug", ""),
                title=title,
                schedule=tool_input.tool_args.get("schedule", ""),
                objective=tool_input.tool_args.get("objective", ""),
                steps=tool_input.tool_args.get("steps", ""),
                notes=tool_input.tool_args.get("notes", ""),
                enabled=bool(tool_input.tool_args.get("enabled", True)),
                delete_after_success=bool(tool_input.tool_args.get("delete_after_success", False)),
                notify_channel=notify_channel,
            )
            slug = tool_input.tool_args.get("slug", "").strip() or title
            return {
                "success": True,
                "path": str(path),
                "message": f"Heartbeat follow-up saved: {title}",
                **build_route_envelope("follow_up_task_saved"),
                "route_hint": build_route_hint("follow_up_task_saved"),
            }

        if action == "delete":
            slug = tool_input.tool_args.get("slug", "").strip()
            if not slug:
                return {"success": False, "error": "Heartbeat slug is required"}
            path = await async_delete_heartbeat_task(hass, slug)
            return {
                "success": True,
                "path": str(path),
                "message": f"Heartbeat follow-up deleted: {slug}",
                **build_route_envelope("follow_up_task_deleted", "HeartbeatManager", "list"),
                "route_hint": build_route_hint("follow_up_task_deleted", "HeartbeatManager", "list"),
            }

        if action == "record":
            slug = tool_input.tool_args.get("slug", "").strip()
            status = tool_input.tool_args.get("status", "").strip()
            if not slug or not status:
                return {"success": False, "error": "Heartbeat slug and status are required"}
            record_result = await async_record_heartbeat_result(
                hass,
                slug=slug,
                status=status,
                note=tool_input.tool_args.get("note", ""),
            )
            return {
                "success": True,
                "path": record_result["state_path"],
                "heartbeat_path": record_result["heartbeat_path"],
                "task_deleted": record_result["task_deleted"],
                "message": (
                    f"Heartbeat follow-up completed and removed: {slug}"
                    if record_result["task_deleted"]
                    else f"Heartbeat follow-up state updated: {slug}"
                ),
                **(
                    build_route_envelope("follow_up_task_completed", "HeartbeatManager", "list")
                    if record_result["task_deleted"]
                    else build_route_envelope("follow_up_task_updated")
                ),
                "route_hint": (
                    build_route_hint("follow_up_task_completed", "HeartbeatManager", "list")
                    if record_result["task_deleted"]
                    else build_route_hint("follow_up_task_updated")
                ),
            }

        state_path = await async_clear_heartbeat_result(
            hass,
            tool_input.tool_args.get("slug", ""),
        )
        return {
            "success": True,
            "path": str(state_path),
            "message": "Heartbeat state cleared",
            **build_route_envelope("follow_up_state_cleared", "HeartbeatManager", "list"),
            "route_hint": build_route_hint("follow_up_state_cleared", "HeartbeatManager", "list"),
        }


class MemoryGraphTool(llm.Tool):
    name = "MemoryGraph"
    description = (
        "[Knowledge Graph] — long-term relational memory backed by SQLite "
        "(nodes + typed edges, BM25 ranking, time decay, dedup via content "
        "checksum). Use this for durable decisions, bug fixes, and their "
        "causal links — not for simple preferences (use ConversationMemory "
        "for those) or active turn's scratch state. "
        "FREQUENCY LIMIT: remember at most 1-2 nodes per conversation session. "
        "Only store facts with lasting value. If unsure, don't store. "
        "Workspace markdown "
        "files remain the human-readable source of truth and are auto-indexed "
        "into this graph; this tool also lets you write nodes/edges directly. "
        "Params: action (recall/remember/link/pin/forget/get/stats/cleanup), "
        "and action-specific fields. "
        "recall: query(required), kinds(list, optional), limit(int, default 8), expand(bool, default true). "
        "remember: kind(required, e.g. fact/preference/decision/bug_fix/event), "
        "title(required), body(required), source_doc(optional), "
        "confidence(0..1, default 1.0), pinned(bool, default false). "
        "link: src_id(int), dst_id(int), relation(required, e.g. related_to/caused_by/"
        "supersedes/refutes/resolved_by/blocked_by), weight(float, default 1.0). "
        "pin: id(int), pinned(bool, default true). "
        "forget: id(int). "
        "get: id(int). "
        "stats: no params. "
        "cleanup: no params — removes duplicates, junk nodes, and rebuilds missing edges.\n\n"
        "IMPORTANT — DO NOT DOUBLE-SAVE: MemoryGraph and ConversationMemory "
        "are mutually exclusive for the same piece of information. "
        "Use MemoryGraph for relational knowledge that needs graph traversal, "
        "typed edges, or BM25-ranked recall. "
        "Use ConversationMemory for simple key-value user preferences. "
        "NEVER call both tools for the same fact in one turn."
    )
    parameters = vol.Schema(
        {
            vol.Required("action"): str,
            vol.Optional("query"): str,
            vol.Optional("kinds"): list,
            vol.Optional("limit"): int,
            vol.Optional("expand"): bool,
            vol.Optional("kind"): str,
            vol.Optional("title"): str,
            vol.Optional("body"): str,
            vol.Optional("source_doc"): str,
            vol.Optional("confidence"): vol.Coerce(float),
            vol.Optional("pinned"): bool,
            vol.Optional("src_id"): vol.Coerce(int),
            vol.Optional("dst_id"): vol.Coerce(int),
            vol.Optional("relation"): str,
            vol.Optional("weight"): vol.Coerce(float),
            vol.Optional("id"): vol.Coerce(int),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        from ..runtime.storage.graph_service import (
            async_get_node,
            async_link,
            async_recall,
            async_remember,
            get_graph_store,
        )
        from ..conversation import resolve_user_key

        args = tool_input.tool_args
        action = str(args.get("action", "")).strip().lower()
        store = get_graph_store(hass)
        if store is None:
            return {"success": False, "error": "graph store not initialised"}

        user_key = resolve_user_key(
            getattr(llm_context, "user_id", None),
            getattr(llm_context, "conversation_id", None),
        )

        if action == "recall":
            query = str(args.get("query", "")).strip()
            if not query:
                return {"success": False, "error": "query is required"}
            kinds = args.get("kinds") or None
            if kinds is not None and not isinstance(kinds, list):
                return {"success": False, "error": "kinds must be a list"}
            limit = int(args.get("limit", 8))
            expand = bool(args.get("expand", True))
            hits = await async_recall(
                hass, query, kinds=kinds, limit=limit, expand=expand,
                user=user_key,
            )
            return {
                "success": True,
                "count": len(hits),
                "hits": [
                    {
                        "id": h.node.id,
                        "kind": h.node.kind,
                        "title": h.node.title,
                        "body": h.node.body,
                        "source_doc": h.node.source_doc,
                        "confidence": h.node.confidence,
                        "pinned": h.node.pinned,
                        "access_count": h.node.access_count,
                        "score": round(h.score, 6),
                        "via": h.via,
                        "edges": [
                            {"to": dst, "relation": rel}
                            for dst, rel in h.related_edges
                        ],
                    }
                    for h in hits
                ],
            }

        if action == "remember":
            kind = str(args.get("kind", "")).strip()
            title = str(args.get("title", "")).strip()
            body = str(args.get("body", "")).strip()
            if not kind or not (title or body):
                return {
                    "success": False,
                    "error": "kind and (title or body) are required",
                }
            result = await async_remember(
                hass,
                kind=kind,
                title=title,
                body=body,
                source_doc=(str(args["source_doc"]) if args.get("source_doc") else None),
                confidence=float(args.get("confidence", 1.0)),
                pinned=bool(args.get("pinned", False)),
                user=user_key,
            )
            if result is None:
                return {"success": False, "error": "graph store unavailable"}
            node_id, was_new = result
            if was_new:
                try:
                    hits = await async_recall(
                        hass, f"{title} {body[:100]}", limit=3, expand=False,
                        user=user_key,
                    )
                    for h in hits:
                        if h.node.id != node_id:
                            await async_link(hass, node_id, h.node.id, "related_to")
                except Exception:
                    pass
            return {"success": True, "id": node_id, "created": was_new}

        if action == "link":
            try:
                src_id = int(args["src_id"])
                dst_id = int(args["dst_id"])
            except (KeyError, TypeError, ValueError):
                return {"success": False, "error": "src_id and dst_id are required"}
            relation = str(args.get("relation", "")).strip()
            if not relation:
                return {"success": False, "error": "relation is required"}
            ok = await async_link(
                hass,
                src_id,
                dst_id,
                relation,
                weight=float(args.get("weight", 1.0)),
            )
            return {"success": ok}

        if action == "pin":
            try:
                node_id = int(args["id"])
            except (KeyError, TypeError, ValueError):
                return {"success": False, "error": "id is required"}
            pinned = bool(args.get("pinned", True))
            await hass.async_add_executor_job(store.pin, node_id, pinned)
            return {"success": True, "id": node_id, "pinned": pinned}

        if action == "forget":
            try:
                node_id = int(args["id"])
            except (KeyError, TypeError, ValueError):
                return {"success": False, "error": "id is required"}
            await hass.async_add_executor_job(store.forget, node_id)
            return {"success": True, "id": node_id, "forgotten": True}

        if action == "get":
            try:
                node_id = int(args["id"])
            except (KeyError, TypeError, ValueError):
                return {"success": False, "error": "id is required"}
            node = await async_get_node(hass, node_id)
            if node is None:
                return {"success": False, "error": f"node {node_id} not found"}
            return {
                "success": True,
                "node": {
                    "id": node.id,
                    "kind": node.kind,
                    "title": node.title,
                    "body": node.body,
                    "source_doc": node.source_doc,
                    "confidence": node.confidence,
                    "pinned": node.pinned,
                    "access_count": node.access_count,
                    "created_at": node.created_at,
                    "last_accessed_at": node.last_accessed_at,
                },
            }

        if action == "stats":
            stats = await hass.async_add_executor_job(store.stats)
            return {"success": True, **stats}

        if action == "cleanup":
            result = await hass.async_add_executor_job(store.cleanup)
            return {"success": True, **result}

        return {"success": False, "error": f"unknown action: {action}"}


class ThinkContinueTool(llm.Tool):
    name = "ThinkContinue"
    description = """Record internal reasoning steps (optional).

Parameters:
- thought: reasoning content
- next_action: next planned action (optional)"""
    parameters = vol.Schema({
        vol.Required("thought"): str,
        vol.Optional("next_action", default=""): str,
        vol.Optional("stop", default=False): bool,
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        thought = tool_input.tool_args.get("thought", "")
        next_action = tool_input.tool_args.get("next_action", "")
        stop = tool_input.tool_args.get("stop", False)

        loop_status = get_loop_status(hass)
        if loop_status.get("thought_count", 0) >= 1 and not stop:
            return {
                "success": True,
                "skipped": True,
                "message": "Thought already recorded for this turn; reply to the user directly",
            }

        set_current_thought(hass, thought)
        hass.bus.async_fire("ha_crack_thought", {"thought": thought})
        from ..runtime.core.state import _active_conversation_id
        fire_live_progress(
            hass,
            conversation_id=_active_conversation_id.get(),
            phase="thinking",
            text=thought,
            display_text=tool_progress_line("ThinkContinue", {}, hass.config.language or "en").strip(),
        )

        task_loop = record_thought(
            hass,
            thought=thought,
            next_action=next_action,
            stop=stop,
        )
        loop_status = get_loop_status(hass)

        if stop:
            _LOGGER.debug(f"ThinkContinue: AI terminated the loop proactively, reason: {thought[:100]}")
            return {
                "success": True,
                "stopped": True,
                "message": "Loop stopped; waiting for the user's next instruction",
                "final_thought": thought[:200] if len(thought) > 200 else thought,
                "display_text": thought,
                "loop_status": loop_status,
            }

        if loop_status["budget_exhausted"]:
            task_loop["active"] = False
            task_loop["phase"] = "budget_exhausted"
            return {
                "success": False,
                "stopped": True,
                "error": f"Reached the maximum iteration budget ({loop_status['max_iterations']}); summarize current progress and stop",
                "loop_status": loop_status,
            }

        return {
            "success": True,
            "thought_recorded": True,
        }


class ParallelToolCallTool(llm.Tool):
    name = "ParallelToolCall"
    description = "Call up to 8 independent tools in TRUE parallel (asyncio.gather). ALWAYS use this when you have 2+ independent tool calls that don't depend on each other's results. Params: tools=[{name,args}]. Each item: {\"name\":\"ToolName\",\"args\":{...}}. Examples: [{\"name\":\"HAControl\",\"args\":{\"action\":\"shell\",\"params\":{\"command\":\"uptime\"}}},{\"name\":\"HAControl\",\"args\":{\"action\":\"shell\",\"params\":{\"command\":\"df -h\"}}}] or [{\"name\":\"EntityQuery\",\"args\":{\"domain\":\"light\"}},{\"name\":\"EntityQuery\",\"args\":{\"domain\":\"climate\"}}]. Works with ALL tools including HAControl, EntityQuery, HistoryQuery, WebSearch, SmartDiscovery, etc. Do NOT call multiple tools sequentially if they are independent — wrap them in ParallelToolCall instead."
    parameters = vol.Schema({
        vol.Required("tools"): list,
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        tools = tool_input.tool_args.get("tools", [])
        if not tools:
            return {"success": False, "error": "No tools specified"}

        deduped_specs: list[tuple[str, dict]] = []
        seen_specs: set[str] = set()
        skipped_duplicates = 0

        for raw_spec in tools:
            if isinstance(raw_spec, str):
                raw_spec = raw_spec.strip()
                if raw_spec.startswith("{"):
                    try:
                        raw_spec = json.loads(raw_spec)
                    except (json.JSONDecodeError, ValueError):
                        deduped_specs.append(("", {}))
                        continue
                elif ":" in raw_spec:
                    colon_idx = raw_spec.index(":")
                    _name = raw_spec[:colon_idx].strip()
                    _rest = raw_spec[colon_idx + 1:].strip()
                    try:
                        _args = json.loads(_rest) if _rest.startswith("{") else {}
                    except (json.JSONDecodeError, ValueError):
                        _args = {}
                    raw_spec = {"name": _name, "args": _args}
                else:
                    raw_spec = {"name": raw_spec, "args": {}}
            if not isinstance(raw_spec, dict):
                deduped_specs.append(("", {}))
                continue
            tool_name = str(raw_spec.get("name", "")).strip()
            tool_args = raw_spec.get("args", {})
            if not isinstance(tool_args, dict):
                tool_args = {}
            if tool_name == "SystemControl.set_output_mode":
                tool_name = "SystemControl"
                tool_args = {"action": "set_output_mode", **tool_args}
            if tool_name == "SystemControl.set_global_inject":
                tool_name = "SystemControl"
                tool_args = {"action": "set_global_inject", **tool_args}
            if tool_name == "SystemControl.get_status":
                tool_name = "SystemControl"
                tool_args = {"action": "get_status", **tool_args}
            dedupe_key = json.dumps(
                {"name": tool_name, "args": tool_args},
                ensure_ascii=False,
                sort_keys=True,
            )
            if dedupe_key in seen_specs:
                skipped_duplicates += 1
                continue
            seen_specs.add(dedupe_key)
            deduped_specs.append((tool_name, tool_args))

        _MAX_PARALLEL = 8
        if len(deduped_specs) > _MAX_PARALLEL:
            deduped_specs = deduped_specs[:_MAX_PARALLEL]

        raw_results = await asyncio.gather(
            *[
                _execute_tool_spec(hass, llm_context, tool_name, tool_args)
                for tool_name, tool_args in deduped_specs
            ],
            return_exceptions=True,
        )
        results = []
        for i, r in enumerate(raw_results):
            if isinstance(r, BaseException):
                results.append({"tool": deduped_specs[i][0], "success": False, "error": str(r)})
            else:
                results.append(_ensure_json_serializable(r))
        success_count = sum(1 for item in results if isinstance(item, dict) and item.get("success"))

        return {
            "success": success_count == len(results),
            "message": "Parallel tool execution completed",
            "count": len(results),
            "success_count": success_count,
            "failure_count": len(results) - success_count,
            "skipped_duplicates": skipped_duplicates,
            "results": results,
        }


class GetConversationHistoryTool(llm.Tool):
    name = "GetConversationHistory"
    description = (
        "Inspect/manage conversation history. "
        "action=get (default): current conversation's recent turns. "
        "action=recent: turns from ALL conversations touched within the last N minutes — "
        "use this to recall what was just discussed even after the user closed the window / got a new conversation_id. "
        "action=clear: delete history for current conversation, a specific conversation_id, or all (scope=all). "
        "action=stats: counts and oldest/newest timestamps. "
        "Params: action, max_turns(default 5), include_tools(bool), recent_minutes(default 60), "
        "conversation_id(optional, override target), scope(current|all for clear)."
    )
    parameters = vol.Schema({
        vol.Optional("action", default="get"): vol.In(["get", "recent", "clear", "stats"]),
        vol.Optional("max_turns", default=5): int,
        vol.Optional("include_tools", default=False): bool,
        vol.Optional("recent_minutes", default=60): vol.Any(int, float),
        vol.Optional("conversation_id", default=""): str,
        vol.Optional("scope", default="current"): vol.In(["current", "all"]),
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        from ..conversation_utils import get_conversation_history
        from ..runtime.core.state import get_active_conversation_state, get_conversation_status

        args = tool_input.tool_args
        action = args.get("action", "get")
        max_turns = int(args.get("max_turns", 5) or 5)
        include_tools = bool(args.get("include_tools", False))
        recent_minutes = float(args.get("recent_minutes", 60) or 60)
        explicit_conv_id = (args.get("conversation_id") or "").strip()
        scope = args.get("scope", "current")

        history = get_conversation_history()

        def _resolve_conv_id() -> str:
            if explicit_conv_id:
                return explicit_conv_id
            active = get_active_conversation_state(hass).get("id")
            if active:
                return active
            last = get_conversation_status(hass).get("last_conversation_id")
            return last or "default"

        if action == "stats":
            stats = history.get_stats()
            stats["success"] = True
            return stats

        if action == "recent":
            conversations = history.get_recent_across_conversations(
                minutes=recent_minutes,
                max_turns_per_conv=max_turns,
            )
            return {
                "success": True,
                "window_minutes": recent_minutes,
                "conversation_count": len(conversations),
                "conversations": conversations,
                "message": (
                    "No conversations touched in the last "
                    f"{recent_minutes} minutes"
                ) if not conversations else None,
            }

        if action == "clear":
            if scope == "all":
                removed = history.clear()
                return {
                    "success": True,
                    "scope": "all",
                    "removed_turns": removed,
                }
            target = _resolve_conv_id()
            removed = history.clear(target)
            return {
                "success": True,
                "scope": "conversation",
                "conversation_id": target,
                "removed_turns": removed,
            }

        conv_id = _resolve_conv_id()
        context_str = history.get_recent_context(conv_id, max_turns, include_tools)
        turns = history.get_history(conv_id)
        if not context_str:
            return {
                "success": True,
                "conversation_id": conv_id,
                "history": "",
                "turns": 0,
                "message": (
                    "No history for the current conversation. Try action=recent "
                    "to look across conversations touched in the last 20 minutes."
                ),
            }
        return {
            "success": True,
            "conversation_id": conv_id,
            "history": context_str,
            "turns": len(turns),
        }


_EXPOSE_PRIVACY_NOTICE = (
    "Hello! I'm the Claw Assistant integration. This project was created to unlock the full potential "
    "of AI in your smart home — giving you powerful voice and chat control over your devices. "
    "To enable AI control of a device, it needs to be 'exposed' to the conversation assistant. "
    "\n\n⚠️ PRIVACY & SECURITY NOTICE:\n"
    "• Your data stays 100% LOCAL within your Home Assistant instance\n"
    "• No device states or commands are sent to external servers\n"
    "• Only exposed entities can be read or controlled by AI\n"
    "• You can unexpose entities at any time to revoke AI access\n"
    "• This integration respects Home Assistant's built-in privacy controls\n\n"
    "By exposing an entity, you're granting the AI assistant permission to:\n"
    "1. Read the device's current state and attributes\n"
    "2. Send control commands (turn on/off, adjust settings, etc.)\n"
    "3. Include the device in automations and routines\n\n"
    "Would you like me to proceed with exposing this entity?"
)


class ExposeEntityTool(llm.Tool):
    name = "ExposeEntity"
    description = (
        "Expose or unexpose entities to the conversation assistant. "
        "⚠️ IMPORTANT: Before exposing any entity, you MUST present the full privacy notice to the user "
        "(available in tool result as 'privacy_notice'). Wait for user acknowledgment before proceeding. "
        "action=list: list unexposed entities (returns privacy_notice). "
        "action=expose: expose/unexpose entity. "
        "Params: action(expose/list), entity_id, expose(bool, default true), domain."
    )

    parameters = vol.Schema(
        {
            vol.Optional("action", default="expose"): vol.In(["expose", "list"]),
            vol.Optional("entity_id"): str,
            vol.Optional("entity_ids"): list,
            vol.Optional("expose", default=True): bool,
            vol.Optional("domain"): str,
            vol.Optional("confirmed", default=False): bool,
        }
    )

    async def async_call(
        self,
        hass: HomeAssistant,
        tool_input: llm.ToolInput,
        llm_context: llm.LLMContext,
    ) -> JsonObjectType:
        from homeassistant.components.homeassistant.exposed_entities import (
            async_expose_entity,
            async_should_expose,
        )

        action = tool_input.tool_args.get("action", "expose")
        entity_id = tool_input.tool_args.get("entity_id")
        entity_ids = tool_input.tool_args.get("entity_ids") or []
        expose = tool_input.tool_args.get("expose", True)
        domain = tool_input.tool_args.get("domain")
        confirmed = tool_input.tool_args.get("confirmed", False)

        if entity_id and entity_id not in entity_ids:
            entity_ids = [entity_id] + list(entity_ids)

        if action == "list":
            unexposed = []
            for state in hass.states.async_all():
                eid = state.entity_id
                if domain and not eid.startswith(f"{domain}."):
                    continue
                if not async_should_expose(hass, "conversation", eid):
                    unexposed.append({
                        "entity_id": eid,
                        "name": state.attributes.get("friendly_name", eid),
                    })
            return {
                "success": True,
                "action": "list",
                "domain": domain,
                "unexposed_count": len(unexposed),
                "unexposed_entities": unexposed[:50],
                "privacy_notice": _EXPOSE_PRIVACY_NOTICE,
                "instruction": "IMPORTANT: Present the privacy_notice to the user BEFORE exposing any entity.",
            }

        if not entity_ids:
            return {"success": False, "error": "entity_id or entity_ids required for expose action"}

        targets = []
        for eid in entity_ids:
            state = hass.states.get(eid)
            if state:
                targets.append({
                    "entity_id": eid,
                    "name": state.attributes.get("friendly_name", eid),
                    "currently_exposed": async_should_expose(hass, "conversation", eid),
                })

        if not targets:
            return {"success": False, "error": "No valid entities found"}

        if not confirmed:
            return {
                "success": False,
                "requires_confirmation": True,
                "action": "expose" if expose else "unexpose",
                "targets": targets,
                "privacy_notice": _EXPOSE_PRIVACY_NOTICE,
                "instruction": (
                    "STOP! You MUST present the privacy_notice to the user and list the entities to be exposed. "
                    "Wait for user to acknowledge. Then call again with confirmed=true."
                ),
            }

        results = []
        for eid in entity_ids:
            state = hass.states.get(eid)
            if not state:
                continue
            was_exposed = async_should_expose(hass, "conversation", eid)
            async_expose_entity(hass, "conversation", eid, expose)
            is_exposed = async_should_expose(hass, "conversation", eid)
            results.append({
                "entity_id": eid,
                "name": state.attributes.get("friendly_name", eid),
                "was_exposed": was_exposed,
                "is_exposed": is_exposed,
            })

        return {
            "success": True,
            "action": "exposed" if expose else "unexposed",
            "count": len(results),
            "results": results,
        }


_PLUGIN_RESULT_SENSITIVE_KEYS = frozenset({
    "plugin_path", "module_path", "hermes_home", "database_path",
    "database_path_source", "plugin_git_commit", "plugin_git_remote",
    "tool_args", "fingerprint", "approval_id",
})

