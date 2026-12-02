"""Switches: ring when unknown, snooze on, the alarms master, ring devices, sounds, actions, alarms."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    A_ENABLED,
    ALARM_ID,
    S_ACTION_ON,
    S_ALARMS_ON,
    S_RING_ON,
    S_RING_UNKNOWN,
    S_SNOOZE_ON,
    S_SOUND_ON,
)
from .controller import PersonController, device_ref, item_slug
from .entity import WakeupEntity, friendly
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the switches of every person and alarm."""
    hub = entry.runtime_data
    for subentry_id, c in hub.controllers.items():
        entities: list[SwitchEntity] = [
            SettingSwitch(c, "ring_when_unknown", S_RING_UNKNOWN),
            SettingSwitch(c, "snooze_on", S_SNOOZE_ON, default=True),
            SettingSwitch(c, "alarms", S_ALARMS_ON, default=True),
        ]
        entities.extend(
            MapSwitch(
                c,
                f"ring_{item_slug(device_ref(d))}",
                S_RING_ON,
                device_ref(d),
                "ring_device",
                {"device": friendly(c, device_ref(d))},
            )
            for d in c.ring_devices
        )
        entities.extend(
            MapSwitch(c, f"sound_{item_slug(s)}", S_SOUND_ON, s, "sound", {"sound": s})
            for s in hub.sounds
        )
        entities.extend(
            MapSwitch(c, f"action_{a['id']}", S_ACTION_ON, a["id"], "action", {"action": a.get("name") or a["id"]})
            for a in c.actions
        )
        entities.extend(AlarmSwitch(c, alarm) for alarm in c.alarms)
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("switch")


class SettingSwitch(WakeupEntity, SwitchEntity):
    """An on/off setting stored by the integration."""

    def __init__(self, controller: PersonController, key: str, store_key: str, *, default: bool = False) -> None:
        """Create the switch; ``default`` is its state while the store has no value."""
        super().__init__(controller, key)
        self._store_key = store_key
        self._default = default

    @property
    def is_on(self) -> bool:
        """On."""
        value = self.controller.setting(self._store_key)
        return self._default if value is None else bool(value)

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn on."""
        self.controller.async_set(self._store_key, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn off."""
        self.controller.async_set(self._store_key, False)


class MapSwitch(WakeupEntity, SwitchEntity):
    """One item of a map setting (a device, a sound or an action), on by default."""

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
    """An alarm on or off; named after the alarm (renamable in the UI)."""

    _attr_icon = "mdi:alarm"

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the switch."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(controller, f"alarm_{self._alarm_id}", name=controller.alarm_name(alarm))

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
