"""Numbers: prayer offsets, lights lead, snooze minutes and limit."""

from __future__ import annotations

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    S_LIGHTS_LEAD,
    S_OFFSET_DHUHR,
    S_OFFSET_FAJR,
    S_OFFSET_JUMMAH,
    S_SNOOZE_LIMIT,
    S_SNOOZE_MINUTES,
)
from .controller import PersonController
from .entity import WakeupEntity
from .hub import WakeupConfigEntry

# key, store key, max, unit, mode
NUMBERS: list[tuple[str, str, int, str | None, NumberMode]] = [
    ("before_fajr", S_OFFSET_FAJR, 240, UnitOfTime.MINUTES, NumberMode.BOX),
    ("before_dhuhr", S_OFFSET_DHUHR, 240, UnitOfTime.MINUTES, NumberMode.BOX),
    ("before_jummah", S_OFFSET_JUMMAH, 240, UnitOfTime.MINUTES, NumberMode.BOX),
    ("lights_lead", S_LIGHTS_LEAD, 120, UnitOfTime.MINUTES, NumberMode.BOX),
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
        async_add_entities(
            [SettingNumber(controller, *row) for row in NUMBERS],
            config_subentry_id=subentry_id,
        )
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
