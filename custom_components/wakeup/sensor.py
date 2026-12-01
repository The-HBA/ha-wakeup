"""Sensors: alarm state, next alarms, snoozes."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    ALARM_NAME,
    S_DELETED,
    S_SNOOZE_LIMIT,
    S_SNOOZE_MINUTES,
    SOURCE_PRAYER_DHUHR,
    SOURCE_PRAYER_FAJR,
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
        async_add_entities(
            [
                AlarmStateSensor(controller, "alarm_state"),
                NextAlarmSensor(controller, "next_alarm", None),
                NextAlarmSensor(controller, "next_fajr_alarm", (SOURCE_PRAYER_FAJR,)),
                NextAlarmSensor(controller, "next_dhuhr_alarm", (SOURCE_PRAYER_DHUHR,)),
                SnoozesLeftSensor(controller, "snoozes_left"),
                SnoozedUntilSensor(controller, "snoozed_until"),
                DeletedAlarmsSensor(controller, "deleted_alarms"),
                RingTargetsSensor(controller, "ring_targets"),
            ],
            config_subentry_id=subentry_id,
        )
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
            "kind": item.kind,
            "prayer": item.prayer,
            "estimated": item.estimated,
        }


class SnoozesLeftSensor(WakeupEntity, SensorEntity):
    """Snoozes still allowed for the ringing alarm (the limit when idle)."""

    @property
    def native_value(self) -> int:
        """Snoozes left."""
        ring = self.controller.ring
        if ring is not None:
            return ring.snoozes_left
        if int(self.controller.setting(S_SNOOZE_MINUTES) or 0) <= 0:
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
    """How many deleted clock alarms the Restore button can bring back (newest last)."""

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
        return {
            "devices": {
                r["label"]: {"way": r["way"], "result": r["result"]}
                for r in self.controller.ring_results.values()
            }
        }
