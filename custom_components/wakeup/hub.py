"""The Wake-up hub: one per home, holding every person's controller."""

from __future__ import annotations

from datetime import datetime
import logging
from typing import Any
import uuid

from homeassistant.config_entries import (
    SIGNAL_CONFIG_ENTRY_CHANGED,
    ConfigEntry,
    ConfigEntryChange,
    ConfigEntryState,
)
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import (
    ACTION_SNOOZE,
    ACTION_STOP,
    ALARM_DAYS,
    ALARM_ID,
    ALARM_NAME,
    CONF_ALARMS,
    CONF_HOME_ZONE,
    CONF_PRAYER_ENTRY,
    CONF_RING_SCRIPT,
    CONF_SOUNDS,
    CONF_WAKE_SCRIPT,
    DEFAULT_HOME_ZONE,
    DEFAULT_RING_SCRIPT,
    DEFAULT_WAKE_SCRIPT,
    EVENT_PHONE_ACTION,
    EVENT_SNOOZE,
    EVENT_SOURCE,
    EVENT_STOP,
    PRAYER_DOMAIN,
    PRAYER_SENSOR_KEYS,
    S_ALARMS,
    S_PLANNED,
    SOURCE_SELF,
    SUBENTRY_PERSON,
)
from .controller import PersonController
from .store import SettingsStore

_LOGGER = logging.getLogger(__name__)

type WakeupConfigEntry = ConfigEntry[WakeupHub]


