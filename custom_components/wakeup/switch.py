"""Switches: prayers, asleep sensors, ring devices, wake groups, sounds, clock alarms."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    A_ENABLED,
    ALARM_ID,
    DEV_ENTITY,
    GRP_ID,
    GRP_NAME,
    S_CLOCK_ON,
    S_PRAYER_DHUHR,
    S_PRAYER_FAJR,
    S_PRAYER_JUMMAH,
    S_PRAYER_ON,
    S_RING_ON,
    S_RING_UNKNOWN,
    S_SOUND_ON,
    S_USE_SENSOR,
    S_WAKE_ON,
)
from .controller import PersonController, item_slug
from .entity import WakeupEntity, friendly
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the switches of every person and clock alarm."""
    hub = entry.runtime_data
    for subentry_id, c in hub.controllers.items():
        entities: list[SwitchEntity] = [
            SettingSwitch(c, "fajr", S_PRAYER_FAJR),
            SettingSwitch(c, "dhuhr", S_PRAYER_DHUHR),
            SettingSwitch(c, "jummah", S_PRAYER_JUMMAH),
            SettingSwitch(c, "ring_when_unknown", S_RING_UNKNOWN),
            SettingSwitch(c, "clock_alarms", S_CLOCK_ON),
            SettingSwitch(c, "prayer_alarms", S_PRAYER_ON),
        ]
        entities.extend(
            MapSwitch(c, f"use_{item_slug(s)}", S_USE_SENSOR, s, "use_sensor", {"sensor": friendly(c, s)})
            for s in c.asleep_sensors
        )
        entities.extend(
            MapSwitch(
                c,
                f"ring_{item_slug(d[DEV_ENTITY])}",
                S_RING_ON,
                d[DEV_ENTITY],
                "ring_device",
                {"device": friendly(c, d[DEV_ENTITY])},
            )
            for d in c.ring_devices
        )
        entities.extend(
            MapSwitch(c, f"wake_{g[GRP_ID]}", S_WAKE_ON, g[GRP_ID], "wake_group", {"group": g.get(GRP_NAME) or g[GRP_ID]})
            for g in c.wake_groups
        )
        entities.extend(
            MapSwitch(c, f"sound_{item_slug(s)}", S_SOUND_ON, s, "sound", {"sound": s})
            for s in hub.sounds
        )
        entities.extend(AlarmSwitch(c, alarm) for alarm in c.alarms)
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("switch")


class SettingSwitch(WakeupEntity, SwitchEntity):
    """An on/off setting stored by the integration."""

    def __init__(self, controller: PersonController, key: str, store_key: str) -> None:
        """Create the switch."""
        super().__init__(controller, key)
        self._store_key = store_key

    @property
    def is_on(self) -> bool:
        """On."""
        return bool(self.controller.setting(self._store_key))

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn on."""
        self.controller.async_set(self._store_key, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn off."""
        self.controller.async_set(self._store_key, False)


class MapSwitch(WakeupEntity, SwitchEntity):
    """One item of a map setting (a sensor, device, group or sound), on by default."""

    def __init__(
        self,
        controller: PersonController,
        key: str,
        store_key: str,
        item: str,
        translation_key: str,
        placeholders: dict[str, str],
    ) -> None:
        """Create the switch."""
        super().__init__(controller, key, translation_key=translation_key, placeholders=placeholders)
        self._store_key = store_key
        self._item = item

    @property
    def is_on(self) -> bool:
        """On."""
        return bool(self.controller.map_value(self._store_key, self._item, True))

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn on."""
        self.controller.async_set_map(self._store_key, self._item, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn off."""
        self.controller.async_set_map(self._store_key, self._item, False)


class AlarmSwitch(WakeupEntity, SwitchEntity):
    """A clock alarm on or off; named after the alarm (renamable in the UI)."""

    _attr_icon = "mdi:alarm"

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the switch."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(controller, f"alarm_{self._alarm_id}", name=alarm.get("name") or "Alarm")

    @property
    def is_on(self) -> bool:
        """Enabled."""
        return bool(self.controller.alarm_setting(self._alarm_id, A_ENABLED))

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Enable."""
        self.controller.async_set_alarm(self._alarm_id, A_ENABLED, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Disable."""
        self.controller.async_set_alarm(self._alarm_id, A_ENABLED, False)
