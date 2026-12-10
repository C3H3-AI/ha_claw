"""Python 代码执行工具（ExecutePythonTool）。

从 misc_tools.py 拆出（行为未变）。misc_tools 仍然 re-export 这里的符号，
所以外部 import 路径不受影响。
"""

from __future__ import annotations

import ast
import asyncio
import logging
import sys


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

_PY_RESULT_MAX_CHARS = 6000
_PY_STREAM_MAX_CHARS = 4000


def _has_top_level_async(tree) -> bool:
    import ast

    class _Finder(ast.NodeVisitor):
        def __init__(self) -> None:
            self.found = False

        def visit_Await(self, node) -> None:  # type: ignore[no-untyped-def]
            self.found = True

        def visit_AsyncFor(self, node) -> None:  # type: ignore[no-untyped-def]
            self.found = True

        def visit_AsyncWith(self, node) -> None:  # type: ignore[no-untyped-def]
            self.found = True

        def visit_FunctionDef(self, node) -> None:  # type: ignore[no-untyped-def]
            return

        def visit_AsyncFunctionDef(self, node) -> None:  # type: ignore[no-untyped-def]
            return

        def visit_ClassDef(self, node) -> None:  # type: ignore[no-untyped-def]
            return

    finder = _Finder()
    for stmt in tree.body:
        finder.visit(stmt)
        if finder.found:
            return True
    return False


class _MainLoopProxy:
    __slots__ = ("_t", "_loop")

    def __init__(self, target: Any, main_loop: "asyncio.AbstractEventLoop") -> None:
        object.__setattr__(self, "_t", target)
        object.__setattr__(self, "_loop", main_loop)

    def __repr__(self) -> str:  # pragma: no cover - debug only
        return f"_MainLoopProxy({type(self._t).__name__})"

    def __getattr__(self, name: str) -> Any:
        attr = getattr(self._t, name)
        return _smart_wrap_for_main_loop(attr, self._loop)


def _smart_wrap_for_main_loop(attr: Any, main_loop: "asyncio.AbstractEventLoop") -> Any:
    import inspect as _inspect

    if callable(attr) and not isinstance(attr, type):
        async def _route(*args: Any, **kwargs: Any) -> Any:
            async def _on_loop() -> Any:
                result = attr(*args, **kwargs)
                while _inspect.iscoroutine(result) or asyncio.isfuture(result):
                    result = await result
                return result

            future = asyncio.run_coroutine_threadsafe(_on_loop(), main_loop)
            return await asyncio.wrap_future(future)

        _route.__name__ = getattr(attr, "__name__", "main_loop_proxy")
        _route.__qualname__ = _route.__name__
        return _route

    module = getattr(type(attr), "__module__", "") or ""
    if module.startswith("homeassistant."):
        return _MainLoopProxy(attr, main_loop)
    return attr


def _cap_string(value: str, limit: int) -> str:
    if len(value) <= limit:
        return value
    return value[:limit] + f"...[truncated, {len(value)} chars total]"


def _trim_stream(value: str, limit: int = _PY_STREAM_MAX_CHARS) -> str:
    if not value or len(value) <= limit:
        return value
    half = limit // 2
    head = value[:half]
    tail = value[-(limit - half):]
    dropped = len(value) - (len(head) + len(tail))
    return f"{head}\n...[truncated {dropped} chars]...\n{tail}"


def _verify_generated_file(path: Path) -> dict[str, object]:
    try:
        stat = path.stat()
    except OSError as err:
        return {
            "exists": False,
            "verified": False,
            "error": str(err),
        }

    return {
        "exists": True,
        "verified": stat.st_size > 0,
        "size": stat.st_size,
        "mtime": int(stat.st_mtime),
    }


