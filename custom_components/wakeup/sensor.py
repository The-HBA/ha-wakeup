"""Sensors: alarm state, the next alarm and each alarm's next time, snoozes, deleted alarms, ring devices."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    ALARM_ID,
    ALARM_NAME,
    S_DELETED,
    S_SNOOZE_LIMIT,
    S_SNOOZE_MINUTES,
    STATE_IDLE,
    STATE_RINGING,
    STATE_SNOOZED,
)
from .controller import PersonController
from .entity import WakeupEntity
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the sensors of every person."""
    for subentry_id, controller in entry.runtime_data.controllers.items():
        entities: list[SensorEntity] = [
            AlarmStateSensor(controller, "alarm_state"),
            NextAlarmSensor(controller, "next_alarm", None),
            SnoozesLeftSensor(controller, "snoozes_left"),
            SnoozedUntilSensor(controller, "snoozed_until"),
            DeletedAlarmsSensor(controller, "deleted_alarms"),
            RingTargetsSensor(controller, "ring_targets"),
        ]
        entities.extend(AlarmNextSensor(controller, alarm) for alarm in controller.alarms)
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("sensor")


class AlarmStateSensor(WakeupEntity, SensorEntity):
    """idle, ringing or snoozed."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = [STATE_IDLE, STATE_RINGING, STATE_SNOOZED]

    @property
    def native_value(self) -> str:
        """The alarm state."""
        return self.controller.alarm_state


class NextAlarmSensor(WakeupEntity, SensorEntity):
    """When the next alarm (of some sources) rings."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(
        self, controller: PersonController, key: str, sources: tuple[str, ...] | None
    ) -> None:
        """Create the sensor."""
        super().__init__(controller, key)
        self._sources = sources

    @property
    def native_value(self) -> datetime | None:
        """The next fire time."""
        item = self.controller.next_alarm(self._sources)
        return item.fire if item else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Which alarm it is."""
        item = self.controller.next_alarm(self._sources)
        if item is None:
            return {}
        return {
            "alarm": item.name,
            "alarm_id": item.alarm_id,
            "kind": item.kind,
            "trigger": item.trigger,
            "estimated": item.estimated,
        }


class AlarmNextSensor(WakeupEntity, SensorEntity):
    """When one alarm rings next (unknown: off, no time from its trigger, or an event trigger)."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the sensor."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_next",
            translation_key="alarm_next",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    @property
    def native_value(self) -> datetime | None:
        """The planned fire."""
        item = self.controller.planned.get(f"alarm:{self._alarm_id}")
        return item.fire if item else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Estimated (from a stale trigger value), the trigger used now, the alarm's asleep result
        now, and why it is held (RULES.md 16: no counterpart in the person's place)."""
        c = self.controller
        item = c.planned.get(f"alarm:{self._alarm_id}")
        alarm = c.alarm(self._alarm_id)
        trigger = c.alarm_trigger(alarm) if alarm else None
        result = c.alarm_set(self._alarm_id).evaluate(c.hass, c.frozen_items(self._alarm_id))
        return {
            "estimated": bool(item and item.estimated),
            "trigger": c.hub.triggers.name(trigger) if trigger else None,
            "asleep": result.value,
            "held": c.held.get(self._alarm_id),
        }


class SnoozesLeftSensor(WakeupEntity, SensorEntity):
    """Snoozes still allowed for the ringing alarm (the limit when idle)."""

    @property
    def native_value(self) -> int:
        """Snoozes left."""
        ring = self.controller.ring
        if ring is not None:
            return ring.snoozes_left
        if self.controller.setting("snooze_on") is False or int(self.controller.setting(S_SNOOZE_MINUTES) or 0) <= 0:
            return 0
        return int(self.controller.setting(S_SNOOZE_LIMIT) or 0)


class SnoozedUntilSensor(WakeupEntity, SensorEntity):
    """When the snoozed alarm rings again."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def native_value(self) -> datetime | None:
        """The end of the snooze."""
        ring = self.controller.ring
        return ring.snoozed_until if ring else None


class DeletedAlarmsSensor(WakeupEntity, SensorEntity):
    """How many deleted alarms the Restore button can bring back (newest last)."""

    @property
    def native_value(self) -> int:
        """The count."""
        return len(self.controller.setting(S_DELETED) or [])

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Their names, newest last."""
        return {
            "alarms": [d.get("alarm", {}).get(ALARM_NAME) for d in self.controller.setting(S_DELETED) or []]
        }


class RingTargetsSensor(WakeupEntity, SensorEntity):
    """How many ring devices rang in the current ring; per device its way and last result (#33)."""

    _attr_icon = "mdi:bell-ring-outline"

    @property
    def native_value(self) -> int:
        """Devices that rang at least once in the current ring (0 when idle)."""
        ring = self.controller.ring
        return ring.targets_ok if ring else 0

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Per ring device of the current or last ring: way and result ("ok" or the error)."""
        devices: dict[str, dict[str, Any]] = {}
        for r in self.controller.ring_results.values():
            # One row per phone: two phones with the same name get "iPhone", "iPhone (2)".
            label, n = r["label"], 1
            while label in devices:
                n += 1
                label = f"{r['label']} ({n})"
            devices[label] = {"way": r["way"], "result": r["result"]}
        return {"devices": devices}
