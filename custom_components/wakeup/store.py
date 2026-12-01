"""Storage for the values set from the dashboard."""

from __future__ import annotations

import copy
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import ALARM_DEFAULTS, DOMAIN, PERSON_DEFAULTS, S_ALARMS, S_DELETED

STORAGE_VERSION = 1
# Person values kept per entity ID (a rename moves them).
ENTITY_KEYED = ("use_sensor", "ring_on", "ring_sound", "volume")
SAVE_DELAY = 1


class SettingsStore:
    """One file per hub entry: ``{"people": {subentry_id: {...}}}``."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Create the store."""
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.{entry_id}"
        )
        self.data: dict[str, Any] = {"people": {}}

    async def async_load(self) -> None:
        """Load the file, if any."""
        loaded = await self._store.async_load()
        if isinstance(loaded, dict) and isinstance(loaded.get("people"), dict):
            self.data = loaded
        else:
            self.data = {"people": {}}

    def person(self, subentry_id: str) -> dict[str, Any]:
        """Return the person's settings, filled with defaults."""
        people = self.data.setdefault("people", {})
        values = people.setdefault(subentry_id, {})
        for key, default in PERSON_DEFAULTS.items():
            values.setdefault(key, copy.deepcopy(default))
        for key in ("use_sensor", "ring_on", "ring_sound", "wake_on", "sound_on", "volume"):
            values.setdefault(key, {})
        values.setdefault(S_ALARMS, {})
        values.setdefault(S_DELETED, [])
        values.setdefault("planned", {})
        values.setdefault("last_fired", {})
        values.setdefault("fade", {})  # sunrise fades going on {group id: {start, end, fire, lights, left}}
        return values

    def alarm(self, subentry_id: str, alarm_id: str) -> dict[str, Any]:
        """Return one clock alarm's dashboard values, filled with defaults."""
        alarms = self.person(subentry_id)[S_ALARMS]
        values = alarms.setdefault(alarm_id, {})
        for key, default in ALARM_DEFAULTS.items():
            values.setdefault(key, default)
        return values

    def alarm_values(self, subentry_id: str, alarm_id: str) -> dict[str, Any]:
        """One clock alarm's values with defaults, without creating an entry for it."""
        stored = self.person(subentry_id)[S_ALARMS].get(alarm_id) or {}
        return {**ALARM_DEFAULTS, **stored}

    @callback
    def move_entity(self, old: str, new: str) -> None:
        """Move the values kept under an entity ID that was renamed."""
        for values in self.data.setdefault("people", {}).values():
            for key in ENTITY_KEYED:
                kept = values.get(key)
                if isinstance(kept, dict) and old in kept:
                    kept[new] = kept.pop(old)
        self.async_save()

    @callback
    def prune(self, keep: set[str]) -> None:
        """Drop settings of person subentries that no longer exist."""
        people = self.data.setdefault("people", {})
        for subentry_id in list(people):
            if subentry_id not in keep:
                people.pop(subentry_id)
        self.async_save()

    @callback
    def async_save(self) -> None:
        """Save soon (changes in quick succession are written once)."""
        self._store.async_delay_save(lambda: self.data, SAVE_DELAY)

    async def async_flush(self) -> None:
        """Write now."""
        await self._store.async_save(self.data)

    async def async_remove(self) -> None:
        """Delete the file."""
        await self._store.async_remove()
