"""Binary sensors: asleep and ringing."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import S_USE_SENSOR
from .entity import WakeupEntity
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the binary sensors of every person."""
    for subentry_id, controller in entry.runtime_data.controllers.items():
        async_add_entities(
            [AsleepSensor(controller, "asleep"), RingingSensor(controller, "ringing")],
            config_subentry_id=subentry_id,
        )
    entry.runtime_data.platforms_done.add("binary_sensor")


class AsleepSensor(WakeupEntity, BinarySensorEntity):
    """On while the person counts as asleep."""

    @property
    def is_on(self) -> bool:
        """Asleep."""
        return self.controller.asleep

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Whether it is assumed, and the sensors used."""
        c = self.controller
        return {
            "assumed": c.asleep_assumed,
            "mode": c.asleep_mode,
            "sensors": [s for s in c.asleep_sensors if c.map_value(S_USE_SENSOR, s, True)],
        }


class RingingSensor(WakeupEntity, BinarySensorEntity):
    """On while an alarm rings or is snoozed; attribute ring_id names it."""

    @property
    def is_on(self) -> bool:
        """Ringing or snoozed."""
        return self.controller.ring is not None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """The ring ID and the snooze state."""
        return self.controller.ringing_attributes()
