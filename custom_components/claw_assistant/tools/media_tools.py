"""摄像头抓拍与媒体分析工具（CameraCaptureTool / MediaAnalyzeTool）。

从 misc_tools.py 拆出（行为未变）。misc_tools 仍然 re-export 这里的符号，
所以外部 import 路径不受影响。
"""

from __future__ import annotations

import asyncio
import base64
import logging
import os
import shutil
import tempfile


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


def _compress_camera_frame(
    raw_bytes: bytes,
    max_dim: int,
    target_kb: int,
    min_quality: int = 35,
) -> tuple[bytes, int, int, int]:

    from io import BytesIO
    from PIL import Image as PILImage

    img = PILImage.open(BytesIO(raw_bytes))
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")

    w, h = img.size
    longest = max(w, h)
    if longest > max_dim:
        scale = max_dim / longest
        w = int(w * scale)
        h = int(h * scale)
        img = img.resize((w, h), PILImage.LANCZOS)

    target_bytes = target_kb * 1024
    data = b""
    for quality in (75, 65, 55, 45, min_quality):
        buf = BytesIO()
        img.save(buf, format="JPEG", quality=quality, optimize=True)
        data = buf.getvalue()
        if len(data) <= target_bytes or quality == min_quality:
            return data, w, h, quality
    return data, w, h, min_quality


