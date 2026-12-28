DOMAIN = "claw_assistant"
VERSION = "9.7.0"

# 鈹€鈹€ Entry types (single-domain dual-entry) 鈹€鈹€
CONF_ENTRY_TYPE = "entry_type"
ENTRY_TYPE_CORE = "core"
ENTRY_TYPE_DASHBOARD = "dashboard"

# 鈹€鈹€ Dashboard constants 鈹€鈹€
DASHBOARD_DOMAIN = DOMAIN
DASHBOARD_VFAB_URL = f"/api/{DOMAIN}/voice_fab.js"
DASHBOARD_API_URL = f"/api/{DOMAIN}/dashboard"
# The sidebar iframe loads this URL with a plain browser GET that carries no
# Bearer token or authSig, so it must not point at the authenticated API view
# (that produced "401: Unauthorized" in the panel). It points at a dedicated
# read-only view that serves the static HTML only. All state-changing POST
# operations still go to DASHBOARD_API_URL, which stays authenticated.
DASHBOARD_PANEL_URL = f"/api/{DOMAIN}/panel"
DASHBOARD_PANEL_ICON = "mdi:robot-happy"
DASHBOARD_PANEL_TITLE = "HA-Claw"

IM_CHANNEL_NAMES: dict[str, str] = {
    "wechat:": "WeChat",
    "feishu:": "Feishu",
    "dingtalk:": "DingTalk",
    "qq:": "QQ",
    "wecom:": "WeCom",
    "xiaoyi:": "XiaoYi",
}

CONF_PRIMARY_AGENT = "primary_agent"
CONF_FALLBACK_AGENT = "fallback_agent"
CONF_SECONDARY_FALLBACK_AGENT = "secondary_fallback_agent"
CONF_CONVERSATION_MODE = "conversation_mode"
CONF_ERROR_RESPONSES = "error_responses"
CONF_ENABLE_AI_SUMMARY = "enable_ai_summary"
CONF_ENABLE_WEB_SEARCH = "enable_web_search"
CONF_ENABLE_STREAMING_EFFECT = "enable_streaming_effect"
CONF_CONTINUOUS_CONVERSATION = "continuous_conversation"
CONF_ENABLE_SOUND_NOTIFICATIONS = "enable_sound_notifications"
CONF_ENABLE_CONTEXT_STATUS_BAR = "enable_context_status_bar"
CONF_ENABLE_FILE_UPLOAD = "enable_file_upload"
CONF_ENABLE_RICH_MARKDOWN = "enable_rich_markdown"
CONF_ENABLE_ACTIVITY_TRACKING = "enable_activity_tracking"
CONF_ENABLE_SIDEBAR_DOCK = "enable_sidebar_dock"
CONF_ENABLE_TOOL_DETAILS = "enable_tool_details"
CONF_ENABLE_TOOL_PROGRESS = "enable_tool_progress"
CONF_MAX_TOOL_REPEAT = "max_tool_repeat"
CONF_IDENTICAL_CALL_WARN = "identical_call_warn"
CONF_IDENTICAL_CALL_STOP = "identical_call_stop"
CONF_PIPELINE_TIMEOUT = "pipeline_timeout"

# SECURITY: host-level command execution is off unless explicitly enabled.
# `shell` and `ssh` give the LLM unrestricted command execution on the host
# that runs Home Assistant (and, for ssh, on any reachable host with whatever
# credentials are in the prompt). A single injected prompt line would
# otherwise become remote code execution, so the default must be "off".
CONF_ALLOW_HOST_COMMANDS = "allow_host_commands"
DEFAULT_ALLOW_HOST_COMMANDS = False

# SECURITY: installing a plugin runs `git clone` and then executes the cloned
# Python inside the Home Assistant process (`exec_module`), so it is remote
# code execution with no sandbox. Off unless the user explicitly opts in.
CONF_ALLOW_PLUGIN_INSTALL = "allow_plugin_install"
DEFAULT_ALLOW_PLUGIN_INSTALL = False

# SECURITY: applying a self-edit proposal mutates the integration's own
# skill/guide/memory files. The approval is a free-form string the model fills
# in, so the LLM must not be able to approve its own edits. Off by default; the
# proposal should be applied by a human through the UI instead.
CONF_ALLOW_LLM_APPLY_PROPOSAL = "allow_llm_apply_proposal"
DEFAULT_ALLOW_LLM_APPLY_PROPOSAL = False

CONVERSATION_MODE_NO_NAME = "no_name"
CONVERSATION_MODE_ADD_NAME = "add_name"
CONVERSATION_MODE_DETAILED = "detailed"

DEFAULT_CONVERSATION_MODE = CONVERSATION_MODE_ADD_NAME
DEFAULT_PRIMARY_AGENT = ""
DEFAULT_FALLBACK_AGENT = ""
DEFAULT_SECONDARY_FALLBACK_AGENT = None
DEFAULT_MAX_TOOL_REPEAT = 15
DEFAULT_IDENTICAL_CALL_WARN = 10
DEFAULT_IDENTICAL_CALL_STOP = 20
DEFAULT_PIPELINE_TIMEOUT = 900
