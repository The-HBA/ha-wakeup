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
            "city": controller.city,
            "alarm_state": controller.alarm_state,
            "ringing": controller.ringing_attributes(),
            "planned": {
                key: {
                    "fire": item.fire.isoformat(),
                    "name": item.name,
                    "kind": item.kind,
                    "prayer": item.prayer,
                    "estimated": item.estimated,
                }
                for key, item in controller.planned.items()
            },
            "entity_ids": controller.entity_ids,
        }
    return {
        "options": dict(entry.options),
        "prayer_entries": {e.entry_id: e.title for e in hub.prayer_entries()},
        "people": people,
    }
