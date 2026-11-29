"""Selects: city, ring duration, per-device sound, per-alarm repeat and sound."""

from __future__ import annotations

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    A_REPEAT,
    A_SOUND,
    ALARM_ID,
    DEV_ENTITY,
    DURATION_OPTIONS,
    REPEAT_OPTIONS,
    S_CITY,
    S_RING_DURATION,
    S_RING_SOUND,
    SOUND_RANDOM,
)
from .controller import PersonController, item_slug
from .entity import WakeupEntity, friendly
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the selects of every person and clock alarm."""
    for subentry_id, c in entry.runtime_data.controllers.items():
        entities: list[SelectEntity] = [CitySelect(c, "city"), DurationSelect(c, "ring_duration")]
        entities.extend(DeviceSoundSelect(c, d[DEV_ENTITY]) for d in c.ring_devices)
        for alarm in c.alarms:
            entities.append(AlarmRepeatSelect(c, alarm))
            entities.append(AlarmSoundSelect(c, alarm))
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("select")


def _city_options(controller: PersonController) -> dict[str, str]:
    """Option label -> Islamic Prayer Times entry ID, labels made unique."""
    options: dict[str, str] = {}
    for entry in controller.hub.prayer_entries():
        label = entry.title or entry.entry_id
        number = 2
        while label in options:
            label = f"{entry.title} ({number})"
            number += 1
        options[label] = entry.entry_id
    return options


class CitySelect(WakeupEntity, SelectEntity):
    """The city whose prayer times this person follows."""

    @property
    def options(self) -> list[str]:
        """One option per Islamic Prayer Times entry."""
        return list(_city_options(self.controller))

    @property
    def current_option(self) -> str | None:
        """The chosen city."""
        city = self.controller.city
        for label, entry_id in _city_options(self.controller).items():
            if entry_id == city:
                return label
        return None

    async def async_select_option(self, option: str) -> None:
        """Choose a city."""
        self.controller.async_set(S_CITY, _city_options(self.controller)[option])


class DurationSelect(WakeupEntity, SelectEntity):
    """How long an alarm rings without an answer."""

    _attr_options = DURATION_OPTIONS

    @property
    def current_option(self) -> str:
        """The duration."""
        value = str(self.controller.setting(S_RING_DURATION))
        return value if value in DURATION_OPTIONS else "30"

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set(S_RING_DURATION, option)


class _SoundSelect(WakeupEntity, SelectEntity):
    """Random from the pool, or one sound of the home's list."""

    @property
    def options(self) -> list[str]:
        """Random and every sound."""
        return [SOUND_RANDOM, *self.controller.hub.sounds]

    def _stored(self) -> str:
        raise NotImplementedError

    @property
    def current_option(self) -> str:
        """The chosen sound (random when the stored one left the list)."""
        value = self._stored()
        return value if value in self.options else SOUND_RANDOM


class DeviceSoundSelect(_SoundSelect):
    """The sound of one ring device."""

    def __init__(self, controller: PersonController, entity_id: str) -> None:
        """Create the select."""
        self._device = entity_id
        super().__init__(
            controller,
            f"ring_{item_slug(entity_id)}_sound",
            translation_key="ring_device_sound",
            placeholders={"device": friendly(controller, entity_id)},
        )

    def _stored(self) -> str:
        return self.controller.map_value(S_RING_SOUND, self._device, SOUND_RANDOM)

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set_map(S_RING_SOUND, self._device, option)


class AlarmSoundSelect(_SoundSelect):
    """The sound of one clock alarm (overrides the devices' sounds)."""

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the select."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_sound",
            translation_key="alarm_sound",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    def _stored(self) -> str:
        return self.controller.alarm_setting(self._alarm_id, A_SOUND)

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set_alarm(self._alarm_id, A_SOUND, option)


class AlarmRepeatSelect(WakeupEntity, SelectEntity):
    """Which days a clock alarm rings."""

    _attr_options = REPEAT_OPTIONS

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the select."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_repeat",
            translation_key="alarm_repeat",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    @property
    def current_option(self) -> str:
        """The repeat."""
        value = self.controller.alarm_setting(self._alarm_id, A_REPEAT)
        return value if value in REPEAT_OPTIONS else "every_day"

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set_alarm(self._alarm_id, A_REPEAT, option)
