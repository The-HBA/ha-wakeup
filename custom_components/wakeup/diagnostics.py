"""Diagnostics for Wake-up."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from .hub import WakeupConfigEntry


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: WakeupConfigEntry
) -> dict[str, Any]:
    """Options, people, stored values and the plan."""
    hub = entry.runtime_data
    people = {}
    for subentry_id, controller in hub.controllers.items():
        people[subentry_id] = {
            "subentry": dict(controller.subentry.data),
            "settings": controller.settings,
            "asleep": controller.asleep,
            "asleep_assumed": controller.asleep_assumed,
            "place": controller.setting("place"),
            "errors": controller.errors,
            "alarm_state": controller.alarm_state,
            "ringing": controller.ringing_attributes(),
            "planned": {
                key: {
                    "fire": item.fire.isoformat(),
                    "name": item.name,
                    "kind": item.kind,
                    "trigger": item.trigger,
                    "estimated": item.estimated,
                }
                for key, item in controller.planned.items()
            },
            "actions_last": controller.action_runner.last,
            "entity_ids": controller.entity_ids,
        }
    return {
        "options": dict(entry.options),
        "triggers": hub.triggers.triggers,
        "trigger_errors": hub.triggers.errors,
        "people": people,
    }