class CameraCaptureTool(llm.Tool):
    name = "CameraCapture"
    description = (
        "Camera tool: capture snapshots or analyze live camera frames.\n"
        "- camera_entity='list' (or empty) → enumerate all cameras "
        "(bypasses exposure filter).\n"
        "- mode=snapshot (default) → return snapshot_url + `markdown_hint` "
        "(ready-to-paste `![cam](url)`). On the `ha` channel include "
        "`markdown_hint` in your reply so the frontend renders the image.\n"
        "- mode=analyze → return base64 JPEG for vision reasoning; describe "
        "what you see. Only include `markdown_hint` if the user should ALSO "
        "see the image alongside your analysis.\n"
        "Params: camera_entity (entity_id / friendly name / 'list'), "
        "mode (snapshot|analyze, default snapshot), max_dim (default 640), "
        "target_kb (default 40).\n"
        "For uploaded images/videos/GIFs, use MediaAnalyze instead."
    )
    parameters = vol.Schema({
        vol.Optional("camera_entity", default=""): str,
        vol.Optional("mode", default="snapshot"): vol.In(["snapshot", "analyze"]),
        vol.Optional("max_dim", default=640): int,
        vol.Optional("target_kb", default=40): int,
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        camera_entity = (tool_input.tool_args.get("camera_entity", "") or "").strip()
        mode = (tool_input.tool_args.get("mode", "snapshot") or "snapshot").strip().lower()
        max_dim = max(160, int(tool_input.tool_args.get("max_dim", 640) or 640))
        target_kb = max(10, int(tool_input.tool_args.get("target_kb", 40) or 40))

        camera_states = hass.states.async_all("camera")
        if not camera_states:
            return {"success": False, "error": "No camera entities registered in Home Assistant"}

        cameras = [
            {
                "entity_id": state.entity_id,
                "friendly_name": state.attributes.get("friendly_name", state.entity_id),
                "state": state.state,
            }
            for state in camera_states
        ]
        camera_entities = [item["entity_id"] for item in cameras]

        if not camera_entity or camera_entity.lower() == "list":
            return {
                "success": True,
                "action": "list",
                "count": len(cameras),
                "cameras": cameras,
                "message": f"Found {len(cameras)} camera(s). Call CameraCapture again with camera_entity set to a specific entity_id.",
            }

        target_camera = None
        if camera_entity.startswith("camera."):
            target_camera = camera_entity if camera_entity in camera_entities else None
        if not target_camera:
            needle = camera_entity.lower()
            for item in cameras:
                if needle in item["friendly_name"].lower() or needle in item["entity_id"].lower():
                    target_camera = item["entity_id"]
                    break
        if not target_camera:
            return {
                "success": False,
                "error": f"Camera '{camera_entity}' not found",
                "available_cameras": cameras,
            }

        try:
            from homeassistant.components.camera import ENTITY_IMAGE_URL
            from homeassistant.helpers.network import get_url

            snapshot_url = ""
            try:
                cam_state = hass.states.get(target_camera)
                token = cam_state.attributes.get("access_token", "") if cam_state else ""
                if token:
                    base = get_url(hass, prefer_external=False)
                    snapshot_url = f"{base}{ENTITY_IMAGE_URL.format(target_camera, token)}"
            except Exception:
                pass

            if mode == "snapshot":
                if not snapshot_url:
                    return {"success": False, "error": f"Cannot build snapshot URL for {target_camera}"}
                return {
                    "success": True,
                    "camera_entity": target_camera,
                    "mode": "snapshot",
                    "snapshot_url": snapshot_url,
                    "markdown_hint": f"![{target_camera}]({snapshot_url})",
                }

            from homeassistant.components.camera import async_get_image
            from homeassistant.helpers.aiohttp_client import async_get_clientsession
            import base64

            primary_err: Exception | None = None
            raw_bytes: bytes = b""
            jpeg_bytes: bytes = b""
            final_w = final_h = final_q = 0
            fetch_path = ""

            try:
                image = await async_get_image(hass, target_camera)
                raw_bytes = image.content or b""
                if not raw_bytes:
                    raise ValueError("async_get_image returned empty content")
                jpeg_bytes, final_w, final_h, final_q = await hass.async_add_executor_job(
                    _compress_camera_frame, raw_bytes, max_dim, target_kb
                )
                fetch_path = "internal"
            except Exception as err:
                primary_err = err
                _LOGGER.debug(
                    "CameraCapture internal path failed for %s (%s); trying HTTP proxy fallback",
                    target_camera,
                    err,
                )

            if not jpeg_bytes:
                if not snapshot_url:
                    return {
                        "success": False,
                        "error": (
                            f"Failed to capture camera frame: {primary_err}. "
                            f"No access_token on {target_camera}, cannot fall back to HTTP."
                        ),
                    }
                try:
                    session = async_get_clientsession(hass)
                    async with session.get(snapshot_url) as resp:
                        resp.raise_for_status()
                        raw_bytes = await resp.read()
                    if not raw_bytes:
                        raise ValueError("HTTP camera_proxy returned empty body")
                    jpeg_bytes, final_w, final_h, final_q = await hass.async_add_executor_job(
                        _compress_camera_frame, raw_bytes, max_dim, target_kb
                    )
                    fetch_path = "http_proxy"
                except Exception as fallback_err:
                    _LOGGER.error(
                        "CameraCapture fallback also failed for %s: internal=%s; http=%s",
                        target_camera,
                        primary_err,
                        fallback_err,
                    )
                    return {
                        "success": False,
                        "error": (
                            f"Failed to capture camera frame: internal={primary_err}; "
                            f"http_proxy={fallback_err}"
                        ),
                    }

            base64_data = base64.b64encode(jpeg_bytes).decode("utf-8")
            result: dict[str, Any] = {
                "success": True,
                "camera_entity": target_camera,
                "mode": "analyze",
                "image_base64": base64_data,
                "content_type": "image/jpeg",
                "width": final_w,
                "height": final_h,
                "jpeg_quality": final_q,
                "size_bytes": len(jpeg_bytes),
                "fetch_path": fetch_path,
                "message": (
                    f"Captured {target_camera}: {final_w}x{final_h} JPEG q={final_q}, "
                    f"{len(jpeg_bytes)} bytes (via {fetch_path})"
                ),
            }
            if snapshot_url:
                result["snapshot_url"] = snapshot_url
                result["markdown_hint"] = f"![{target_camera}]({snapshot_url})"
            return result
        except Exception as err:
            _LOGGER.error("CameraCaptureTool error: %s", err)
            return {"success": False, "error": f"Failed to capture camera frame: {err}"}


_VIDEO_EXTENSIONS = frozenset({"mp4", "avi", "mov", "mkv", "webm", "flv", "m4v", "ts", "3gp"})
_IMAGE_EXTENSIONS = frozenset({"jpg", "jpeg", "png", "bmp", "webp", "tiff", "tif", "heic", "heif", "avif", "ico", "svg"})
_GIF_EXTENSION = "gif"
_MIN_VIDEO_FRAMES = 3
_MAX_VIDEO_FRAMES = 10


def _calc_frame_count(duration: float) -> int:
    if duration <= 0:
        return 4
    if duration <= 5:
        return _MIN_VIDEO_FRAMES
    if duration <= 30:
        return 4
    if duration <= 60:
        return 6
    if duration <= 180:
        return 8
    return _MAX_VIDEO_FRAMES

_FFPROBE_TIMEOUT = 10
_FFMPEG_FRAME_TIMEOUT = 30
_VIDEO_COMPRESS_THRESHOLD = 5 * 1024 * 1024
_VIDEO_COMPRESS_TIMEOUT = 120


def _compress_video_sync(ffmpeg_bin: str, src: str, dst: str) -> bool:
    import subprocess
    cmd = [
        ffmpeg_bin, "-y",
        "-i", src,
        "-vf", "scale='min(480,iw)':-2",
        "-c:v", "libx264", "-preset", "ultrafast",
        "-crf", "35",
        "-an",
        "-movflags", "+faststart",
        dst,
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=_VIDEO_COMPRESS_TIMEOUT)
        from pathlib import Path as _P
        return proc.returncode == 0 and _P(dst).is_file() and _P(dst).stat().st_size > 0
    except Exception as err:
        _LOGGER.debug("Video compress failed: %s", err)
        return False


def _get_video_duration(ffprobe_bin: str, file_path: str) -> float:
    import subprocess
    try:
        result = subprocess.run(
            [
                ffprobe_bin, "-v", "quiet",
                "-show_entries", "format=duration",
                "-of", "csv=p=0", file_path,
            ],
            capture_output=True, text=True, timeout=_FFPROBE_TIMEOUT,
        )
        return float(result.stdout.strip()) if result.returncode == 0 else 0.0
    except Exception:
        return 0.0


def _extract_frames_sync(
    ffmpeg_bin: str,
    file_path: str,
    out_dir: str,
    num_frames: int,
    duration: float,
) -> list[str]:
    import subprocess
    if duration <= 0:
        timestamps = [0.0, 0.5, 1.0, 2.0, 5.0, 8.0, 12.0, 16.0, 20.0, 25.0][:num_frames]
    else:
        step = duration / num_frames
        timestamps = [step * i for i in range(num_frames)]

    paths: list[str] = []
    for i, ts in enumerate(timestamps):
        out = f"{out_dir}/frame_{i:03d}.jpg"
        cmd = [
            ffmpeg_bin, "-y",
            "-i", file_path,
            "-ss", f"{ts:.2f}",
            "-frames:v", "1",
            "-q:v", "2",
            out,
        ]
        try:
            proc = subprocess.run(
                cmd, capture_output=True, timeout=_FFMPEG_FRAME_TIMEOUT,
            )
            from pathlib import Path as _P
            if _P(out).is_file() and _P(out).stat().st_size > 0:
                paths.append(out)
            elif proc.returncode != 0:
                _LOGGER.debug(
                    "ffmpeg frame %d failed (rc=%d): %s",
                    i, proc.returncode,
                    (proc.stderr or b"")[-500:].decode("utf-8", errors="replace"),
                )
        except Exception as err:
            _LOGGER.debug("ffmpeg frame %d exception: %s", i, err)
    return paths


def _compose_frame_grid(
    frame_bytes_list: list[bytes],
    max_dim: int = 640,
    target_kb: int = 80,
) -> tuple[bytes, int, int] | None:
    from io import BytesIO
    try:
        from PIL import Image
    except ImportError:
        return None

    if not frame_bytes_list:
        return None

    images = []
    for fb in frame_bytes_list:
        try:
            images.append(Image.open(BytesIO(fb)).convert("RGB"))
        except Exception:
            pass
    if not images:
        return None

    n = len(images)
    if n <= 2:
        cols, rows = n, 1
    elif n <= 4:
        cols, rows = 2, 2
    elif n <= 6:
        cols, rows = 3, 2
    elif n <= 8:
        cols, rows = 4, 2
    else:
        cols, rows = 5, 2

    grid_dim = max_dim if n <= 6 else int(max_dim * 1.4)
    thumb_w = grid_dim // cols
    thumb_h = thumb_w * 3 // 4
    grid_w = cols * thumb_w
    grid_h = rows * thumb_h

    grid = Image.new("RGB", (grid_w, grid_h), (30, 30, 30))
    for idx, img in enumerate(images[:cols * rows]):
        r, c = divmod(idx, cols)
        resized = img.resize((thumb_w, thumb_h), Image.LANCZOS)
        grid.paste(resized, (c * thumb_w, r * thumb_h))

    buf = BytesIO()
    quality = 70
    grid.save(buf, format="JPEG", quality=quality, optimize=True)
    data = buf.getvalue()
    if len(data) > target_kb * 1024 and quality > 40:
        buf = BytesIO()
        grid.save(buf, format="JPEG", quality=50, optimize=True)
        data = buf.getvalue()

    return data, grid_w, grid_h


def _extract_at_timestamps(
    ffmpeg_bin: str,
    file_path: str,
    out_dir: str,
    timestamps: list[float],
) -> list[str]:
    import subprocess
    paths: list[str] = []
    for i, ts in enumerate(timestamps):
        out = f"{out_dir}/frame_{i:03d}.jpg"
        cmd = [
            ffmpeg_bin, "-y",
            "-i", file_path,
            "-ss", f"{ts:.2f}",
            "-frames:v", "1",
            "-q:v", "2",
            out,
        ]
        try:
            proc = subprocess.run(cmd, capture_output=True, timeout=_FFMPEG_FRAME_TIMEOUT)
            from pathlib import Path as _P
            if _P(out).is_file() and _P(out).stat().st_size > 0:
                paths.append(out)
            elif proc.returncode != 0:
                _LOGGER.debug(
                    "ffmpeg ts=%.2f failed (rc=%d): %s",
                    ts, proc.returncode,
                    (proc.stderr or b"")[-300:].decode("utf-8", errors="replace"),
                )
        except Exception as err:
            _LOGGER.debug("ffmpeg ts=%.2f exception: %s", ts, err)
    return paths


def _extract_gif_frames_pil_raw(
    file_path: str, max_dim: int, max_frames: int = 6,
) -> list[bytes]:
    from io import BytesIO
    try:
        from PIL import Image
        img = Image.open(file_path)
    except Exception:
        return []

    n_frames = getattr(img, "n_frames", 1)
    if n_frames <= 1:
        step = 1
    else:
        step = max(1, n_frames // max_frames)
    indices = list(range(0, n_frames, step))[:max_frames]

    frames: list[bytes] = []
    for idx in indices:
        try:
            img.seek(idx)
            rgb = img.convert("RGB")
            w, h = rgb.size
            if w > max_dim or h > max_dim:
                ratio = max_dim / max(w, h)
                rgb = rgb.resize((int(w * ratio), int(h * ratio)), Image.LANCZOS)
            buf = BytesIO()
            rgb.save(buf, format="JPEG", quality=70, optimize=True)
            frames.append(buf.getvalue())
        except Exception:
            pass
    return frames


def _ffmpeg_diagnose(ffmpeg_bin: str, file_path: str) -> str:
    import subprocess
    try:
        proc = subprocess.run(
            [ffmpeg_bin, "-y", "-i", file_path, "-frames:v", "1", "-f", "null", "-"],
            capture_output=True, timeout=15,
        )
        stderr = (proc.stderr or b"").decode("utf-8", errors="replace")
        lines = [ln.strip() for ln in stderr.splitlines() if ln.strip()]
        return "\n".join(lines[-20:]) if lines else f"rc={proc.returncode}, no stderr"
    except Exception as err:
        return f"diagnose failed: {err}"


class MediaAnalyzeTool(llm.Tool):
    name = "MediaAnalyze"
    description = (
        "Analyze uploaded media files (images, GIFs, videos) ONLY.\n"
        "Supported: .jpg .jpeg .png .webp .bmp .gif .mp4 .mov .mkv .webm .avi\n"
        "NOT supported: documents (.docx .pdf .txt .csv .xlsx etc). "
        "Never call this tool for non-media files.\n"
        "Use this when the user sends a picture, photo, GIF, or video "
        "via IM or references a local file path.\n"
        "For images: returns a single base64 JPEG.\n"
        "For videos/GIFs: extracts key frames and returns multiple "
        "base64 JPEGs so you can understand the video content.\n"
        "Workflow for videos:\n"
        "  1) First call without timestamps → auto-extracts overview frames.\n"
        "  2) If you need more detail at specific moments, call again with "
        "timestamps=[1.5, 3.0, 7.2] to extract frames at those exact seconds.\n"
        "IMPORTANT: After seeing the media, respond NATURALLY — react to "
        "its mood, humor, meaning, or intent. Do NOT mechanically list "
        "objects or describe frames. Act like a human reacting to the content.\n"
        "Params: file_path (required), max_dim (default 640), "
        "target_kb (default 40), timestamps (optional list of seconds "
        "for precise frame extraction on follow-up calls)."
    )
    parameters = vol.Schema({
        vol.Required("file_path"): str,
        vol.Optional("max_dim", default=640): int,
        vol.Optional("target_kb", default=40): int,
        vol.Optional("timestamps", default=[]): list,
    })

    async def async_call(self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext) -> JsonObjectType:
        import base64
        from pathlib import Path

        file_path = (tool_input.tool_args.get("file_path", "") or "").strip()
        max_dim = max(160, int(tool_input.tool_args.get("max_dim", 640) or 640))
        target_kb = max(10, int(tool_input.tool_args.get("target_kb", 40) or 40))
        timestamps = tool_input.tool_args.get("timestamps") or []

        if not file_path:
            return {"success": False, "error": "file_path is required"}

        p = Path(file_path)
        if not await hass.async_add_executor_job(p.is_file):
            return {"success": False, "error": f"File not found: {file_path}"}

        ext = p.suffix.lstrip(".").lower()

        if ext == _GIF_EXTENSION:
            return await self._analyze_gif(hass, file_path, p, max_dim, target_kb)

        if ext in _VIDEO_EXTENSIONS:
            return await self._analyze_video(hass, file_path, p, ext, max_dim, target_kb, timestamps)

        if ext not in _IMAGE_EXTENSIONS:
            return {
                "success": False,
                "error": (
                    f"Unsupported file type '.{ext}' for MediaAnalyze. "
                    f"This tool only handles images ({', '.join(sorted(_IMAGE_EXTENSIONS))}), "
                    f"GIFs, and videos. For documents, use a different approach."
                ),
            }

        return await self._analyze_image(hass, file_path, p, max_dim, target_kb)

    async def _analyze_image(
        self, hass: HomeAssistant, file_path: str, p, max_dim: int, target_kb: int,
    ) -> JsonObjectType:
        import base64

        try:
            raw_bytes = await hass.async_add_executor_job(p.read_bytes)
        except Exception as err:
            return {"success": False, "error": f"Failed to read file: {err}"}
        if not raw_bytes:
            return {"success": False, "error": "File is empty"}

        try:
            jpeg_bytes, w, h, q = await hass.async_add_executor_job(
                _compress_camera_frame, raw_bytes, max_dim, target_kb
            )
        except Exception as err:
            _LOGGER.warning("MediaAnalyze image compress failed for %s: %s", p.name, err)
            return {"success": False, "error": f"Image processing failed: {err}"}

        return {
            "success": True,
            "media_type": "image",
            "source": file_path,
            "image_base64": base64.b64encode(jpeg_bytes).decode("utf-8"),
            "content_type": "image/jpeg",
            "width": w,
            "height": h,
            "message": f"Image {p.name}: {w}x{h}. React naturally to what you see — do NOT just list objects.",
        }

    async def _analyze_gif(
        self, hass: HomeAssistant, file_path: str, p, max_dim: int, target_kb: int,
    ) -> JsonObjectType:
        import base64

        frames_data = await hass.async_add_executor_job(
            _extract_gif_frames_pil_raw, file_path, max_dim
        )
        if not frames_data:
            return await self._analyze_image(hass, file_path, p, max_dim, target_kb)

        grid_result = await hass.async_add_executor_job(
            _compose_frame_grid, frames_data, max_dim, target_kb * 2
        )
        if not grid_result:
            return await self._analyze_image(hass, file_path, p, max_dim, target_kb)

        grid_bytes, grid_w, grid_h = grid_result
        return {
            "success": True,
            "media_type": "GIF",
            "source": file_path,
            "image_base64": base64.b64encode(grid_bytes).decode("utf-8"),
            "content_type": "image/jpeg",
            "width": grid_w,
            "height": grid_h,
            "frame_count": len(frames_data),
            "message": (
                f"GIF {p.name}: {len(frames_data)} frames as grid."
                " React naturally to the content — humor, emotion, meaning. Don't mechanically describe each frame."
            ),
        }

    async def _analyze_video(
        self, hass: HomeAssistant, file_path: str, p, ext: str,
        max_dim: int, target_kb: int, timestamps: list | None = None,
    ) -> JsonObjectType:
        import base64
        import shutil
        from pathlib import Path

        ffmpeg_bin, ffprobe_bin = await hass.async_add_executor_job(
            lambda: (shutil.which("ffmpeg"), shutil.which("ffprobe"))
        )
        if not ffmpeg_bin:
            return {"success": False, "error": "ffmpeg not found — cannot extract video frames"}

        if not await hass.async_add_executor_job(p.is_file):
            return {"success": False, "error": f"Video file not found: {file_path}"}
        file_size = await hass.async_add_executor_job(lambda: p.stat().st_size)
        if file_size == 0:
            return {"success": False, "error": f"Video file is empty: {file_path}"}

        from ..runtime.utils.data_path import tmp_dir_path
        import uuid
        work_dir = tmp_dir_path(hass) / f"vframes_{uuid.uuid4().hex[:8]}"
        await hass.async_add_executor_job(lambda: work_dir.mkdir(parents=True, exist_ok=True))
        frame_dir = work_dir

        effective_path = file_path
        if file_size > _VIDEO_COMPRESS_THRESHOLD:
            compressed_path = str(work_dir / "compressed.mp4")
            ok = await hass.async_add_executor_job(
                _compress_video_sync, ffmpeg_bin, file_path, compressed_path
            )
            if ok:
                effective_path = compressed_path
                compressed_size = await hass.async_add_executor_job(
                    lambda: Path(compressed_path).stat().st_size
                )
                _LOGGER.debug(
                    "MediaAnalyze compressed video: %d -> %d bytes",
                    file_size, compressed_size,
                )

        duration = 0.0
        if ffprobe_bin:
            duration = await hass.async_add_executor_job(
                _get_video_duration, ffprobe_bin, effective_path
            )

        ai_timestamps = None
        if timestamps:
            ai_timestamps = [max(0.0, float(t)) for t in timestamps[:10]]

        _LOGGER.debug(
            "MediaAnalyze video: path=%s size=%d duration=%.1f timestamps=%s compressed=%s",
            file_path, file_size, duration, ai_timestamps, effective_path != file_path,
        )

        if ai_timestamps:
            frame_paths = await hass.async_add_executor_job(
                _extract_at_timestamps,
                ffmpeg_bin, effective_path, str(frame_dir), ai_timestamps,
            )
            used_timestamps = ai_timestamps
        else:
            num_frames = _calc_frame_count(duration)
            frame_paths = await hass.async_add_executor_job(
                _extract_frames_sync,
                ffmpeg_bin, effective_path, str(frame_dir),
                num_frames, duration,
            )
            if duration <= 0:
                used_timestamps = [0.0, 0.5, 1.0, 2.0, 5.0, 8.0, 12.0, 16.0, 20.0, 25.0][:len(frame_paths)]
            else:
                step = duration / num_frames
                used_timestamps = [step * i for i in range(num_frames)][:len(frame_paths)]

        if not frame_paths:
            diag = await hass.async_add_executor_job(
                _ffmpeg_diagnose, ffmpeg_bin, effective_path
            )
            _LOGGER.warning(
                "MediaAnalyze ffmpeg failed for %s: %s", p.name, diag[:200]
            )
            return {
                "success": False,
                "error": f"Failed to extract frames from {p.name}",
                "diagnostics": diag,
            }

        raw_frames: list[bytes] = []
        ts_labels: list[str] = []
        for idx, fp in enumerate(frame_paths):
            try:
                raw = await hass.async_add_executor_job(Path(fp).read_bytes)
                if raw:
                    raw_frames.append(raw)
                    if idx < len(used_timestamps):
                        ts_labels.append(f"{used_timestamps[idx]:.1f}s")
            except Exception as err:
                _LOGGER.debug("MediaAnalyze frame read skip %s: %s", fp, err)

        if not raw_frames:
            return {"success": False, "error": f"All frames failed to read for {p.name}"}

        grid_result = await hass.async_add_executor_job(
            _compose_frame_grid, raw_frames, max_dim, target_kb * 2
        )
        if not grid_result:
            return {"success": False, "error": f"Failed to compose frame grid for {p.name}"}

        grid_bytes, grid_w, grid_h = grid_result

        import shutil as _shutil
        await hass.async_add_executor_job(lambda: _shutil.rmtree(work_dir, ignore_errors=True))

        mode_hint = "AI-selected timestamps" if ai_timestamps else "auto overview"
        return {
            "success": True,
            "media_type": "video",
            "source": file_path,
            "image_base64": base64.b64encode(grid_bytes).decode("utf-8"),
            "content_type": "image/jpeg",
            "width": grid_w,
            "height": grid_h,
            "frame_count": len(raw_frames),
            "duration_seconds": round(duration, 1) if duration > 0 else None,
            "frame_timestamps": ts_labels,
            "extraction_mode": mode_hint,
            "message": (
                f"Video {p.name}: {len(raw_frames)} frames as grid ({mode_hint})"
                + (f", {duration:.1f}s total" if duration > 0 else "")
                + f". Frames at: {', '.join(ts_labels)}."
                + " React naturally to the video content — don't just list what each frame shows."
                + (" Call again with timestamps=[...] if you need specific moments." if not ai_timestamps else "")
            ),
        }

