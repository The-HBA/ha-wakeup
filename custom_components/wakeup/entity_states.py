"""The values a state condition can offer for one entity (``wakeup/entity/states``, #53).

ARCHITECTURE.md "Real states for the state condition": the current state, the entity's own
lists (an enum's or a select's ``options``, a climate's ``hvac_modes``, a water heater's
``operation_list``), Home Assistant's fixed states of its domain, then the distinct states the
recorder holds for the last 10 days. Never ``unknown`` or ``unavailable``; at most 50. The view
labels each raw value with the frontend's ``hass.formatEntityState``.
"""

from __future__ import annotations

from datetime import timedelta
import logging
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant, State
from homeassistant.util import dt as dt_util

_LOGGER = logging.getLogger(__name__)

MAX_STATES = 50
HISTORY_DAYS = 10
NO_VALUE = (STATE_UNKNOWN, STATE_UNAVAILABLE, "")

ON_OFF = ("on", "off")
# Home Assistant's fixed states per domain (the domains' own constants, written out so that no
# integration has to be loaded to read them).
FIXED: dict[str, tuple[str, ...]] = {
    **{
        domain: ON_OFF
        for domain in (
            "binary_sensor", "switch", "light", "fan", "input_boolean", "automation", "siren",
            "remote", "humidifier", "script", "group",
        )
    },
    "cover": ("open", "closed", "opening", "closing"),
    "lock": ("locked", "unlocked", "locking", "unlocking", "jammed", "open", "opening"),
    "media_player": ("off", "on", "idle", "playing", "paused", "standby", "buffering"),
    "person": ("home", "not_home"),
    "device_tracker": ("home", "not_home"),
    "sun": ("above_horizon", "below_horizon"),
    "alarm_control_panel": (
        "disarmed", "armed_home", "armed_away", "armed_night", "armed_vacation", "armed_custom_bypass",
        "pending", "arming", "disarming", "triggered",
    ),
    "vacuum": ("cleaning", "docked", "idle", "paused", "returning", "error"),
    "timer": ("idle", "active", "paused"),
    "weather": (
        "clear-night", "cloudy", "exceptional", "fog", "hail", "lightning", "lightning-rainy", "partlycloudy",
        "pouring", "rainy", "snowy", "snowy-rainy", "sunny", "windy", "windy-variant",
    ),
}
# Attributes that list an entity's own possible states.
LIST_ATTRIBUTES: dict[str, str] = {"climate": "hvac_modes", "water_heater": "operation_list"}


def _add(found: list[str], values: Any) -> None:
    for value in values or []:
        text = str(value)
        if text not in NO_VALUE and text not in found:
            found.append(text)


def fixed_states(hass: HomeAssistant, state: State) -> list[str]:
    """The current state, the entity's own lists and its domain's fixed states (no history)."""
    found: list[str] = []
    _add(found, [state.state])
    options = state.attributes.get("options")
    if isinstance(options, list):
        _add(found, options)
    if (attribute := LIST_ATTRIBUTES.get(state.domain)) and isinstance(state.attributes.get(attribute), list):
        _add(found, state.attributes[attribute])
    _add(found, FIXED.get(state.domain, ()))
    if state.domain in ("person", "device_tracker"):
        # A person or tracker in a zone has the zone's name as its state.
        _add(found, sorted(z.name for z in hass.states.async_all("zone") if z.entity_id != "zone.home" and z.name))
    return found


def _recorded(hass: HomeAssistant, entity_id: str) -> list[str]:
    """The distinct states of the last days, newest first (runs in the recorder's executor)."""
    from homeassistant.components.recorder import history  # only with the recorder

    start = dt_util.utcnow() - timedelta(days=HISTORY_DAYS)
    rows = history.get_significant_states(
        hass,
        start,
        None,
        [entity_id],
        significant_changes_only=False,
        minimal_response=True,
        no_attributes=True,
    ).get(entity_id, [])
    values = [row.state if isinstance(row, State) else str(row.get("state", "")) for row in rows]
    return list(reversed(values))


async def async_states(hass: HomeAssistant, entity_id: str) -> tuple[list[str], bool]:
    """``(values, recorded)`` for an entity in the state machine; ``recorded`` when history was read."""
    state = hass.states.get(entity_id)
    found = fixed_states(hass, state) if state is not None else []
    recorded = False
    if "recorder" in hass.config.components:
        from homeassistant.components.recorder import get_instance

        try:
            _add(found, await get_instance(hass).async_add_executor_job(_recorded, hass, entity_id))
            recorded = True
        except Exception:  # the history is a help, never a reason to fail the form
            _LOGGER.warning("Wake-up could not read the history of %s", entity_id, exc_info=True)
    return found[:MAX_STATES], recorded
