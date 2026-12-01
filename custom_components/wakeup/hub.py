"""The Wake-up hub: one per home, holding every person's controller."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
import logging
from typing import Any
import uuid

from homeassistant.config_entries import (
    SIGNAL_CONFIG_ENTRY_CHANGED,
    ConfigEntry,
    ConfigEntryChange,
    ConfigEntryState,
    ConfigSubentry,
)
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util import dt as dt_util
from homeassistant.util.hass_dict import HassKey

from . import sounds as sound_files
from .const import (
    A_SOUND,
    ACTION_SNOOZE,
    ACTION_STOP,
    ALARM_DAYS,
    ALARM_ID,
    ALARM_NAME,
    CONF_ALARMS,
    CONF_ASLEEP_SENSORS,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_PERSON,
    CONF_PRAYER_ENTRY,
    CONF_RING_DEVICES,
    CONF_RINGING_FLAG,
    CONF_SNOOZE_TIMER,
    CONF_SOUNDS,
    CONF_TTS_ENGINE,
    CONF_WAKE_GROUPS,
    DEFAULT_HOME_ZONE,
    DEFAULT_PANEL,
    DELETED_KEEP,
    DEV_ENTITY,
    DEV_SCRIPT,
    DEV_SOUNDS,
    DEV_TTS_ENGINE,
    DOMAIN,
    EVENT_PHONE_ACTION,
    EVENT_SNOOZE,
    EVENT_SOURCE,
    EVENT_STOP,
    GRP_LIGHTS,
    GRP_ONLY_WHEN,
    GRP_SCRIPT,
    GRP_TURN_OFF,
    PRAYER_DOMAIN,
    PRAYER_SENSOR_KEYS,
    S_ALARMS,
    S_DELETED,
    S_PLANNED,
    S_RING_SOUND,
    S_SOUND_ON,
    SIGNAL_CHANGED,
    SOURCE_SELF,
    SUBENTRY_PERSON,
)
from .controller import PersonController
from .store import SettingsStore

_LOGGER = logging.getLogger(__name__)

type WakeupConfigEntry = ConfigEntry[WakeupHub]


@dataclass
class Renames:
    """Entity ID renames, followed for every Wake-up entry whether it is loaded or not.

    The listener lives as long as Home Assistant, not per hub: a hub's listener missed a
    rename made while a reload was between the old hub and the new one.
    """

    # Hubs whose store is loaded, by entry ID; a rename moves their dashboard values at once.
    live: dict[str, WakeupHub] = field(default_factory=dict)
    # Moves for entries without a loaded store; the next hub makes them after loading it.
    pending: dict[str, list[tuple[str, str]]] = field(default_factory=dict)


DATA_RENAMES: HassKey[Renames] = HassKey(f"{DOMAIN}_renames")


@callback
def async_follow_renames(hass: HomeAssistant) -> CALLBACK_TYPE:
    """Follow entity ID changes in every Wake-up entry (called once, from async_setup)."""
    hass.data.setdefault(DATA_RENAMES, Renames())

    @callback
    def _renamed(event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        data = event.data
        if data["action"] != "update" or "old_entity_id" not in data:
            return
        for entry in hass.config_entries.async_entries(DOMAIN):
            _follow_rename(hass, entry, data["old_entity_id"], data["entity_id"])

    return hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, _renamed)


@callback
def _follow_rename(hass: HomeAssistant, entry: ConfigEntry, old: str, new: str) -> None:
    """Swap one entity ID in the person subentries, the options and the dashboard values."""

    def swap(value: Any) -> Any:
        return new if value == old else value

    def swap_list(values: Any) -> list[Any]:
        return [swap(v) for v in values or []]

    updates: list[tuple[ConfigSubentry, dict[str, Any], str | None]] = []
    for subentry in list(entry.subentries.values()):
        if subentry.subentry_type != SUBENTRY_PERSON:
            continue
        sub = dict(subentry.data)
        changed: dict[str, Any] = {
            CONF_PERSON: swap(sub.get(CONF_PERSON)),
            CONF_ASLEEP_SENSORS: swap_list(sub.get(CONF_ASLEEP_SENSORS)),
            CONF_RING_DEVICES: [
                {**d, **{k: swap(d[k]) for k in (DEV_ENTITY, DEV_SCRIPT, DEV_TTS_ENGINE) if k in d}}
                for d in sub.get(CONF_RING_DEVICES) or []
            ],
            CONF_RINGING_FLAG: swap(sub.get(CONF_RINGING_FLAG)),
            CONF_SNOOZE_TIMER: swap(sub.get(CONF_SNOOZE_TIMER)),
            CONF_WAKE_GROUPS: [
                {
                    **g,
                    **{k: swap_list(g.get(k)) for k in (GRP_LIGHTS, GRP_TURN_OFF, GRP_ONLY_WHEN)},
                    **({GRP_SCRIPT: swap(g[GRP_SCRIPT])} if GRP_SCRIPT in g else {}),
                }
                for g in sub.get(CONF_WAKE_GROUPS) or []
            ],
        }
        if all(changed[k] == sub[k] for k in changed if k in sub):
            continue
        unique_id = changed[CONF_PERSON] if sub.get(CONF_PERSON) == old else subentry.unique_id
        updates.append((subentry, {**sub, **{k: v for k, v in changed.items() if k in sub}}, unique_id))
    changed_any = bool(updates)
    if changed_any:
        # The dashboard values kept under the old entity ID move first: updating a subentry
        # can run the whole reload at once (eager tasks), and the new hub reads the store.
        renames = hass.data.setdefault(DATA_RENAMES, Renames())
        if (hub := renames.live.get(entry.entry_id)) is not None:
            hub.store.move_entity(old, new)
        else:
            renames.pending.setdefault(entry.entry_id, []).append((old, new))
    for subentry, data, unique_id in updates:
        hass.config_entries.async_update_subentry(entry, subentry, data=data, unique_id=unique_id)
    options = dict(entry.options)
    if old in (options.get(CONF_TTS_ENGINE), options.get(CONF_HOME_ZONE)):
        for key in (CONF_TTS_ENGINE, CONF_HOME_ZONE):
            if key in options:
                options[key] = swap(options[key])
        hass.config_entries.async_update_entry(entry, options=options)
        changed_any = True
    if changed_any and entry.state is ConfigEntryState.SETUP_IN_PROGRESS:
        # A setup going on may have read the old ID, and its update listener is not added
        # yet: reload once it is done (the reload waits for the setup lock).
        hass.config_entries.async_schedule_reload(entry.entry_id)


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
        # The sounds folder (#27): its files, why it cannot be used (None: it can), and the
        # sound list the entities were made from (a change reloads the entry).
        self.folder_files: list[str] = []
        self.media_reason: str | None = None
        self._entity_sounds: list[str] = []

    # ----- options -----------------------------------------------------------

    @property
    def typed_sounds(self) -> list[str]:
        """Sound names typed in the hub's options: sounds already on the phones."""
        return [s for s in (self.entry.options.get(CONF_SOUNDS) or []) if s]

    @property
    def sounds(self) -> list[str]:
        """The hub's sound list: the folder's files, then the typed names (#27)."""
        return list(dict.fromkeys([*self.folder_files, *self.typed_sounds]))

    @property
    def home_prayer_entry(self) -> str | None:
        """The Islamic Prayer Times entry of the home's city."""
        return self.entry.options.get(CONF_PRAYER_ENTRY) or None

    @property
    def home_zone(self) -> str:
        """The home zone."""
        return self.entry.options.get(CONF_HOME_ZONE) or DEFAULT_HOME_ZONE

    @property
    def panel(self) -> bool:
        """The sidebar panel "Wake-up" is shown."""
        return bool(self.entry.options.get(CONF_PANEL, DEFAULT_PANEL))

    @property
    def tts_engine(self) -> str | None:
        """The default TTS engine for devices of the way tts."""
        return self.entry.options.get(CONF_TTS_ENGINE) or None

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
        """Load the store, create the sounds folder and the controllers, start listening."""
        await self.store.async_load()
        renames = self.hass.data.setdefault(DATA_RENAMES, Renames())
        for old, new in renames.pending.pop(self.entry.entry_id, []):
            self.store.move_entity(old, new)
        renames.live[self.entry.entry_id] = self
        self.media_reason = await sound_files.async_ensure_folder(self.hass)
        if self.media_reason is None:
            self.folder_files = await sound_files.async_folder_files(self.hass)
        self._entity_sounds = self.sounds
        persons = {
            sid: sub
            for sid, sub in self.entry.subentries.items()
            if sub.subentry_type == SUBENTRY_PERSON
        }
        self.store.prune(set(persons))
        previous: dict[str, dict[str, str]] = {}
        for sid, subentry in persons.items():
            previous[sid] = dict(self.store.person(sid).get(S_PLANNED) or {})
            # Clock alarms deleted another way (Reconfigure): keep them for Restore.
            alarm_ids = {a[ALARM_ID] for a in subentry.data.get(CONF_ALARMS) or []}
            alarms = self.store.person(sid)[S_ALARMS]
            for alarm_id in list(alarms):
                if alarm_id not in alarm_ids:
                    self.trash_alarm(sid, {ALARM_ID: alarm_id, ALARM_NAME: "Alarm", ALARM_DAYS: []})
            self.controllers[sid] = PersonController(self.hass, self, subentry)
            self.controllers[sid].async_add_listener(self.async_view_changed)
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

        async def _one(sid: str, controller: PersonController) -> None:
            # Each step on its own: a failure must not cost this person's or anyone's alarms.
            for step in (
                controller.async_resume_ring,
                controller.async_resume_fades,
                controller.async_reschedule,
                lambda: controller.async_catch_up(self._previous_planned.get(sid, {})),
            ):
                try:
                    result = step()
                    if result is not None:
                        await result
                except Exception:
                    _LOGGER.exception("%s: start-up step failed", controller.name)

        async def _catch_up(_event: Event | None = None) -> None:
            # Prayer sensors may only now have states.
            self._track_prayer_sensors()
            # One task per person: one person's slow device must not delay another's alarm.
            for sid, controller in self.controllers.items():
                self.entry.async_create_task(self.hass, _one(sid, controller), f"wakeup start {sid}")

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
        renames = self.hass.data.get(DATA_RENAMES)
        if renames and renames.live.get(self.entry.entry_id) is self:
            renames.live.pop(self.entry.entry_id)
        await self.store.async_flush()

    @callback
    def async_view_changed(self) -> None:
        """Tell the view's subscriptions that something they show changed (they debounce)."""
        async_dispatcher_send(self.hass, SIGNAL_CHANGED)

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
        # iOS sends action_data back; Android sends the data fields, such as the tag (#31).
        action_data = event.data.get("action_data")
        person = action_data.get("person") if isinstance(action_data, dict) else None
        if person:
            controllers = self._controllers_for(person)
        else:
            tag = event.data.get("tag")
            controllers = [
                c for c in self.controllers.values() if isinstance(tag, str) and tag == f"wakeup-{c.subentry_id}"
            ]
        for controller in controllers:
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
    def async_add_alarm(
        self,
        subentry_id: str,
        *,
        name: str | None = None,
        days: list[int] | None = None,
        values: dict[str, Any] | None = None,
    ) -> str:
        """Add a clock alarm (07:00, off, unless values say otherwise); the entry reloads."""
        subentry = self.entry.subentries[subentry_id]
        alarms = [dict(a) for a in subentry.data.get(CONF_ALARMS) or []]
        names = {a.get(ALARM_NAME) for a in alarms}
        number = len(alarms) + 1
        while f"Alarm {number}" in names:
            number += 1
        alarm_id = uuid.uuid4().hex[:8]
        alarms.append({ALARM_ID: alarm_id, ALARM_NAME: name or f"Alarm {number}", ALARM_DAYS: list(days or [])})
        self.store.alarm(subentry_id, alarm_id).update(values or {})
        # The store first: updating the subentry can run the whole reload at once (L8).
        self.store.async_save()
        self.hass.config_entries.async_update_subentry(
            self.entry, subentry, data={**subentry.data, CONF_ALARMS: alarms}
        )
        return alarm_id

    @callback
    def trash_alarm(self, subentry_id: str, alarm: dict[str, Any]) -> None:
        """Move a clock alarm and its dashboard values to the person's deleted list."""
        person = self.store.person(subentry_id)
        values = person[S_ALARMS].pop(alarm[ALARM_ID], None)
        deleted = person[S_DELETED]
        deleted.append({"alarm": dict(alarm), "values": dict(values or {})})
        del deleted[:-DELETED_KEEP]
        self.store.async_save()

    @callback
    def async_delete_alarm(self, subentry_id: str, alarm_id: str) -> None:
        """Remove a clock alarm, keeping it for Restore; the entry reloads."""
        subentry = self.entry.subentries[subentry_id]
        old = [dict(a) for a in subentry.data.get(CONF_ALARMS) or []]
        alarm = next((a for a in old if a[ALARM_ID] == alarm_id), None)
        if alarm is None:
            return
        self.trash_alarm(subentry_id, alarm)
        self.hass.config_entries.async_update_subentry(
            self.entry,
            subentry,
            data={**subentry.data, CONF_ALARMS: [a for a in old if a[ALARM_ID] != alarm_id]},
        )

    @callback
    def async_restore_alarm(self, subentry_id: str, alarm_id: str | None = None) -> str:
        """Bring back a deleted clock alarm (the newest, or the one with this ID) with its ID
        and values; the entry reloads."""
        person = self.store.person(subentry_id)
        deleted = person[S_DELETED]
        index = len(deleted) - 1
        if alarm_id is not None:
            index = next(
                (i for i in range(len(deleted) - 1, -1, -1) if (deleted[i].get("alarm") or {}).get(ALARM_ID) == alarm_id),
                -1,
            )
        if index < 0:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="nothing_to_restore")
        item = deleted.pop(index)
        subentry = self.entry.subentries[subentry_id]
        alarms = [dict(a) for a in subentry.data.get(CONF_ALARMS) or []]
        alarm = dict(item["alarm"])
        if any(a[ALARM_ID] == alarm[ALARM_ID] for a in alarms):
            alarm[ALARM_ID] = uuid.uuid4().hex[:8]
        person[S_ALARMS][alarm[ALARM_ID]] = dict(item.get("values") or {})
        self.store.alarm(subentry_id, alarm[ALARM_ID])  # fill missing defaults
        self.store.async_save()
        self.hass.config_entries.async_update_subentry(
            self.entry, subentry, data={**subentry.data, CONF_ALARMS: [*alarms, alarm]}
        )
        return alarm[ALARM_ID]

    # ----- sounds (#27, #29) ------------------------------------------------------

    @property
    def ring_on(self) -> bool:
        """True while any person rings, is snoozed, or an alarm is firing."""
        return any(c.ring is not None or c.firing for c in self.controllers.values())

    async def async_refresh_sounds(self, names: list[str] | None = None, *, reload: bool = True) -> None:
        """Read the folder again (an upload or delete happened outside Wake-up's knowledge).

        A changed list reloads the entry (each sound has a switch), unless a ring is on or an
        alarm is firing: a reload would ring again, so the next refresh after the ring does it.
        """
        if self.media_reason == sound_files.NO_MEDIA_DIR:
            return
        if self.media_reason is not None:
            self.media_reason = await sound_files.async_ensure_folder(self.hass)
            if self.media_reason is not None:
                return
        if names is None:
            names = await sound_files.async_read_folder(self.hass)
            if names is None:
                return  # a passing read error: keep the last list (no switch is lost)
        self.folder_files = list(names)
        if reload and self.loaded and self.sounds != self._entity_sounds and not self.ring_on:
            _LOGGER.debug("Wake-up sounds changed: reloading for the sound switches")
            self._entity_sounds = self.sounds
            self.hass.config_entries.async_schedule_reload(self.entry.entry_id)

    async def async_rename_sound(self, old: str, new: str) -> str:
        """Rename a folder file and every reference to it; returns the new name.

        References: the device pools (subentry data, which reloads the entry), the device and
        alarm sound selects, deleted alarms, and the person's sound switches. Refused while a
        ring is on: its devices were prepared with the old name (a media player's URL).
        """
        if self.ring_on:
            raise sound_files.SoundError("not_allowed", "a ring is on: rename the sound after it ends")
        new = await sound_files.async_rename(self.hass, old, new)
        if new == old:
            return new
        if self.ring_on:
            # An alarm fired while the file was renamed: a reload now could lose it, so undo.
            await sound_files.async_rename(self.hass, new, old)
            raise sound_files.SoundError("not_allowed", "an alarm started: rename the sound after it ends")
        for sid in self.controllers:
            person = self.store.person(sid)
            ring_sound = person.get(S_RING_SOUND) or {}
            for ref, value in ring_sound.items():
                if value == old:
                    ring_sound[ref] = new
            sound_on = person.get(S_SOUND_ON) or {}
            if old in sound_on:
                sound_on[new] = sound_on.pop(old)
            alarm_values = [*person[S_ALARMS].values(), *(d.get("values") or {} for d in person[S_DELETED])]
            for values in alarm_values:
                if values.get(A_SOUND) == old:
                    values[A_SOUND] = new
        self.store.async_save()
        pools_changed = False
        for sid in list(self.controllers):
            subentry = self.entry.subentries.get(sid)
            if subentry is None:
                continue
            devices = subentry.data.get(CONF_RING_DEVICES) or []
            if not any(old in (d.get(DEV_SOUNDS) or []) for d in devices):
                continue
            renamed = [
                {**d, DEV_SOUNDS: list(dict.fromkeys(new if s == old else s for s in d[DEV_SOUNDS]))}
                if old in (d.get(DEV_SOUNDS) or [])
                else dict(d)
                for d in devices
            ]
            self.hass.config_entries.async_update_subentry(
                self.entry, subentry, data={**subentry.data, CONF_RING_DEVICES: renamed}
            )
            pools_changed = True
        # A changed subentry reloads the entry already; do not reload twice.
        await self.async_refresh_sounds(reload=not pools_changed)
        return new

    @property
    def loaded(self) -> bool:
        """True while the entry is loaded."""
        return self.entry.state is ConfigEntryState.LOADED