class WakeupHub:
    """Options, storage, controllers and the event listeners of one Wake-up entry."""

    def __init__(self, hass: HomeAssistant, entry: WakeupConfigEntry) -> None:
        """Create the hub; async_setup loads it."""
        self.hass = hass
        self.entry = entry
        self.store = SettingsStore(hass, entry.entry_id)
        self.controllers: dict[str, PersonController] = {}
        self.created_unique_ids: set[str] = set()
        # Platforms whose setup finished; stale entities are removed only when all did.
        self.platforms_done: set[str] = set()
        self._unsubs: list[CALLBACK_TYPE] = []
        self._prayer_unsub: CALLBACK_TYPE | None = None

    # ----- options -----------------------------------------------------------

    @property
    def sounds(self) -> list[str]:
        """The sound names, as the phones know them."""
        return [s for s in (self.entry.options.get(CONF_SOUNDS) or []) if s]

    @property
    def home_prayer_entry(self) -> str | None:
        """The Islamic Prayer Times entry of the home's city."""
        return self.entry.options.get(CONF_PRAYER_ENTRY) or None

    @property
    def home_zone(self) -> str:
        """The home zone."""
        return self.entry.options.get(CONF_HOME_ZONE) or DEFAULT_HOME_ZONE

    @property
    def ring_script(self) -> str:
        """The ringing script."""
        return self.entry.options.get(CONF_RING_SCRIPT) or DEFAULT_RING_SCRIPT

    @property
    def wake_script(self) -> str:
        """The wake-actions script."""
        return self.entry.options.get(CONF_WAKE_SCRIPT) or DEFAULT_WAKE_SCRIPT

    # ----- prayer times ------------------------------------------------------

    def prayer_entries(self) -> list[ConfigEntry]:
        """Islamic Prayer Times entries (the cities), sorted by title."""
        entries = [
            e
            for e in self.hass.config_entries.async_entries(PRAYER_DOMAIN)
            if e.disabled_by is None
        ]
        return sorted(entries, key=lambda e: (e.title, e.entry_id))

    def prayer_entity_id(self, entry_id: str, prayer: str) -> str | None:
        """The sensor of one prayer of one city."""
        key = PRAYER_SENSOR_KEYS[prayer]
        return er.async_get(self.hass).async_get_entity_id(
            "sensor", PRAYER_DOMAIN, f"{entry_id}-{key}"
        )

    def prayer_time(self, entry_id: str, prayer: str) -> datetime | None:
        """The prayer's time from the sensor, in local time."""
        entity_id = self.prayer_entity_id(entry_id, prayer)
        state = self.hass.states.get(entity_id) if entity_id else None
        if state is None:
            return None
        parsed = dt_util.parse_datetime(state.state)
        return dt_util.as_local(parsed) if parsed else None

    @callback
    def _track_prayer_sensors(self) -> None:
        if self._prayer_unsub:
            self._prayer_unsub()
            self._prayer_unsub = None
        entity_ids = [
            entity_id
            for entry in self.prayer_entries()
            for prayer in PRAYER_SENSOR_KEYS
            if (entity_id := self.prayer_entity_id(entry.entry_id, prayer))
        ]
        if entity_ids:
            self._prayer_unsub = async_track_state_change_event(
                self.hass, entity_ids, self._prayer_changed
            )

    @callback
    def _prayer_changed(self, event: Event[EventStateChangedData]) -> None:
        for controller in self.controllers.values():
            controller.async_reschedule()

    # ----- lifecycle ---------------------------------------------------------

    async def async_setup(self) -> None:
        """Load the store, create the controllers, start listening."""
        await self.store.async_load()
        persons = {
            sid: sub
            for sid, sub in self.entry.subentries.items()
            if sub.subentry_type == SUBENTRY_PERSON
        }
        self.store.prune(set(persons))
        previous: dict[str, dict[str, str]] = {}
        for sid, subentry in persons.items():
            previous[sid] = dict(self.store.person(sid).get(S_PLANNED) or {})
            # Drop dashboard values of deleted clock alarms.
            alarm_ids = {a[ALARM_ID] for a in subentry.data.get(CONF_ALARMS) or []}
            alarms = self.store.person(sid)[S_ALARMS]
            for alarm_id in list(alarms):
                if alarm_id not in alarm_ids:
                    alarms.pop(alarm_id)
            self.controllers[sid] = PersonController(self.hass, self, subentry)
        self._previous_planned = previous

        self._unsubs.append(self.hass.bus.async_listen(EVENT_PHONE_ACTION, self._phone_action))
        self._unsubs.append(self.hass.bus.async_listen(EVENT_STOP, self._stop_event))
        self._unsubs.append(self.hass.bus.async_listen(EVENT_SNOOZE, self._snooze_event))
        self._unsubs.append(
            async_dispatcher_connect(
                self.hass, SIGNAL_CONFIG_ENTRY_CHANGED, self._config_entry_changed
            )
        )

    @callback
    def _config_entry_changed(self, _change: ConfigEntryChange, entry: ConfigEntry) -> None:
        """A city was added, removed or reloaded: follow its sensors."""
        if entry.domain != PRAYER_DOMAIN or not self.controllers:
            return
        self._track_prayer_sensors()
        for controller in self.controllers.values():
            controller.async_reschedule()

    @callback
    def async_start(self) -> None:
        """Start the controllers (after the entities exist) and the catch-up."""
        for controller in self.controllers.values():
            controller.async_start()
        self._track_prayer_sensors()

        async def _catch_up(_event: Event | None = None) -> None:
            # Prayer sensors may only now have states.
            self._track_prayer_sensors()
            for sid, controller in self.controllers.items():
                await controller.async_resume_ring()
                controller.async_reschedule()
                await controller.async_catch_up(self._previous_planned.get(sid, {}))

        if self.hass.is_running:
            self.entry.async_create_background_task(self.hass, _catch_up(), "wakeup catch-up")
        else:
            self._unsubs.append(
                self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _catch_up)
            )

    async def async_unload(self) -> None:
        """Stop everything and write the store."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._prayer_unsub:
            self._prayer_unsub()
            self._prayer_unsub = None
        for controller in self.controllers.values():
            controller.async_stop_controller()
        await self.store.async_flush()

    # ----- events --------------------------------------------------------------

    def _controllers_for(self, person: Any) -> list[PersonController]:
        if not isinstance(person, str) or not person:
            return []
        return [c for c in self.controllers.values() if c.person == person]

    @callback
    def _phone_action(self, event: Event) -> None:
        action = event.data.get("action")
        if action not in (ACTION_STOP, ACTION_SNOOZE):
            return
        action_data = event.data.get("action_data")
        person = action_data.get("person") if isinstance(action_data, dict) else None
        for controller in self._controllers_for(person):
            if action == ACTION_STOP:
                controller.async_stop(from_event=True)
            else:
                controller.async_snooze(from_event=True)

    @callback
    def _stop_event(self, event: Event) -> None:
        if event.data.get(EVENT_SOURCE) == SOURCE_SELF:
            return
        for controller in self._controllers_for(event.data.get("person")):
            controller.async_stop(from_event=True)

    @callback
    def _snooze_event(self, event: Event) -> None:
        if event.data.get(EVENT_SOURCE) == SOURCE_SELF:
            return
        for controller in self._controllers_for(event.data.get("person")):
            controller.async_snooze(from_event=True)

    # ----- clock alarms (subentry data) -------------------------------------------

    @callback
    def async_add_alarm(self, subentry_id: str) -> str:
        """Add a clock alarm (07:00, off) to the person; the entry reloads."""
        subentry = self.entry.subentries[subentry_id]
        alarms = [dict(a) for a in subentry.data.get(CONF_ALARMS) or []]
        names = {a.get(ALARM_NAME) for a in alarms}
        number = len(alarms) + 1
        while f"Alarm {number}" in names:
            number += 1
        alarm_id = uuid.uuid4().hex[:8]
        alarms.append({ALARM_ID: alarm_id, ALARM_NAME: f"Alarm {number}", ALARM_DAYS: []})
        self.store.alarm(subentry_id, alarm_id)
        self.store.async_save()
        self.hass.config_entries.async_update_subentry(
            self.entry, subentry, data={**subentry.data, CONF_ALARMS: alarms}
        )
        return alarm_id

    @callback
    def async_delete_alarm(self, subentry_id: str, alarm_id: str) -> None:
        """Remove a clock alarm; the entry reloads."""
        subentry = self.entry.subentries[subentry_id]
        alarms = [dict(a) for a in subentry.data.get(CONF_ALARMS) or [] if a[ALARM_ID] != alarm_id]
        self.store.person(subentry_id)[S_ALARMS].pop(alarm_id, None)
        self.store.async_save()
        self.hass.config_entries.async_update_subentry(
            self.entry, subentry, data={**subentry.data, CONF_ALARMS: alarms}
        )

    @property
    def loaded(self) -> bool:
        """True while the entry is loaded."""
        return self.entry.state is ConfigEntryState.LOADED
