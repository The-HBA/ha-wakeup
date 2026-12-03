"""Numbers: snooze minutes and limit, volume per ring device, the offset of each alarm on a trigger,
the minutes of each countdown."""

from __future__ import annotations

from typing import Any

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import PERCENTAGE, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import model
from .const import A_MINUTES, A_OFFSET, ALARM_ID, DOMAIN, S_SNOOZE_LIMIT, S_SNOOZE_MINUTES
from .controller import PersonController, device_ref, item_slug
from .entity import WakeupEntity, friendly
from .hub import WakeupConfigEntry

# key, store key, max, unit, mode
NUMBERS: list[tuple[str, str, int, str | None, NumberMode]] = [
    ("snooze_minutes", S_SNOOZE_MINUTES, 30, UnitOfTime.MINUTES, NumberMode.SLIDER),
    ("snooze_limit", S_SNOOZE_LIMIT, 10, None, NumberMode.SLIDER),
]


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the numbers of every person."""
    for subentry_id, controller in entry.runtime_data.controllers.items():
        entities: list[NumberEntity] = [SettingNumber(controller, *row) for row in NUMBERS]
        entities.extend(VolumeNumber(controller, device_ref(d)) for d in controller.ring_devices)
        entities.extend(
            AlarmOffsetNumber(controller, a) for a in controller.alarms if (a.get("when") or {}).get("kind") == model.WHEN_TRIGGER
        )
        entities.extend(
            AlarmMinutesNumber(controller, a) for a in controller.alarms if (a.get("when") or {}).get("kind") == model.WHEN_COUNTDOWN
        )
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("number")


class SettingNumber(WakeupEntity, NumberEntity):
    """A whole-number setting stored by the integration."""

    _attr_native_min_value = 0
    _attr_native_step = 1

    def __init__(
        self,
        controller: PersonController,
        key: str,
        store_key: str,
        maximum: int,
        unit: str | None,
        mode: NumberMode,
    ) -> None:
        """Create the number."""
        super().__init__(controller, key)
        self._store_key = store_key
        self._attr_native_max_value = maximum
        self._attr_native_unit_of_measurement = unit
        self._attr_mode = mode

    @property
    def native_value(self) -> float:
        """The value."""
        return float(self.controller.setting(self._store_key) or 0)

    async def async_set_native_value(self, value: float) -> None:
        """Store it and replan."""
        self.controller.async_set(self._store_key, int(value))


class VolumeNumber(WakeupEntity, NumberEntity):
    """A ring device's volume, sent to the ringing script (unknown: the device's own volume)."""

    _attr_native_min_value = 0
    _attr_native_max_value = 100
    _attr_native_step = 5
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_mode = NumberMode.SLIDER

    def __init__(self, controller: PersonController, device: str) -> None:
        """Create the number."""
        super().__init__(
            controller,
            f"ring_{item_slug(device)}_volume",
            translation_key="ring_device_volume",
            placeholders={"device": friendly(controller, device)},
        )
        self._device = device

    @property
    def native_value(self) -> float | None:
        """The volume in percent."""
        volume = self.controller.device_volume(self._device)
        return None if volume is None else round(volume * 100, 1)

    async def async_set_native_value(self, value: float) -> None:
        """Store it as a fraction."""
        self.controller.async_set_map("volume", self._device, round(value / 100, 2))


class AlarmOffsetNumber(WakeupEntity, NumberEntity):
    """Minutes before (negative) or after an alarm's trigger."""

    _attr_native_min_value = -model.OFFSET_LIMIT
    _attr_native_max_value = model.OFFSET_LIMIT
    _attr_native_step = 1
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_mode = NumberMode.BOX

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the number."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_offset",
            translation_key="alarm_offset",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    @property
    def native_value(self) -> float | None:
        """The offset in minutes."""
        alarm = self.controller.alarm(self._alarm_id)
        return float(self.controller.alarm_when(alarm)["offset"]) if alarm else None

    async def async_set_native_value(self, value: float) -> None:
        """Store it and replan; an alarm on an event trigger cannot ring before it fires."""
        c = self.controller
        alarm = c.alarm(self._alarm_id)
        trigger = c.hub.triggers.get(c.alarm_when(alarm).get("trigger")) if alarm else None
        if value < 0 and trigger is not None and trigger["kind"] == model.KIND_EVENT:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="event_offset_negative")
        c.async_set_alarm(self._alarm_id, A_OFFSET, int(value))


class AlarmMinutesNumber(WakeupEntity, NumberEntity):
    """A countdown's minutes: switching it on rings after them (a change is for the next start)."""

    _attr_native_min_value = model.COUNTDOWN_MINUTES[0]
    _attr_native_max_value = model.COUNTDOWN_MINUTES[1]
    _attr_native_step = 1
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_mode = NumberMode.BOX

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the number."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_minutes",
            translation_key="alarm_minutes",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    @property
    def native_value(self) -> float | None:
        """The minutes."""
        alarm = self.controller.alarm(self._alarm_id)
        return float(self.controller.alarm_when(alarm)["minutes"]) if alarm else None

    async def async_set_native_value(self, value: float) -> None:
        """Store them; a running countdown keeps its end."""
        self.controller.async_set_alarm(self._alarm_id, A_MINUTES, int(value))
