

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from ..core.events import EVENT_AI_RESPONSE
from ..core.state import get_conversation_status

LOGGER = logging.getLogger(__name__)


def setup_ai_coordinator(hass: HomeAssistant, entry: ConfigEntry) -> None:

    if get_conversation_status(hass).get("coordinator_installed"):
        return

    async def handle_ai_response(event):
        LOGGER.debug(
            "AI coordinator received a response event; forced internal termination checks stay disabled: %s",
            event.data.get("conversation_id"),
        )

    # Keep the unsubscribe callback so uninstall can actually remove the
    # listener. Without it the listener survived on hass.bus forever and fired
    # on every EVENT_AI_RESPONSE after the integration was gone.
    unsub = hass.bus.async_listen(EVENT_AI_RESPONSE, handle_ai_response)
    status = get_conversation_status(hass)
    status["coordinator_installed"] = True
    status["coordinator_unsub"] = unsub
    LOGGER.debug("AI coordinator installed: internal forced-termination logic is disabled")


def uninstall_ai_coordinator(hass: HomeAssistant) -> None:

    status = get_conversation_status(hass)
    unsub = status.pop("coordinator_unsub", None)
    if unsub is not None:
        try:
            unsub()
        except Exception:  # noqa: BLE001 — unload must continue
            LOGGER.warning("AI coordinator listener removal failed", exc_info=True)
    status["coordinator_installed"] = False
    LOGGER.debug("AI coordinator uninstalled")
