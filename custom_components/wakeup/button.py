"""Buttons: stop, snooze, test, new alarm, restore a deleted alarm, delete alarm."""

from __future__ import annotations

from typing import Any

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import ALARM_ID, KIND_TEST
from .controller import PersonController
from .entity import WakeupEntity
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the buttons of every person and clock alarm."""
    for subentry_id, controller in entry.runtime_data.controllers.items():
        entities: list[ButtonEntity] = [
            StopButton(controller, "stop"),
            SnoozeButton(controller, "snooze"),
            TestButton(controller, "test"),
            NewAlarmButton(controller, "new_alarm"),
            RestoreAlarmButton(controller, "restore_alarm"),
        ]
        entities.extend(DeleteAlarmButton(controller, alarm) for alarm in controller.alarms)
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("button")


class StopButton(WakeupEntity, ButtonEntity):
    """Stop the ringing alarm."""

    async def async_press(self) -> None:
        """Stop."""
        self.controller.async_stop()


class SnoozeButton(WakeupEntity, ButtonEntity):
    """Snooze the ringing alarm."""

    async def async_press(self) -> None:
        """Snooze."""
        self.controller.async_snooze()


class TestButton(WakeupEntity, ButtonEntity):
    """Ring now for one minute, even while awake."""

    async def async_press(self) -> None:
        """Ring a test alarm."""
        await self.controller.async_ring("Test", KIND_TEST)


class NewAlarmButton(WakeupEntity, ButtonEntity):
    """Add a clock alarm (07:00, off)."""

    async def async_press(self) -> None:
        """Add it; the entry reloads with its entities."""
        self.controller.hub.async_add_alarm(self.controller.subentry_id)


class RestoreAlarmButton(WakeupEntity, ButtonEntity):
    """Bring back the newest deleted clock alarm, with its entity IDs and values."""

    async def async_press(self) -> None:
        """Restore it; the entry reloads with its entities."""
        self.controller.hub.async_restore_alarm(self.controller.subentry_id)


class DeleteAlarmButton(WakeupEntity, ButtonEntity):
    """Delete one clock alarm."""

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the button."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_delete",
            translation_key="alarm_delete",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    async def async_press(self) -> None:
        """Delete it (Restore brings it back); the entry reloads without its entities."""
        self.controller.hub.async_delete_alarm(self.controller.subentry_id, self._alarm_id)