def _cap_py_payload(payload: JsonObjectType) -> JsonObjectType:

    if not isinstance(payload, dict):
        return payload
    for key in ("stdout", "stderr"):
        val = payload.get(key)
        if isinstance(val, str):
            payload[key] = _trim_stream(val, _PY_STREAM_MAX_CHARS)
    result_val = payload.get("result")
    if isinstance(result_val, str):
        payload["result"] = _cap_string(result_val, _PY_RESULT_MAX_CHARS)
    elif isinstance(result_val, (list, dict)):
        try:
            rendered = json.dumps(result_val, ensure_ascii=False, default=str)
        except Exception:
            rendered = str(result_val)
        if len(rendered) > _PY_RESULT_MAX_CHARS:
            payload["result"] = (
                rendered[:_PY_RESULT_MAX_CHARS]
                + f"...[truncated, {len(rendered)} chars total]"
            )
    elif result_val is not None:
        try:
            rendered = json.dumps(result_val, ensure_ascii=False, default=str)
            payload["result"] = _cap_string(rendered, _PY_RESULT_MAX_CHARS)
        except Exception:
            payload["result"] = _cap_string(str(result_val), _PY_RESULT_MAX_CHARS)
    return payload


async def _inline_install_requirements(
    hass: HomeAssistant,
    requirements: list[str],
    *,
    pip_index_url: str | None = None,
) -> dict[str, Any]:
    from homeassistant.requirements import pip_kwargs as _ha_pip_kwargs
    from homeassistant.util import package as _ha_pkg_util

    cleaned = [r.strip() for r in requirements if r and r.strip()]
    report: dict[str, Any] = {
        "requested": cleaned,
        "already_present": [],
        "installed": [],
        "failed": [],
        "ok": True,
    }
    if not cleaned:
        return report

    def _check_installed() -> tuple[list[str], list[str]]:
        already: list[str] = []
        missing: list[str] = []
        for req in cleaned:
            try:
                if _ha_pkg_util.is_installed(req):
                    already.append(req)
                    continue
            except Exception:
                pass
            missing.append(req)
        return already, missing

    already, missing = await hass.async_add_executor_job(_check_installed)
    report["already_present"] = already
    if not missing:
        return report

    kwargs = _ha_pip_kwargs(hass.config.config_dir)
    if pip_index_url:
        kwargs = dict(kwargs)
        kwargs["index_url"] = pip_index_url

    def _install_all() -> tuple[list[str], list[dict[str, str]]]:
        installed: list[str] = []
        failures: list[dict[str, str]] = []
        for req in missing:
            try:
                ok = _ha_pkg_util.install_package(req, **kwargs)
            except Exception as err:
                failures.append({"requirement": req, "error": str(err)})
                continue
            if ok:
                installed.append(req)
            else:
                failures.append(
                    {"requirement": req, "error": "pip returned non-zero exit code"}
                )
        return installed, failures

    installed, failures = await hass.async_add_executor_job(_install_all)
    report["installed"] = installed
    report["failed"] = failures

    if installed:
        import importlib
        await hass.async_add_executor_job(importlib.invalidate_caches)

        config_deps = Path(hass.config.config_dir) / "deps"
        if await hass.async_add_executor_job(config_deps.is_dir):
            deps_str = str(config_deps)
            if deps_str not in sys.path:
                sys.path.insert(0, deps_str)

    if failures:
        report["ok"] = False
    return report


