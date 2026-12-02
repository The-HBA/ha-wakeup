"""Time entities: the time of each clock alarm."""

from __future__ import annotations

from datetime import time
from typing import Any

from homeassistant.components.time import TimeEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import engine
from .const import A_TIME, ALARM_ID
from .controller import PersonController
from .entity import WakeupEntity
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the time entity of every clock alarm."""
    for subentry_id, controller in entry.runtime_data.controllers.items():
        async_add_entities(
            [AlarmTime(controller, alarm) for alarm in controller.alarms if (alarm.get("when") or {}).get("kind") == "clock"],
            config_subentry_id=subentry_id,
        )
    entry.runtime_data.platforms_done.add("time")


class AlarmTime(WakeupEntity, TimeEntity):
    """When a clock alarm rings."""

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the entity."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_time",
            translation_key="alarm_time",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    @property
    def native_value(self) -> time | None:
        """The alarm time."""
        alarm = self.controller.alarm(self._alarm_id)
        return engine.parse_time(self.controller.alarm_when(alarm)["time"]) if alarm else None

    async def async_set_value(self, value: time) -> None:
        """Store it and replan."""
        self.controller.async_set_alarm(
            self._alarm_id, A_TIME, value.replace(microsecond=0, tzinfo=None).isoformat()
        )
