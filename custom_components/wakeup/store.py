"""Storage for the values set from the dashboard."""

from __future__ import annotations

import copy
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import ALARM_DEFAULTS, APPEARANCE_DEFAULT, DOMAIN, PERSON_DEFAULTS, S_ALARMS, S_DELETED

STORAGE_VERSION = 1
# Person values kept per entity ID (a rename moves them).
ENTITY_KEYED = ("ring_on", "ring_sound", "volume")
SAVE_DELAY = 1


class SettingsStore:
    """One file per hub entry: ``{"people": {subentry_id: {...}}, "appearance": {...}}``.

    ``appearance`` (#34) is ``{"home": {accent, mode}, "users": {user id: {accent, mode}}}``;
    ``setup`` (v0.4, RULES.md 17) is ``{user id: "done" | "skipped"}``.
    """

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
        for key in ("ring_on", "ring_sound", "action_on", "sound_on", "volume"):
            values.setdefault(key, {})
        values.setdefault(S_ALARMS, {})
        values.setdefault(S_DELETED, [])
        # Running state (ARCHITECTURE.md "Store per subentry").
        for key in ("planned", "planned_value", "last_fired", "fade", "ramps", "occurrence", "pending"):
            values.setdefault(key, {})
        return values

    def alarm(self, subentry_id: str, alarm_id: str) -> dict[str, Any]:
        """Return one alarm's dashboard values, filled with defaults."""
        alarms = self.person(subentry_id)[S_ALARMS]
        values = alarms.setdefault(alarm_id, {})
        for key, default in ALARM_DEFAULTS.items():
            if key not in ("time", "trigger", "offset"):  # left out: the subentry's ``when`` gives them
                values.setdefault(key, default)
        return values

    def alarm_stored(self, subentry_id: str, alarm_id: str) -> dict[str, Any]:
        """One alarm's stored values only (no defaults), so the subentry's ``when`` can fill gaps."""
        stored = self.person(subentry_id)[S_ALARMS].get(alarm_id)
        return stored if isinstance(stored, dict) else {}

    def alarm_values(self, subentry_id: str, alarm_id: str) -> dict[str, Any]:
        """One alarm's values with defaults, without creating an entry for it."""
        stored = self.person(subentry_id)[S_ALARMS].get(alarm_id) or {}
        return {**ALARM_DEFAULTS, **stored}

    def _appearance(self) -> dict[str, Any]:
        stored = self.data.get("appearance")
        if not isinstance(stored, dict):
            stored = self.data["appearance"] = {}
        if not isinstance(stored.get("users"), dict):
            stored["users"] = {}
        return stored

    def appearance_home(self) -> dict[str, Any]:
        """The home's colours, filled with defaults."""
        home = self._appearance().get("home")
        return {**APPEARANCE_DEFAULT, **(home if isinstance(home, dict) else {})}

    def appearance_user(self, user_id: str | None) -> dict[str, Any] | None:
        """One user's colours, or None when the user chose none."""
        user = self._appearance()["users"].get(user_id) if user_id else None
        return {**APPEARANCE_DEFAULT, **user} if isinstance(user, dict) else None

    @callback
    def set_appearance(self, user_id: str | None, value: dict[str, Any] | None) -> None:
        """Store the home's colours (user_id None) or one user's (None drops the user's)."""
        appearance = self._appearance()
        if user_id is None:
            appearance["home"] = dict(value or {})
        elif value is None:
            appearance["users"].pop(user_id, None)
        else:
            appearance["users"][user_id] = dict(value)
        self.async_save()

    def setup_state(self, user_id: str | None) -> str | None:
        """The user's setup flow: "done", "skipped" or None (not yet, or Run the setup again)."""
        setup = self.data.get("setup")
        value = setup.get(user_id) if isinstance(setup, dict) and user_id else None
        return value if value in ("done", "skipped") else None

    @callback
    def set_setup(self, user_id: str, state: str | None) -> None:
        """Store the user's setup state (None: show the flow again)."""
        setup = self.data.get("setup")
        if not isinstance(setup, dict):
            setup = self.data["setup"] = {}
        if state is None:
            setup.pop(user_id, None)
        else:
            setup[user_id] = state
        self.async_save()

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