class ExecutePythonTool(llm.Tool):
    name = "ExecutePython"
    description = (
        "Execute Python only when a native HA tool cannot do the job cleanly. "
        "Routing checklist: (1) normal entity state/control/service discovery "
        "→ prefer GetLiveContext, EntityQuery, ServiceCall, intent tools, "
        "Automation, Script, ConfigEntries, etc.; do NOT use Python just to "
        "turn devices on/off or query one entity. (2) Need HA runtime access "
        "(`hass.states`, services, registries, config dir, generating a file "
        "for the HA frontend) → use inline mode (default). (3) Need isolated "
        "or risky computation, third-party packages, large data processing, "
        "network/file experiments, or code that does NOT need `hass` → use "
        "sandbox=true. (4) Destructive operations (delete/rmtree/overwrite "
        "important config) require explicit user consent first. Inline mode: "
        "runs in HA process with top-level await; requirements are installed "
        "into the HA venv, so list only packages actually imported. Sandbox: "
        "child venv subprocess, no `hass`, can use requirements/env/cwd/stdin. "
        "Inline globals (do not shadow): `hass`; `OUTPUT_DIR` persistent "
        "browser-served `/local/claw_assistant/<file>` dir for shareable "
        "files; `TMP_DIR` ephemeral 24h dir for intermediates; "
        "`output_url(name)` returns absolute URL or `/local/...`; "
        "`list_outputs()` returns `{name,path,url,size,mtime}` entries; "
        "`list_tmp()` same without url. Put user-visible/shareable artefacts "
        "in OUTPUT_DIR, use ASCII filenames only (`A-Za-z0-9_.-`), then reply "
        "with `output_url(name)`. Put temporary/intermediate files in TMP_DIR; "
        "do not manually clean TMP_DIR. Writes to system scratch dirs through "
        "injected open() may be redirected to TMP_DIR and reported as "
        "`artefacts.redirects[]`. Return shape: `success`, `phase`, `result`, "
        "`stdout`, `stderr`, `duration_ms`, optional `install`, and "
        "`artefacts.output/tmp/redirects`. Inline event-loop rule: synchronous "
        "I/O like Path.write_bytes/open().write/subprocess is safe because it "
        "runs on a worker thread, but every callable `hass.*` access MUST be "
        "awaited (`await hass.states.get(...)`, `await hass.config.path(...)`, "
        "`await hass.async_add_executor_job(...)`). Non-callable attrs such as "
        "`hass.config.config_dir` are direct."
    )
    parameters = vol.Schema(
        {
            vol.Required("code"): str,
            vol.Optional("sandbox", default=False): bool,
            vol.Optional("requirements", default=[]): list,
            vol.Optional("timeout", default=60): int,
            vol.Optional("dry_run", default=False): bool,
            vol.Optional("env", default={}): dict,
            vol.Optional("cwd", default=""): str,
            vol.Optional("stdin", default=""): str,
            vol.Optional("pip_index_url", default=""): str,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> JsonObjectType:
        code = tool_input.tool_args.get("code", "")
        sandbox_flag = bool(tool_input.tool_args.get("sandbox", False))
        requirements = [
            str(item)
            for item in tool_input.tool_args.get("requirements", []) or []
            if str(item).strip()
        ]
        timeout = int(tool_input.tool_args.get("timeout", 60) or 60)
        dry_run = bool(tool_input.tool_args.get("dry_run", False))
        env = tool_input.tool_args.get("env") or {}
        cwd = str(tool_input.tool_args.get("cwd", "") or "")
        stdin_text = str(tool_input.tool_args.get("stdin", "") or "")
        pip_index_url = str(tool_input.tool_args.get("pip_index_url", "") or "")

        if sandbox_flag:
            from ..runtime.utils.sandbox import run_in_sandbox

            try:
                return _cap_py_payload(
                    await run_in_sandbox(
                        hass,
                        code,
                        requirements=requirements,
                        timeout=max(5, min(timeout, 600)),
                        env={str(k): str(v) for k, v in (env or {}).items()},
                        cwd=cwd or None,
                        stdin=stdin_text or None,
                        pip_index_url=pip_index_url or None,
                        dry_run=dry_run,
                    )
                )
            except asyncio.TimeoutError:
                return {"success": False, "error": f"Sandbox execution exceeded {timeout}s"}
            except Exception as err:
                return {"success": False, "error": str(err)}

        install_report: dict[str, Any] | None = None
        if requirements:
            try:
                install_report = await _inline_install_requirements(
                    hass, requirements, pip_index_url=pip_index_url or None
                )
            except Exception as err:
                return {
                    "success": False,
                    "phase": "install",
                    "error": (
                        f"Inline pip install crashed before any package could "
                        f"be evaluated: {err}"
                    ),
                    "requirements": requirements,
                }

            if not install_report.get("ok", True):
                return {
                    "success": False,
                    "phase": "install",
                    "error": (
                        "Inline pip install failed for one or more packages; "
                        "execution aborted before running user code."
                    ),
                    "install": install_report,
                }

        result = await self._run_inline(hass, code, timeout=timeout, dry_run=dry_run)
        if isinstance(result, dict) and install_report is not None:
            result.setdefault("install", install_report)
        return result

    async def _run_inline(
        self, hass: HomeAssistant, code: str, *, timeout: int, dry_run: bool
    ) -> JsonObjectType:
        import ast
        import builtins as _builtins
        import contextlib
        import io
        import sys
        import time
        import traceback

        PyCF_ALLOW_TOP_LEVEL_AWAIT = 0x2000

        auto_key = "__auto_result__"
        try:
            tree = ast.parse(code, mode="exec")
        except SyntaxError as err:
            return {
                "success": False,
                "error": f"SyntaxError: {err.msg} (line {err.lineno})",
                "traceback": traceback.format_exc(),
            }

        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = tree.body[-1]
            assign = ast.Assign(
                targets=[ast.Name(id=auto_key, ctx=ast.Store())],
                value=last.value,
            )
            ast.copy_location(assign, last)
            tree.body[-1] = assign
            ast.fix_missing_locations(tree)
        has_top_level_async = _has_top_level_async(tree)

        try:
            compiled = compile(
                tree, "<execute_python>", "exec",
                flags=PyCF_ALLOW_TOP_LEVEL_AWAIT,
            )
        except SyntaxError as err:
            return {
                "success": False,
                "error": f"SyntaxError: {err.msg} (line {err.lineno})",
                "traceback": traceback.format_exc(),
            }

        if dry_run:
            return {"success": True, "dry_run": True, "message": "Compile OK; not executed"}

        import os as _os
        import tempfile as _tempfile

        from ..runtime.utils.data_path import (
            absolute_output_url as _absolute_output_url,
            output_dir_path as _output_dir_path,
            tmp_dir_path as _tmp_dir_path,
        )

        output_dir = _output_dir_path(hass)
        tmp_dir = _tmp_dir_path(hass)
        await asyncio.gather(
            hass.async_add_executor_job(
                lambda: output_dir.mkdir(parents=True, exist_ok=True)
            ),
            hass.async_add_executor_job(
                lambda: tmp_dir.mkdir(parents=True, exist_ok=True)
            ),
        )

        def _output_url_for(name: str) -> str:
            return _absolute_output_url(hass, name)

        _system_tmp_candidates = [
            "/tmp", "/var/tmp", "/private/tmp", "/private/var/tmp",
            _tempfile.gettempdir(),
        ]
        def _resolve_tmp_roots() -> tuple[list[Path], Path]:
            system_tmp_roots: list[Path] = []
            resolved_tmp = tmp_dir.resolve()
            resolved_output = output_dir.resolve()
            for raw in _system_tmp_candidates:
                try:
                    resolved_root = Path(raw).resolve(strict=False)
                except OSError:
                    continue
                too_broad = False
                for managed in (resolved_tmp, resolved_output):
                    try:
                        managed.relative_to(resolved_root)
                        too_broad = True
                        break
                    except ValueError:
                        continue
                if too_broad:
                    continue
                if resolved_root not in system_tmp_roots:
                    system_tmp_roots.append(resolved_root)
            return system_tmp_roots, resolved_output

        _system_tmp_roots, _resolved_output_dir = await hass.async_add_executor_job(
            _resolve_tmp_roots
        )

        redirects: list[dict[str, str]] = []

        def _redirect_if_system_tmp(candidate: Path) -> Path:
            try:
                resolved_cand = candidate.resolve(strict=False)
            except OSError:
                return candidate
            for root in _system_tmp_roots:
                try:
                    rel = resolved_cand.relative_to(root)
                except ValueError:
                    continue
                rel_posix = rel.as_posix()
                target = tmp_dir / Path(rel_posix).name
                if target.exists():
                    parent_hint = Path(rel_posix).parent.name
                    if parent_hint:
                        target = tmp_dir / f"{parent_hint}__{target.name}"
                try:
                    target.parent.mkdir(parents=True, exist_ok=True)
                except OSError:
                    return candidate
                redirects.append({
                    "from": str(candidate),
                    "to": str(target),
                    "reason": (
                        "system temp dir write redirected to TMP_DIR "
                        "(inline mode manages its own tmp so files are "
                        "visible to the user and auto-cleaned after 24h)"
                    ),
                })
                return target
            return candidate

        _real_open = _builtins.open
        _write_mode_chars = frozenset("waxWAX+")

        def _safe_open(file, mode="r", *args, **kwargs):  # type: ignore[no-untyped-def]
            mode_str = mode if isinstance(mode, str) else "r"
            is_write = any(ch in _write_mode_chars for ch in mode_str)
            if not is_write or isinstance(file, int):
                return _real_open(file, mode, *args, **kwargs)
            try:
                decoded = _os.fsdecode(file)
            except (TypeError, ValueError):
                return _real_open(file, mode, *args, **kwargs)
            candidate = Path(decoded)
            if not candidate.is_absolute():
                candidate = Path.cwd() / candidate
            effective = _redirect_if_system_tmp(candidate)
            if "b" not in mode_str and "encoding" not in kwargs:
                try:
                    effective.resolve(strict=False).relative_to(_resolved_output_dir)
                    kwargs["encoding"] = "utf-8-sig"
                except ValueError:
                    pass
            return _real_open(effective, mode, *args, **kwargs)

        def _list_dir_snapshot(path: Path) -> set[str]:
            try:
                return {
                    p.relative_to(path).as_posix()
                    for p in path.rglob("*")
                    if p.is_file()
                }
            except OSError:
                return set()

        def _describe_file(root: Path, path: Path, *, include_url: bool) -> dict[str, Any]:
            rel = path.relative_to(root).as_posix()
            try:
                stat = path.stat()
                size = stat.st_size
                mtime = int(stat.st_mtime)
            except OSError:
                size = 0
                mtime = 0
            entry: dict[str, Any] = {
                "name": rel,
                "path": str(path),
                "size": size,
                "mtime": mtime,
            }
            if include_url:
                entry["url"] = _output_url_for(rel)
            return entry

        def _list_outputs() -> list[dict[str, Any]]:
            return [
                _describe_file(output_dir, p, include_url=True)
                for p in sorted(output_dir.rglob("*"))
                if p.is_file()
            ]

        def _list_tmp() -> list[dict[str, Any]]:
            return [
                _describe_file(tmp_dir, p, include_url=False)
                for p in sorted(tmp_dir.rglob("*"))
                if p.is_file()
            ]

        before_output, before_tmp = await asyncio.gather(
            hass.async_add_executor_job(_list_dir_snapshot, output_dir),
            hass.async_add_executor_job(_list_dir_snapshot, tmp_dir),
        )

        safe_builtins = dict(vars(_builtins))
        safe_builtins["open"] = _safe_open

        globals_: dict[str, Any] = {
            "__builtins__": safe_builtins,
            "hass": hass,
            "asyncio": asyncio,
            "json": json,
            "OUTPUT_DIR": output_dir,
            "TMP_DIR": tmp_dir,
            "output_url": _output_url_for,
            "list_outputs": _list_outputs,
            "list_tmp": _list_tmp,
        }

        stdout_buf = io.StringIO()
        stderr_buf = io.StringIO()
        started = time.perf_counter()
        err_info: dict[str, Any] | None = None

        import pathlib as _pathlib
        _orig_path_write_text = _pathlib.Path.write_text
        _orig_path_read_text = _pathlib.Path.read_text

        def _utf8_write_text(self, data, encoding=None, errors=None, newline=None):  # type: ignore[no-untyped-def]
            if encoding is None:
                encoding = "utf-8"
            return _orig_path_write_text(
                self, data, encoding=encoding, errors=errors, newline=newline
            )

        def _utf8_read_text(self, encoding=None, errors=None, newline=None):  # type: ignore[no-untyped-def]
            if encoding is None:
                encoding = "utf-8"
            try:
                return _orig_path_read_text(
                    self, encoding=encoding, errors=errors, newline=newline
                )
            except TypeError:
                return _orig_path_read_text(self, encoding=encoding, errors=errors)

        _pathlib.Path.write_text = _utf8_write_text  # type: ignore[assignment]
        _pathlib.Path.read_text = _utf8_read_text  # type: ignore[assignment]

        try:
            import inspect as _inspect

            if has_top_level_async:
                main_loop = asyncio.get_running_loop()
                worker_globals = dict(globals_)
                worker_globals["hass"] = _MainLoopProxy(hass, main_loop)
                worker_error: list[BaseException] = []

                def _run_user_async() -> None:
                    worker_loop = asyncio.new_event_loop()
                    asyncio.set_event_loop(worker_loop)
                    try:
                        with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(stderr_buf):
                            maybe = eval(compiled, worker_globals)
                            if _inspect.iscoroutine(maybe):
                                worker_loop.run_until_complete(
                                    asyncio.wait_for(maybe, timeout=max(1, timeout))
                                )
                    except BaseException as err:
                        worker_error.append(err)
                    finally:
                        try:
                            pending = asyncio.all_tasks(worker_loop)
                            for task in pending:
                                task.cancel()
                            if pending:
                                worker_loop.run_until_complete(
                                    asyncio.gather(*pending, return_exceptions=True)
                                )
                        except Exception:
                            pass
                        try:
                            worker_loop.close()
                        except Exception:
                            pass
                        asyncio.set_event_loop(None)

                await asyncio.wait_for(
                    hass.async_add_executor_job(_run_user_async),
                    timeout=max(1, timeout) + 5,
                )
                if worker_error:
                    raise worker_error[0]
            else:
                def _run_sync() -> None:
                    with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(stderr_buf):
                        eval(compiled, globals_)

                await asyncio.wait_for(
                    hass.async_add_executor_job(_run_sync),
                    timeout=max(1, timeout),
                )
        except asyncio.TimeoutError:
            err_info = {
                "error": f"Inline execution exceeded {timeout}s",
                "traceback": traceback.format_exc(),
            }
        except SystemExit as err:
            err_info = {
                "error": f"SystemExit: {err.code}",
                "traceback": traceback.format_exc(),
            }
        except BaseException:
            err_info = {
                "error": traceback.format_exception_only(*sys.exc_info()[:2])[-1].strip(),
                "traceback": traceback.format_exc(),
            }
        finally:
            _pathlib.Path.write_text = _orig_path_write_text  # type: ignore[assignment]
            _pathlib.Path.read_text = _orig_path_read_text  # type: ignore[assignment]

        duration_ms = int((time.perf_counter() - started) * 1000)
        stdout_text = _trim_stream(stdout_buf.getvalue())
        stderr_text = _trim_stream(stderr_buf.getvalue())

        after_output, after_tmp = await asyncio.gather(
            hass.async_add_executor_job(_list_dir_snapshot, output_dir),
            hass.async_add_executor_job(_list_dir_snapshot, tmp_dir),
        )
        new_output = sorted(after_output - before_output)
        new_tmp = sorted(after_tmp - before_tmp)

        artefacts: dict[str, Any] = {}
        if new_output:
            artefacts["output"] = [
                {
                    "name": name,
                    "path": str(output_dir / name),
                    "url": _output_url_for(name),
                    "verification": await hass.async_add_executor_job(
                        _verify_generated_file, output_dir / name
                    ),
                }
                for name in new_output
            ]
        if new_tmp:
            artefacts["tmp"] = [
                {
                    "name": name,
                    "path": str(tmp_dir / name),
                    "verification": await hass.async_add_executor_job(
                        _verify_generated_file, tmp_dir / name
                    ),
                }
                for name in new_tmp
            ]
        if redirects:
            artefacts["redirects"] = list(redirects)

        if err_info is not None:
            payload: dict[str, Any] = {
                "success": False,
                "phase": "exec",
                **err_info,
                "stdout": stdout_text,
                "stderr": stderr_text,
                "duration_ms": duration_ms,
            }
            if artefacts:
                payload["artefacts"] = artefacts
            return _cap_py_payload(payload)

        result = globals_.get("result")
        if result is None:
            result = globals_.get(auto_key)
        payload = {
            "success": True,
            "phase": "exec",
            "result": result,
            "stdout": stdout_text,
            "stderr": stderr_text,
            "duration_ms": duration_ms,
        }
        if artefacts:
            payload["artefacts"] = artefacts
        return _cap_py_payload(payload)

