"""One person's alarms: per-alarm planning, occurrences, asleep conditions, ringing, stop and snooze.

ARCHITECTURE.md "Triggers and how each gives the next time", "Asleep: conditions per alarm",
"One occurrence of an alarm" and "Per-alarm ringing"; the action runs of an occurrence are planned here and run by ``actions.py``.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import logging
import math
from typing import TYPE_CHECKING, Any
import uuid

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigSubentry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_track_point_in_time,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.util import dt as dt_util, slugify

from . import actions, conditions, engine, model, ringer, targets as target_lookup, ways
from .const import (
    A_ENABLED,
    A_ENDS,
    A_MINUTES,
    A_OFFSET,
    A_REPEAT,
    A_SOUND,
    A_STARTED,
    A_TIME,
    A_TRIGGER,
    ALARM_DAYS,
    ALARM_ID,
    ALARM_NAME,
    ASSUMED_ASLEEP_MAX_MINUTES,
    AWAKE_CHECK_SECONDS,
    CATCH_UP_MINUTES,
    CONF_ACTIONS,
    CONF_ALARMS,
    CONF_ASLEEP,
    CONF_CONDITION_SETS,
    CONF_DEFAULT_CONDITIONS,
    CONF_PERSON,
    CONF_RING_DEVICES,
    CONF_RINGING_FLAG,
    CONF_SNOOZE_TIMER,
    DEV_ALEXA_TYPE,
    DEV_ENTITY,
    DEV_ID,
    DEV_REPEAT,
    DEV_SOUNDS,
    DEV_VOLUME,
    DEV_WAY,
    DOUBLE_RING_MINUTES,
    END_AWAKE,
    END_DURATION,
    END_GRACE_SECONDS,
    END_STOPPED,
    END_SUPERSEDED,
    EVENT_ALARM,
    EVENT_RING_ENDED,
    EVENT_SNOOZE,
    EVENT_SOURCE,
    EVENT_STOP,
    KIND_CLOCK,
    KIND_TEST,
    KIND_TRIGGER,
    RESTORE_INDEFINITE_HOURS,
    S_ALARMS_ON,
    S_LAST_FIRED,
    S_NOTIFY_EVERY,
    S_OCCURRENCE,
    S_PENDING,
    S_PENDING_DETAIL,
    S_PLACE,
    S_PLANNED,
    S_PLANNED_VALUE,
    S_RING,
    S_RING_DURATION,
    S_RING_ON,
    S_RING_SOUND,
    S_RING_UNKNOWN,
    S_SKIP,
    S_SNOOZE_LIMIT,
    S_SNOOZE_MINUTES,
    S_SNOOZE_ON,
    S_SOUND_ON,
    SOUND_RANDOM,
    SOURCE_SELF,
    STATE_IDLE,
    STATE_RINGING,
    STATE_SNOOZED,
    TEST_DURATION_MINUTES,
)

if TYPE_CHECKING:
    from .hub import WakeupHub

_LOGGER = logging.getLogger(__name__)

SOUNDS_REFRESH_TIMEOUT = 3  # seconds the ring waits for a fresh look at the sounds folder
# An occurrence that started before its fire follows a T moved by less than this (a correction);
# a bigger move (another day) starts a new occurrence, as the rollover rule's 12 hours.
MOVE_HOURS = 12


@dataclass
class Planned:
    """A planned alarm (key ``alarm:<id>``)."""

    key: str
    fire: datetime
    name: str
    kind: str  # clock or trigger
    alarm_id: str
    trigger: str | None = None  # the trigger's shown name
    estimated: bool = False


@dataclass
class RingState:
    """The alarm that is ringing now."""

    ring_id: str
    name: str
    kind: str
    started: datetime
    deadline: datetime | None
    snooze_limit: int
    snooze_minutes: int
    snoozes: int = 0
    snoozed_until: datetime | None = None
    alarm_sound: str | None = None
    targets_ok: int = 0
    # A test ring of one ring device (its id); None: the alarm's devices.
    only_device: str | None = None
    # Media volumes before the ring {entity: level}, set back when it ends (also after a reload).
    volumes: dict[str, float] = field(default_factory=dict)
    # The alarm that rings (None for a test), its own devices (None: the person's) and snooze.
    alarm: str | None = None
    devices: list[dict[str, Any]] | None = None
    snooze_on: bool = True
    # The asleep set was unknown at the fire (rung because ring_when_unknown is on).
    assumed: bool = False
    # Restored while snoozed: the ring loop starts when the snooze ends.
    needs_loop: bool = False
    # What rang it beside its name: a timer trigger's "Kitchen timer finished" (v0.6, #72), else None.
    detail: str | None = None
    unsubs: list[CALLBACK_TYPE] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """What is stored, so a reload or restart keeps the ring."""
        return {
            "ring_id": self.ring_id,
            "name": self.name,
            "kind": self.kind,
            "started": self.started.isoformat(),
            "deadline": self.deadline.isoformat() if self.deadline else None,
            "snooze_limit": self.snooze_limit,
            "snooze_minutes": self.snooze_minutes,
            "snoozes": self.snoozes,
            "snoozed_until": self.snoozed_until.isoformat() if self.snoozed_until else None,
            "alarm_sound": self.alarm_sound,
            "targets_ok": self.targets_ok,
            "only_device": self.only_device,
            "volumes": dict(self.volumes),
            "alarm": self.alarm,
            "devices": self.devices,
            "snooze_on": self.snooze_on,
            "assumed": self.assumed,
            "detail": self.detail,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RingState | None:
        """Read a stored ring; None when it cannot be read. A v0.2 ``prayer`` ring reads as a trigger ring."""
        try:
            started = dt_util.parse_datetime(data["started"])
            deadline = dt_util.parse_datetime(data["deadline"]) if data.get("deadline") else None
            snoozed = dt_util.parse_datetime(data["snoozed_until"]) if data.get("snoozed_until") else None
            if started is None:
                return None
            kind = str(data["kind"])
            devices = data.get("devices")
            return cls(
                ring_id=str(data["ring_id"]),
                name=str(data["name"]),
                kind=KIND_TRIGGER if kind == "prayer" else kind,
                started=started,
                deadline=deadline,
                snooze_limit=int(data["snooze_limit"]),
                snooze_minutes=int(data["snooze_minutes"]),
                snoozes=int(data.get("snoozes", 0)),
                snoozed_until=snoozed,
                alarm_sound=data.get("alarm_sound"),
                targets_ok=int(data.get("targets_ok") or 0),
                only_device=data.get("only_device") or None,
                volumes={str(k): float(v) for k, v in (data.get("volumes") or {}).items()},
                alarm=data.get("alarm") or None,
                devices=[dict(d) for d in devices] if isinstance(devices, list) else None,
                snooze_on=data.get("snooze_on", True) is not False,
                assumed=bool(data.get("assumed")),
                detail=str(data["detail"]) if data.get("detail") else None,
            )
        except (KeyError, TypeError, ValueError):
            return None

    @property
    def snoozes_left(self) -> int:
        """Snoozes still allowed (none when this alarm's snooze is off)."""
        if not self.snooze_on or self.snooze_minutes <= 0:
            return 0
        return max(self.snooze_limit - self.snoozes, 0)


def item_slug(value: str) -> str:
    """A stable key part for an entity ID or sound name."""
    return slugify(value) or "item"


device_ref = target_lookup.device_ref


def alarm_key(alarm_id: str) -> str:
    """The planned and last_fired key of an alarm."""
    return f"alarm:{alarm_id}"


def window_start(now: datetime, window: dict[str, str] | None) -> datetime | None:
    """The start of the event window that holds ``now`` (no window: today's midnight); None outside it.

    A window whose ``after`` is later than its ``before`` crosses midnight (HA's own rule).
    """
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)
    if not window:
        return midnight
    after = engine.parse_time(window.get("after"))
    before = engine.parse_time(window.get("before"))
    if after is None or before is None:
        return midnight
    today_after = datetime.combine(now.date(), after, tzinfo=now.tzinfo)
    clock = now.time().replace(tzinfo=None)
    if after == before:
        return midnight  # both ends equal: the whole day
    if after < before:
        return today_after if after <= clock < before else None
    if clock >= after:
        return today_after
    if clock < before:
        return today_after - timedelta(days=1)
    return None


class PersonController:
    """Everything about one person's alarms."""

    def __init__(self, hass: HomeAssistant, hub: WakeupHub, subentry: ConfigSubentry) -> None:
        """Read the subentry; nothing is scheduled until async_start."""
        self.hass = hass
        self.hub = hub
        self.subentry = subentry
        self.subentry_id = subentry.subentry_id
        data = subentry.data
        self.person: str = data[CONF_PERSON]
        devices = [dict(d) for d in data.get(CONF_RING_DEVICES) or [] if device_ref(d)]
        if not devices:  # no device chosen: the person's phones
            devices = [{DEV_ENTITY: self.person, DEV_WAY: ways.WAY_PHONE}]
        for device in devices:
            device.setdefault(DEV_ID, item_slug(device_ref(device)))
            if not device.get(DEV_WAY):
                device[DEV_WAY] = target_lookup.default_way_for(hass, device)
        self.ring_devices: list[dict[str, Any]] = devices
        # Asleep (v0.5): Everywhere and per place; the person's place chooses the entry.
        self.asleep_config: dict[str, Any] = dict(data.get(CONF_ASLEEP) or model.empty_asleep())
        # The person's condition library and its default conditions (alarms saying null).
        self.condition_sets: list[dict[str, Any]] = [dict(s) for s in data.get(CONF_CONDITION_SETS) or []]
        self.default_condition_ids: list[str] = list(data.get(CONF_DEFAULT_CONDITIONS) or [])
        self.actions: list[dict[str, Any]] = [dict(a) for a in data.get(CONF_ACTIONS) or []]
        self.alarms: list[dict[str, Any]] = [dict(a) for a in data.get(CONF_ALARMS) or [] if isinstance(a.get("when"), dict)]
        self.ringing_flag: str | None = data.get(CONF_RINGING_FLAG) or None
        self.snooze_timer: str | None = data.get(CONF_SNOOZE_TIMER) or None
        self.settings = hub.store.person(self.subentry_id)

        # Compiled in async_prepare: the asleep entries (None: Everywhere, else a place id), the
        # library sets by id, and each alarm's extra conditions.
        self.asleep_sets: dict[str | None, conditions.CompiledSet] = {None: conditions.CompiledSet("and", [])}
        self.library_sets: dict[str, conditions.CompiledSet] = {}
        self.extra_sets: dict[str, list[conditions.CompiledSet]] = {}
        # Why Home Assistant refuses a library set now {set id: error} (the snapshot's ConditionSetView).
        self.set_errors: dict[str, str] = {}
        self.asleep = True
        self.asleep_assumed = False
        self.ring: RingState | None = None
        self.firing = False  # an alarm is being fired (before its ring exists)
        self.ring_loop: ringer.RingLoop | None = None
        # One ring starts at a time: a second alarm in the same minute waits, then supersedes.
        self._ring_lock = asyncio.Lock()
        # Per ring device of the current (or last) ring: label, way, result, rang.
        self.ring_results: dict[str, dict[str, Any]] = {}
        self.last_end_reason: str | None = None
        self.planned: dict[str, Planned] = {}
        # Why an alarm is not planned now {alarm id: reason} (a trigger without a time).
        self.errors: dict[str, str] = {}
        # Alarms held by the place rule {alarm id: reason} (RULES.md 16): not planned, no actions.
        self.held: dict[str, str] = {}
        self.entity_ids: dict[str, str] = {}
        self._timers: list[CALLBACK_TYPE] = []
        self._unsubs: list[CALLBACK_TYPE] = []
        self._ring_watch: list[CALLBACK_TYPE] = []
        # Fires being handled now (key, ISO), so a re-plan meanwhile does not fire them again.
        self._in_flight: set[tuple[str, str]] = set()
        self._listeners: set[Callable[[], None]] = set()
        self._stopped = False
        self._caught_up = False  # the start-up catch-up ran: a countdown's past end is not kept for it any more
        # The action runs of each alarm's occurrence (actions.py) and the planned ones by run key.
        self.action_runner = actions.ActionRunner(self)
        self.action_runs: dict[str, actions.Run] = {}

    @property
    def library(self) -> dict[str, Any]:
        """The person's condition library as ``model.extra_conditions`` reads it."""
        return {"condition_sets": self.condition_sets, "default_conditions": self.default_condition_ids}

    async def async_prepare(self) -> None:
        """Compile the asleep entries and the condition sets with Home Assistant's helpers (once
        per reload: a change to asleep, the library or an alarm reloads the entry)."""
        title = self.subentry.title
        self.asleep_sets = {None: await conditions.async_compile(self.hass, model.asleep_for(self.asleep_config, None), where=f"{title}'s asleep")}
        for place in self.asleep_config.get("places") or {}:
            self.asleep_sets[place] = await conditions.async_compile(
                self.hass, model.asleep_for(self.asleep_config, place), where=f"{title}'s asleep in {place}"
            )
        for item in self.condition_sets:
            compiled = await conditions.async_compile(
                self.hass,
                {"condition": item.get("condition", "and"), "conditions": item.get("conditions") or []},
                where=f"the condition set {item.get('name')}",
            )
            self.library_sets[str(item.get("id"))] = compiled
            if compiled.error is not None:
                self.set_errors[str(item.get("id"))] = compiled.error
        for alarm in self.alarms:
            self.extra_sets[alarm[ALARM_ID]] = await self._compile_extra(alarm)
        await self.action_runner.async_prepare()

    async def _compile_extra(self, alarm: dict[str, Any]) -> list[conditions.CompiledSet]:
        """An alarm's extra conditions: the library's compiled sets where it names them (so a set
        is compiled once), its own copy compiled here."""
        value = alarm.get("conditions")
        if value is None:
            return [self.library_sets[i] for i in self.default_condition_ids if i in self.library_sets]
        if isinstance(value, dict) and "none" in value:
            return []
        if isinstance(value, dict) and "set" in value:
            found = self.library_sets.get(str(value["set"]))
            return [found] if found is not None else []
        return [
            await conditions.async_compile(
                self.hass, value, where=f"the conditions of {alarm.get(ALARM_NAME) or alarm[ALARM_ID]}"
            )
        ]

    @property
    def current_place(self) -> str | None:
        """The person's place id, or None (no place, or one the home no longer has)."""
        place = self.setting(S_PLACE)
        return place if place and any(p.get("id") == place for p in self.hub.triggers.places) else None

    @property
    def asleep_place(self) -> str | None:
        """The place whose own asleep entry holds now, or None for Everywhere."""
        place = self.current_place
        return place if place in self.asleep_sets else None

    @property
    def asleep_set(self) -> conditions.CompiledSet:
        """The asleep entry of the person's place, else Everywhere's."""
        return self.asleep_sets[self.asleep_place]

    @property
    def asleep_entities(self) -> set[str]:
        """The entities of every asleep entry (followed whatever the place)."""
        return {e for compiled in self.asleep_sets.values() for e in compiled.entities}

    # ----- identity -------------------------------------------------------

    @property
    def name(self) -> str:
        """The person's name."""
        state = self.hass.states.get(self.person)
        if state and state.name:
            return state.name
        return self.subentry.title

    def alarm_name(self, alarm: dict[str, Any]) -> str:
        """The alarm's name, following a rename of its switch in the UI."""
        entity_id = self.entity_ids.get(f"alarm_{alarm[ALARM_ID]}")
        if entity_id:
            entry = er.async_get(self.hass).async_get(entity_id)
            if entry and entry.name:
                return entry.name
        if alarm.get(ALARM_NAME):
            return alarm[ALARM_NAME]
        when = alarm.get("when") or {}
        return when.get("time") or "Alarm"

    def alarm(self, alarm_id: str | None) -> dict[str, Any] | None:
        """One alarm of this person."""
        return next((a for a in self.alarms if a[ALARM_ID] == alarm_id), None)

    # ----- listeners ------------------------------------------------------

    @callback
    def async_add_listener(self, update: Callable[[], None]) -> CALLBACK_TYPE:
        """Call ``update`` whenever the state changes."""
        self._listeners.add(update)
        return lambda: self._listeners.discard(update)

    @callback
    def _notify(self) -> None:
        for update in list(self._listeners):
            update()

    notify_listeners = _notify

    # ----- lifecycle --------------------------------------------------------

    @callback
    def async_start(self) -> None:
        """Restore a ring that was going on, follow the asleep entries, plan the alarms."""
        self._restore_ring()
        if entities := self.asleep_entities:
            self._unsubs.append(async_track_state_change_event(self.hass, sorted(entities), self._default_changed))
        if any(compiled.needs_polling for compiled in self.asleep_sets.values()):
            self._unsubs.append(
                async_track_time_interval(self.hass, self._default_changed, timedelta(seconds=AWAKE_CHECK_SECONDS))
            )
        self._update_asleep()
        self._watch_ring()
        self.async_reschedule()

    @callback
    def async_stop_controller(self) -> None:
        """Cancel everything (unload)."""
        self._stopped = True
        self._cancel_timers()
        self._unwatch_ring()
        self.action_runner.async_stop()
        if self.ring_loop:
            self.ring_loop.async_cancel()
            self.ring_loop = None
        if self.ring:
            for unsub in self.ring.unsubs:
                unsub()
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        self._listeners.clear()

    async def async_catch_up(self, previous: dict[str, str]) -> None:
        """Ring once for an alarm missed by at most CATCH_UP_MINUTES while stopped (#10)."""
        now = dt_util.now()
        last = self.settings.setdefault(S_LAST_FIRED, {})
        pending = self.settings.setdefault(S_PENDING, {})
        details = self.settings.setdefault(S_PENDING_DETAIL, {})
        missed: list[tuple[datetime, str]] = []
        for key, iso in previous.items():
            when = dt_util.parse_datetime(iso)
            if when is None or last.get(key) == iso or not key.startswith("alarm:"):
                continue
            alarm_id = key.split(":", 1)[1]
            if now - timedelta(minutes=CATCH_UP_MINUTES) <= when <= now and self._alarm_active(alarm_id):
                missed.append((when, key))
            elif when <= now:
                # Missed too long ago to ring: a once alarm must not ring a day late.
                last[key] = iso
                pending.pop(alarm_id, None)
                details.pop(alarm_id, None)
                self._after_ring(alarm_id)
        self._caught_up = True
        if not missed:
            self.hub.store.async_save()
            self.async_reschedule()  # a once alarm may have switched off
            return
        when, key = max(missed)
        for _, other in missed:
            last[other] = previous[other]
            other_id = other.split(":", 1)[1]
            pending.pop(other_id, None)
            if other != key:
                details.pop(other_id, None)
            self._after_ring(other_id)
        detail = details.pop(key.split(":", 1)[1], None)
        self.hub.store.async_save()
        alarm = self.alarm(key.split(":", 1)[1])
        if alarm is not None:
            _LOGGER.warning(
                "%s: the %s alarm missed at %s while Home Assistant was stopped is rung now",
                self.name,
                self.alarm_name(alarm),
                when,
            )
            await self._async_occur(alarm, when, detail)
        if not self._stopped:
            self.async_reschedule()

    # ----- settings ---------------------------------------------------------

    def setting(self, key: str) -> Any:
        """A dashboard value."""
        return self.settings.get(key)

    @callback
    def async_set(self, key: str, value: Any) -> None:
        """Change a dashboard value, save, replan."""
        self.settings[key] = value
        if key == S_RING_UNKNOWN:
            ring = self.ring
            if (
                not value
                and ring is not None
                and ring.kind != KIND_TEST
                and ring.assumed
                and self.alarm_set(ring.alarm).evaluate(self.hass, self._frozen(ring.alarm)).unknown
            ):
                self._end_ring(END_AWAKE)  # the person chose: unknown is not asleep
            self._update_asleep()
        if key == S_PLACE:
            self._update_asleep()  # the new place's asleep entry
            self._watch_ring()  # a ring follows the new place's entities
        self._changed()

    @callback
    def async_set_map(self, key: str, item: str, value: Any) -> None:
        """Change one item of a dashboard map (ring_on, sound_on, action_on...)."""
        self.settings.setdefault(key, {})[item] = value
        self._changed()

    def map_value(self, key: str, item: str, default: Any) -> Any:
        """One item of a dashboard map."""
        return self.settings.get(key, {}).get(item, default)

    def alarm_setting(self, alarm_id: str, key: str) -> Any:
        """An alarm's dashboard value."""
        return self.hub.store.alarm_values(self.subentry_id, alarm_id)[key]

    @callback
    def async_set_alarm(self, alarm_id: str, key: str, value: Any) -> None:
        """Change an alarm's dashboard value. Switching an alarm off cancels its action runs, also
        the after-alarm runs of a once alarm that switched itself off."""
        stored = self.hub.store.alarm(self.subentry_id, alarm_id)
        stored[key] = value
        # Any change (on or off, the time, repeat, trigger, offset, minutes, sound) drops a skipped ring,
        # as a change in the view's editor does (wakeup/alarm/update): the alarm rings as it now says.
        self.settings.setdefault(S_SKIP, {}).pop(alarm_id, None)
        if key == A_ENABLED and not value and isinstance(occurrence := self.occurrence(alarm_id), dict):
            occurrence.pop("once_off", None)
        if key == A_ENABLED and self.is_countdown(alarm_id):
            if not value:
                self._clear_countdown(alarm_id)  # off cancels it
            elif (running := self.countdown_ends(alarm_id)) is None or running <= dt_util.now():
                self._start_countdown(alarm_id, dt_util.now())  # on starts it; on while it runs keeps it
        self._changed()

    # ----- countdowns (v0.6, #62) --------------------------------------------

    def is_countdown(self, alarm_id: str | None) -> bool:
        """True for an alarm whose when is a countdown."""
        alarm = self.alarm(alarm_id)
        return alarm is not None and (alarm.get("when") or {}).get("kind") == model.WHEN_COUNTDOWN

    def countdown_ends(self, alarm_id: str) -> datetime | None:
        """A running countdown's end (the store's ``ends``), else None."""
        stored = self.hub.store.alarm_stored(self.subentry_id, alarm_id)
        return dt_util.parse_datetime(str(stored.get(A_ENDS) or ""))

    def countdown_started(self, alarm_id: str) -> datetime | None:
        """When the running countdown was switched on (its before-runs run at that time at the earliest)."""
        stored = self.hub.store.alarm_stored(self.subentry_id, alarm_id)
        return dt_util.parse_datetime(str(stored.get(A_STARTED) or ""))

    @callback
    def _start_countdown(self, alarm_id: str, now: datetime) -> datetime:
        alarm = self.alarm(alarm_id)
        minutes = int(self.alarm_when(alarm).get("minutes") or 1) if alarm else 1
        ends = now + timedelta(minutes=minutes)
        stored = self.hub.store.alarm(self.subentry_id, alarm_id)
        stored[A_ENDS] = ends.isoformat()
        stored[A_STARTED] = now.isoformat()
        return ends

    @callback
    def _clear_countdown(self, alarm_id: str) -> None:
        stored = self.hub.store.alarm(self.subentry_id, alarm_id)
        stored[A_ENDS] = None
        stored[A_STARTED] = None

    @callback
    def async_extend_countdown(self, alarm_id: str, minutes: int) -> bool:
        """Add minutes to a running countdown ("+ 5 min"); False when it is not running."""
        ends = self.countdown_ends(alarm_id) if self.is_countdown(alarm_id) else None
        if ends is None or not self._alarm_active(alarm_id) or ends <= dt_util.now():
            return False
        self.hub.store.alarm(self.subentry_id, alarm_id)[A_ENDS] = (ends + timedelta(minutes=minutes)).isoformat()
        self._changed()
        return True

    def is_once(self, alarm_id: str) -> bool:
        """A once alarm switches itself off at its fire: repeat once, or a countdown."""
        return self.is_countdown(alarm_id) or self.alarm_setting(alarm_id, A_REPEAT) == "once"

    @callback
    def _changed(self) -> None:
        self.hub.store.async_save()
        self.async_reschedule()

    # ----- Skip next (v0.6, the Next alarm card) ------------------------------

    def skipped(self, alarm_id: str) -> datetime | None:
        """The skipped fire of an alarm, or None."""
        return dt_util.parse_datetime(str((self.settings.get(S_SKIP) or {}).get(alarm_id) or ""))

    def skipped_shown(self, alarm_id: str, now: datetime) -> datetime | None:
        """The skipped fire while it is still ahead (the snapshot): once its time passes it is no
        longer news, even before a re-plan drops it an hour later."""
        skip = self.skipped(alarm_id)
        return skip if skip is not None and skip > now else None

    def _skips(self, alarm_id: str, fire: datetime) -> bool:
        """``fire`` is the skipped ring (or an entity time that moved by up to the double-ring guard's
        minutes after it was skipped; the next day's ring is later than that)."""
        skip = self.skipped(alarm_id)
        return skip is not None and fire <= skip + timedelta(minutes=DOUBLE_RING_MINUTES)

    @callback
    def async_skip_next(self, alarm_id: str) -> dict[str, Any] | None:
        """Skip an alarm's next planned ring; None when nothing is planned.

        A once alarm and a countdown switch off (they would not ring again); an event alarm's wait
        is dropped; any other alarm keeps its skipped fire in the settings and is planned past it."""
        planned = self.planned.get(alarm_key(alarm_id))
        if planned is None:
            return None
        fire = planned.fire.isoformat()
        # A fade or ramp already on its way toward the skipped ring stops where it is (review 62a, 4);
        # the after-alarm ramps of a ring that already fired keep going (review 62a, round 2).
        occurrence = self.occurrence(alarm_id)
        if not (isinstance(occurrence, dict) and occurrence.get("fired")):
            self.action_runner.drop_alarm(alarm_id)
        if self.is_once(alarm_id):
            self.async_set_alarm(alarm_id, A_ENABLED, False)
            return {"skipped": fire, "off": True, "undo": True}
        if planned.kind == KIND_TRIGGER and alarm_id in (self.settings.get(S_PENDING) or {}):
            # An event alarm's wait (a timer finished): dropped for good, nothing to undo.
            self.settings[S_PENDING].pop(alarm_id, None)
            self.settings.setdefault(S_PENDING_DETAIL, {}).pop(alarm_id, None)
            self._changed()
            return {"skipped": fire, "off": False, "undo": False}
        self.settings.setdefault(S_SKIP, {})[alarm_id] = fire
        self._changed()
        return {"skipped": fire, "off": False, "undo": True}

    @callback
    def async_unskip(self, alarm_id: str) -> bool:
        """Undo a skip; False when the alarm had none."""
        if self.settings.setdefault(S_SKIP, {}).pop(alarm_id, None) is None:
            return False
        self._changed()
        return True

    @callback
    def clear_skip(self, alarm_id: str) -> None:
        """An alarm changed: its skip is dropped (planned again by the caller)."""
        self.settings.setdefault(S_SKIP, {}).pop(alarm_id, None)

    # ----- an alarm's settings ---------------------------------------------

    def alarm_when(self, alarm: dict[str, Any]) -> dict[str, Any]:
        """The alarm's when, with the store's entity-backed values winning (#47)."""
        when = dict(alarm.get("when") or {})
        stored = self.hub.store.alarm_stored(self.subentry_id, alarm[ALARM_ID])
        if when.get("kind") == model.WHEN_CLOCK:
            when["time"] = stored.get(A_TIME) or when.get("time") or "07:00"
        elif when.get("kind") == model.WHEN_COUNTDOWN:
            minutes = stored.get(A_MINUTES)
            if isinstance(minutes, bool) or not isinstance(minutes, (int, float)) or minutes < 1:
                minutes = when.get("minutes") or 1
            when["minutes"] = int(minutes)
        else:
            when["trigger"] = stored.get(A_TRIGGER) or when.get("trigger")
            offset = stored.get(A_OFFSET, when.get("offset", 0))
            when["offset"] = int(offset) if isinstance(offset, (int, float)) and not isinstance(offset, bool) else 0
        return when

    def alarm_days(self, alarm: dict[str, Any]) -> frozenset[int]:
        """The weekdays the alarm rings on."""
        return engine.repeat_days(self.alarm_setting(alarm[ALARM_ID], A_REPEAT), alarm.get(ALARM_DAYS) or [])

    def _kept_trigger(self, alarm_id: str, chosen: Any) -> dict[str, Any] | None:
        """The trigger of an occurrence that started before its fire (first check done) and has
        not fired: it finishes on that trigger when the place changes (ARCHITECTURE.md "Places").
        Only while the alarm still chooses the same trigger and the fire is not long past."""
        occurrence = self.occurrence(alarm_id)
        if (
            not occurrence
            or occurrence.get("fired")
            or not occurrence.get("trigger")
            or occurrence.get("chosen") != chosen
        ):
            return None
        fire = dt_util.parse_datetime(str(occurrence.get("fire") or ""))
        if fire is None or fire < dt_util.now() - timedelta(minutes=CATCH_UP_MINUTES):
            return None
        return self.hub.triggers.get(occurrence["trigger"])

    def alarm_resolution(self, alarm: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
        """``(the trigger the alarm uses now, None)`` with the person's place applied, or
        ``(None, the held reason)`` (RULES.md 16); ``(None, None)``: a clock alarm or a trigger that is gone."""
        when = self.alarm_when(alarm)
        if when.get("kind") != model.WHEN_TRIGGER:
            return None, None
        kept = self._kept_trigger(alarm[ALARM_ID], when.get("trigger"))
        if kept is not None:
            return kept, None
        return self.hub.triggers.resolve(when.get("trigger"), self.setting(S_PLACE))

    def alarm_trigger(self, alarm: dict[str, Any]) -> dict[str, Any] | None:
        """The trigger the alarm uses now (the person's place applied; None when held)."""
        return self.alarm_resolution(alarm)[0]

    def _trigger_record(self, alarm_id: str) -> dict[str, Any]:
        """The trigger an occurrence starts on, kept in it (``trigger``) with the alarm's choice (``chosen``)."""
        alarm = self.alarm(alarm_id)
        if alarm is None:
            return {}
        when = self.alarm_when(alarm)
        trigger = self.alarm_trigger(alarm)
        if when.get("kind") != model.WHEN_TRIGGER or trigger is None:
            return {}
        return {"trigger": trigger["id"], "chosen": when.get("trigger")}

    def alarm_set(self, alarm_id: str | None) -> conditions.Check:
        """The alarm's ring check now (v0.5): the asleep entry of the person's place when the
        alarm asks for asleep, and its extra conditions. No such alarm (a test ring): the asleep
        entry and the default conditions."""
        alarm = self.alarm(alarm_id)
        if alarm is None:
            extra = [self.library_sets[i] for i in self.default_condition_ids if i in self.library_sets]
            return conditions.Check([self.asleep_set, *extra])
        parts = [self.asleep_set] if alarm.get("ring_asleep", True) is not False else []
        return conditions.Check([*parts, *self.extra_sets.get(alarm[ALARM_ID], [])])

    def person_defaults(self) -> dict[str, Any]:
        """What ``model.effective`` fills in where an alarm says None."""
        return {
            "ring_duration": self.setting(S_RING_DURATION),
            "snooze_on": self.setting(S_SNOOZE_ON) is not False,
            "snooze_minutes": self.setting(S_SNOOZE_MINUTES),
            "snooze_limit": self.setting(S_SNOOZE_LIMIT),
            "notify_every": self.setting(S_NOTIFY_EVERY),
            "condition_sets": self.condition_sets,
            "default_conditions": self.default_condition_ids,
            "devices": [d[DEV_ID] for d in self._ring_devices_enabled()],
            "actions": self.actions,
        }

    def effective(self, alarm: dict[str, Any] | None) -> dict[str, Any]:
        """The alarm's settings with the person's defaults filled in (a test: the defaults)."""
        return model.effective(alarm or model.new_alarm("", {"kind": model.WHEN_CLOCK, "time": "07:00"}), self.person_defaults())

    def _alarm_active(self, alarm_id: str) -> bool:
        return bool(self.setting(S_ALARMS_ON) is not False and self.alarm(alarm_id) and self.alarm_setting(alarm_id, A_ENABLED))

    def runs_allowed(self, alarm_id: str, occurrence: dict[str, Any] | None) -> bool:
        """The alarm's actions may run: it is switched on, or it is a once alarm that switched
        itself off at this occurrence's fire (its after-alarm actions still run)."""
        if self._alarm_active(alarm_id):
            return True
        return bool(
            self.setting(S_ALARMS_ON) is not False
            and self.alarm(alarm_id) is not None
            and isinstance(occurrence, dict)
            and occurrence.get("fired")
            and occurrence.get("once_off")
        )

    def is_event_alarm(self, alarm: dict[str, Any]) -> bool:
        """True when the alarm uses an event trigger (its runs before T run at T)."""
        trigger = self.alarm_trigger(alarm)
        return trigger is not None and trigger["kind"] == model.KIND_EVENT

    def alarm_runs(self, alarm: dict[str, Any], fire: datetime) -> list[actions.Run]:
        """The action runs of the alarm's occurrence at ``fire``."""
        chosen = self.effective(alarm)["actions"]
        if not chosen:
            return []
        start = self.countdown_started(alarm[ALARM_ID]) if self.is_countdown(alarm[ALARM_ID]) else None
        return actions.runs_for(chosen, alarm[ALARM_ID], fire, event=self.is_event_alarm(alarm), start=start)

    # ----- occurrences ------------------------------------------------------

    def occurrence(self, alarm_id: str) -> dict[str, Any] | None:
        """The alarm's stored occurrence (the current or the last one)."""
        found = (self.settings.get(S_OCCURRENCE) or {}).get(alarm_id)
        return found if isinstance(found, dict) else None

    @callback
    def occurrence_for(self, alarm_id: str, fire: datetime) -> dict[str, Any]:
        """The alarm's occurrence at ``fire``; a new one makes the first check now."""
        occurrences = self.settings.setdefault(S_OCCURRENCE, {})
        found = occurrences.get(alarm_id)
        if isinstance(found, dict) and found.get("fire") == fire.isoformat():
            found.setdefault("done", [])
            found.setdefault("frozen", {})
            return found
        created: dict[str, Any] = {"fire": fire.isoformat(), "first_check": dt_util.now().isoformat(), "gate": None, "frozen": {}, "done": []}
        created.update(self._trigger_record(alarm_id))
        occurrences[alarm_id] = created
        created["gate"] = self.alarm_asleep(alarm_id)[0]  # the first check (nothing frozen yet)
        return created

    def trigger_entities(self) -> set[str]:
        """Entities of the entity-time triggers that enabled alarms use (TriggerManager listens)."""
        if self._stopped:
            return set()
        found: set[str] = set()
        for alarm in self.alarms:
            if self._alarm_active(alarm[ALARM_ID]):
                trigger = self.alarm_trigger(alarm)
                if trigger is not None and trigger["kind"] == model.KIND_ENTITY_TIME:
                    found.add(trigger["entity"])
        return found

    def event_trigger_ids(self) -> set[str]:
        """Event triggers that enabled alarms use (TriggerManager attaches them)."""
        if self._stopped:
            return set()
        found: set[str] = set()
        for alarm in self.alarms:
            if self._alarm_active(alarm[ALARM_ID]):
                trigger = self.alarm_trigger(alarm)
                if trigger is not None and trigger["kind"] == model.KIND_EVENT:
                    found.add(trigger["id"])
        return found

    # ----- asleep -----------------------------------------------------------

    def _frozen(self, alarm_id: str | None) -> dict[str, bool] | None:
        """The frozen items of the alarm's occurrence while it lasts: before its fire, during its
        ring, and while after-alarm actions of it are still planned."""
        occurrence = self.occurrence(alarm_id or "")
        if occurrence is None:
            return None
        if occurrence.get("fired"):
            ring = self.ring
            ringing = ring is not None and ring.kind != KIND_TEST and ring.alarm == alarm_id
            pending = any(
                run.alarm_id == alarm_id and run.fire.isoformat() == occurrence.get("fire") for run in self.action_runs.values()
            )
            if not (ringing or pending):
                return None
        return occurrence.get("frozen")

    frozen_items = _frozen

    def alarm_asleep(self, alarm_id: str | None) -> tuple[bool, bool]:
        """(asleep, assumed) by the alarm's set now, with the occurrence's frozen items."""
        result = self.alarm_set(alarm_id).evaluate(self.hass, self._frozen(alarm_id))
        if result.unknown:
            return bool(self.setting(S_RING_UNKNOWN)), True
        return bool(result.value), False

    @callback
    def _default_changed(self, *_args: Any) -> None:
        self._update_asleep()

    @callback
    def _update_asleep(self) -> None:
        """The person's asleep sensor: the asleep entry of their place, except during a real ring.

        During a ring the ringing alarm's own set decides (the ring ends when it says awake), so
        the sensor stays on until then: a home's ringing script reads it (v0.1 contract) and
        stops when it turns off.
        """
        ring = self.ring
        if ring is not None and ring.kind != KIND_TEST:
            asleep, assumed = True, ring.assumed
        else:
            result = self.asleep_set.evaluate(self.hass)
            if result.unknown:
                asleep, assumed = bool(self.setting(S_RING_UNKNOWN)), True
            else:
                asleep, assumed = bool(result.value), False
        if (asleep, assumed) != (self.asleep, self.asleep_assumed):
            self.asleep, self.asleep_assumed = asleep, assumed
            self._notify()

    # ----- schedule ---------------------------------------------------------

    @callback
    def _cancel_timers(self) -> None:
        for unsub in self._timers:
            unsub()
        self._timers.clear()

    def _guarded(self, alarm_id: str, fire: datetime) -> bool:
        """The double-ring guard of entity-time alarms (#46), and a skipped ring (Skip next)."""
        if self._skips(alarm_id, fire):
            return True
        last = dt_util.parse_datetime(str((self.settings.get(S_LAST_FIRED) or {}).get(alarm_key(alarm_id)) or ""))
        if last is not None and last < fire <= last + timedelta(minutes=DOUBLE_RING_MINUTES):
            return True
        ring = self.ring
        if ring is not None and ring.alarm == alarm_id:
            until = ring.deadline or ring.started + timedelta(hours=RESTORE_INDEFINITE_HOURS)
            return fire <= until + timedelta(seconds=END_GRACE_SECONDS)
        return False

    def _next_entity_fire(
        self, alarm_id: str, now: datetime, value: datetime, offset: int, days: frozenset[int]
    ) -> engine.EntityFire | None:
        after = now
        for _ in range(16):
            found = engine.next_entity_time_fire(after, value, offset, days)
            if found is None or not self._guarded(alarm_id, found.fire):
                return found
            after = found.fire
        return None

    def _plan_entity_alarm(
        self, alarm: dict[str, Any], trigger: dict[str, Any], now: datetime, values: dict[str, Any]
    ) -> Planned | None:
        alarm_id = alarm[ALARM_ID]
        offset = self.alarm_when(alarm)["offset"]
        days = self.alarm_days(alarm)
        source = f"{trigger['entity']}|{trigger.get('attribute') or ''}"
        value = self.hub.triggers.value(trigger, now)
        new = self._next_entity_fire(alarm_id, now, value, offset, days) if value is not None else None
        fire: datetime | None = None
        base: datetime | None = None
        estimated = False
        previous = (self.settings.get(S_PLANNED_VALUE) or {}).get(alarm_id)
        if isinstance(previous, dict) and previous.get("source") == source:
            old_value = dt_util.parse_datetime(str(previous.get("value") or ""))
            if old_value is not None:
                kept = old_value + timedelta(minutes=offset)
                if (
                    kept.weekday() in days
                    and not self._guarded(alarm_id, kept)
                    and engine.keep_planned(now, kept, old_value, new.fire if new else None)
                ):
                    # The rollover rule: the entity moved to the next day's value; this fire stays.
                    fire, base = kept, old_value
        if fire is None and new is not None:
            fire, base, estimated = new.fire, new.value, new.estimated
        if fire is None or base is None:
            self.errors[alarm_id] = f"{trigger['entity']} has no time now"
            return None
        values[alarm_id] = {"source": source, "value": base.isoformat()}
        key = alarm_key(alarm_id)
        return Planned(key, fire, self.alarm_name(alarm), KIND_TRIGGER, alarm_id, self.hub.triggers.name(trigger), estimated)

    @callback
    def async_reschedule(self) -> None:
        """Work out each alarm's next fire and set the timers."""
        self._cancel_timers()
        if self._stopped:
            return
        now = dt_util.now()
        # Review 36a: a re-plan at or just after a fire time, before its timer ran (sun.sun moves
        # next_rising at sunrise from its own timer), must not drop that fire: it fires now.
        last = self.settings.setdefault(S_LAST_FIRED, {})
        due = [
            item
            for key, item in self.planned.items()
            if item.fire <= now
            and now - item.fire <= timedelta(minutes=CATCH_UP_MINUTES)
            and last.get(key) != item.fire.isoformat()
            and (key, item.fire.isoformat()) not in self._in_flight
        ]
        planned: dict[str, Planned] = {}
        values: dict[str, Any] = {}
        self.errors = {}
        self.held = {}
        pending = self.settings.setdefault(S_PENDING, {})
        known = {a[ALARM_ID] for a in self.alarms}
        details = self.settings.setdefault(S_PENDING_DETAIL, {})
        skips = self.settings.setdefault(S_SKIP, {})
        for records in (pending, details, self.settings.setdefault(S_OCCURRENCE, {}), skips):
            for alarm_id in [a for a in records if a not in known]:
                records.pop(alarm_id)  # the alarm was deleted
        for alarm_id in [a for a in skips if (s := self.skipped(a)) is None or now > s + timedelta(minutes=DOUBLE_RING_MINUTES)]:
            skips.pop(alarm_id)  # the skipped ring has passed
        for alarm_id in [a for a in details if a not in pending]:
            details.pop(alarm_id)  # its wait was dropped
        for alarm in self.alarms:
            alarm_id = alarm[ALARM_ID]
            key = alarm_key(alarm_id)
            if not self._alarm_active(alarm_id):
                pending.pop(alarm_id, None)
                continue
            when = self.alarm_when(alarm)
            if when.get("kind") == model.WHEN_CLOCK:
                at = engine.parse_time(when.get("time"))
                if at is None:
                    continue
                repeat, days = self.alarm_setting(alarm_id, A_REPEAT), alarm.get(ALARM_DAYS) or []
                fire = engine.next_clock_fire(now, at, repeat, days)
                for _ in range(8):  # Skip next: the ring after the skipped one
                    if fire is None or not self._skips(alarm_id, fire):
                        break
                    fire = engine.next_clock_fire(fire, at, repeat, days)
                if fire is not None:
                    planned[key] = Planned(key, fire, self.alarm_name(alarm), KIND_CLOCK, alarm_id)
                continue
            if when.get("kind") == model.WHEN_COUNTDOWN:
                ends = self.countdown_ends(alarm_id)
                if ends is None:
                    # On without an end (added on, restored, its kind changed): it starts now.
                    ends = self._start_countdown(alarm_id, now)
                fire = engine.next_countdown_fire(ends, now)
                if fire is not None:
                    planned[key] = Planned(key, fire, self.alarm_name(alarm), KIND_CLOCK, alarm_id)
                elif not any(k == key for k, _f in self._in_flight) and not any(d.key == key for d in due) and (
                    self._caught_up or ends < now - timedelta(minutes=CATCH_UP_MINUTES)
                ):
                    # Missed too long ago to ring (#10), or its end passed while it could not ring
                    # (the master switch was off; review 60a): it switches off.
                    self.hub.store.alarm(self.subentry_id, alarm_id)[A_ENABLED] = False
                    self._clear_countdown(alarm_id)
                    pending.pop(alarm_id, None)
                continue
            trigger, held = self.alarm_resolution(alarm)
            if held is not None:
                # Held (RULES.md 16): counts as off while the person is in this place.
                self.held[alarm_id] = held
                pending.pop(alarm_id, None)
                continue
            if trigger is None:
                self.errors[alarm_id] = f"no trigger {when.get('trigger')}"
                continue
            if trigger["kind"] == model.KIND_EVENT:
                waiting = dt_util.parse_datetime(str(pending.get(alarm_id) or ""))
                if waiting is None:
                    pending.pop(alarm_id, None)
                elif waiting > now:
                    planned[key] = Planned(key, waiting, self.alarm_name(alarm), KIND_TRIGGER, alarm_id, self.hub.triggers.name(trigger))
                elif waiting < now - timedelta(minutes=CATCH_UP_MINUTES):
                    pending.pop(alarm_id, None)  # too late to ring
                continue
            item = self._plan_entity_alarm(alarm, trigger, now, values)
            if item is not None:
                planned[key] = item

        self.planned = planned
        for item in planned.values():
            self._timers.append(async_track_point_in_time(self.hass, self._make_fire(item), item.fire))
        try:  # actions must never cost an alarm (RULES.md 8)
            runs, run_now = self._plan_runs(planned, now)
            self.action_runner.prune()
        except Exception:
            _LOGGER.exception("%s: the action runs could not be planned", self.name)
            runs, run_now = {}, []
        self.action_runs = runs
        for run in runs.values():
            self._timers.append(async_track_point_in_time(self.hass, self._make_run(run), run.at))
        for run in run_now:
            # Planned again after its time (a change, a reload, a restart): run once now.
            self.action_runner.start(run)
        for item in due:
            self.hub.entry.async_create_task(self.hass, self._async_fire(item), "wakeup due alarm")
        self.settings[S_PLANNED] = {
            **{key: item.fire.isoformat() for key, item in planned.items()},
            **{key: run.at.isoformat() for key, run in runs.items()},
        }
        self.settings[S_PLANNED_VALUE] = values
        self.hub.store.async_save()
        self.hub.triggers.async_update()
        self._notify()

    def _plan_runs(self, planned: dict[str, Planned], now: datetime) -> tuple[dict[str, actions.Run], list[actions.Run]]:
        """The action runs to plan (by run key) and those to run now.

        Before T: the runs of the next planned fire (an event alarm's run at T instead). After T:
        the runs of the occurrence that fired. A run whose time has passed runs now: before T
        while T is still ahead, after T within CATCH_UP_MINUTES; only once Home Assistant runs.
        An occurrence that started before its fire (first check done) follows T when T moves;
        an alarm switched off or deleted drops its occurrence that has not fired.
        """
        runs: dict[str, actions.Run] = {}
        run_now: list[actions.Run] = []
        occurrences = self.settings.setdefault(S_OCCURRENCE, {})
        running = self.hass.is_running
        catch_up = timedelta(minutes=CATCH_UP_MINUTES)
        for alarm in self.alarms:
            alarm_id = alarm[ALARM_ID]
            occurrence = self.occurrence(alarm_id)
            item = planned.get(alarm_key(alarm_id))
            if occurrence is not None and occurrence.get("fired"):
                fire = dt_util.parse_datetime(str(occurrence.get("fire")))
                if fire is not None and self.runs_allowed(alarm_id, occurrence):
                    for run in self.alarm_runs(alarm, fire):
                        if run.offset <= 0 or run.action_id in occurrence.get("done", []):
                            continue
                        if run.at > now:
                            runs[run.key] = run
                        elif running and now - run.at <= catch_up:
                            run_now.append(run)
            elif occurrence is not None:
                old = dt_util.parse_datetime(str(occurrence.get("fire")))
                if not self._alarm_active(alarm_id) or old is None:
                    occurrences.pop(alarm_id, None)
                    occurrence = None
                elif item is not None and old > now and old != item.fire:
                    if abs(item.fire - old) < timedelta(hours=MOVE_HOURS):
                        occurrence["fire"] = item.fire.isoformat()  # T moved: done and frozen are kept
                    else:
                        occurrences.pop(alarm_id, None)  # moved to another day: a new occurrence
                        occurrence = None
                elif old < now - catch_up:
                    occurrences.pop(alarm_id, None)  # never fired (stale)
                    occurrence = None
            if item is None or not self._alarm_active(alarm_id) or self.is_event_alarm(alarm):
                continue
            done = occurrence.get("done", []) if occurrence and occurrence.get("fire") == item.fire.isoformat() else []
            for run in self.alarm_runs(alarm, item.fire):
                if run.offset >= 0 or run.action_id in done:
                    continue
                if run.at > now:
                    runs[run.key] = run
                elif running and now < item.fire:
                    run_now.append(run)
        return runs, run_now

    def _make_run(self, run: actions.Run) -> Callable[[datetime], None]:
        @callback
        def _run(_now: datetime) -> None:
            if not self._stopped:
                self.action_runner.start(run)

        return _run

    async def async_resume_actions(self) -> None:
        """After a reload or restart: the stored ramps go on at the clock's progress."""
        await self.action_runner.async_resume()

    def next_alarm(self, keys: tuple[str, ...] | None = None) -> Planned | None:
        """The earliest planned alarm, optionally among some keys."""
        items = [p for k, p in self.planned.items() if keys is None or k in keys]
        return min(items, key=lambda p: p.fire) if items else None

    def _make_fire(self, item: Planned) -> Callable[[datetime], Any]:
        async def _fire(_now: datetime) -> None:
            await self._async_fire(item)

        return _fire

    @callback
    def async_event_fired(self, trigger_id: str, detail: str | None = None) -> None:
        """An event trigger fired: each enabled alarm on it whose day and window allow now waits out its offset.

        A timer trigger (v0.6): every finish rings, so the once-per-day-and-window rule is skipped;
        ``detail`` (the timer's name) is kept beside the wait and said by the ring."""
        if self._stopped:
            return
        now = dt_util.now()
        pending = self.settings.setdefault(S_PENDING, {})
        details = self.settings.setdefault(S_PENDING_DETAIL, {})
        last = self.settings.setdefault(S_LAST_FIRED, {})
        due: list[str] = []
        added = False
        for alarm in self.alarms:
            alarm_id = alarm[ALARM_ID]
            trigger = self.alarm_trigger(alarm)
            if trigger is None or trigger["id"] != trigger_id or not self._alarm_active(alarm_id):
                continue
            key = alarm_key(alarm_id)
            if (
                alarm_id in pending
                or (self.ring is not None and self.ring.alarm == alarm_id)
                or any(k == key for k, _fire in self._in_flight)
            ):
                continue  # a second firing while it waits, starts ringing or rings is ignored
            if now.weekday() not in self.alarm_days(alarm):
                continue
            start = window_start(now, alarm.get("window"))
            if start is None:
                continue
            previous = dt_util.parse_datetime(str(last.get(alarm_key(alarm_id)) or ""))
            if previous is not None and previous >= start and not model.is_timer_trigger(trigger):
                continue  # rings at most once per day and window (a flapping sensor); a timer every finish
            fire = now + timedelta(minutes=max(self.alarm_when(alarm)["offset"], 0))
            if previous is not None and fire <= previous:
                fire = previous + timedelta(microseconds=1)  # a fire time is rung once (S_LAST_FIRED)
            pending[alarm_id] = fire.isoformat()
            if detail:
                details[alarm_id] = detail
            else:
                details.pop(alarm_id, None)
            added = True
            _LOGGER.debug("%s: %s fired; %s rings at %s", self.name, trigger_id, alarm_id, fire)
            if fire <= now:
                due.append(alarm_id)
        if not added:
            return
        self.hub.store.async_save()
        self.async_reschedule()
        for alarm_id in due:
            alarm = self.alarm(alarm_id)
            if alarm is None:
                continue
            fire = dt_util.parse_datetime(str(pending.get(alarm_id) or "")) or now
            item = Planned(alarm_key(alarm_id), fire, self.alarm_name(alarm), KIND_TRIGGER, alarm_id)
            self.hub.entry.async_create_task(self.hass, self._async_fire(item), "wakeup event alarm")

    async def _async_fire(self, item: Planned) -> None:
        flight = (item.key, item.fire.isoformat())
        if self._stopped or flight in self._in_flight:
            return
        if (self.settings.get(S_LAST_FIRED) or {}).get(item.key) == flight[1]:
            return  # already rung for this fire
        self._in_flight.add(flight)
        self.firing = True
        try:
            await self._async_fire_item(item.key, item)
        finally:
            self._in_flight.discard(flight)
            self.firing = bool(self._in_flight)

    async def _async_refresh_sounds(self) -> None:
        """A sound deleted from the folder since the last look counts as random (#27); a slow
        media folder (a network share) must not delay the ring, so the last list is used then."""
        try:
            async with asyncio.timeout(SOUNDS_REFRESH_TIMEOUT):
                await self.hub.async_refresh_sounds(reload=False)
        except Exception:
            _LOGGER.warning("%s: the sounds folder could not be read in time; the last list is used", self.name)

    async def _async_fire_item(self, key: str, item: Planned) -> None:
        # Before the fire is recorded: if the entry reloads meanwhile, the new controller
        # catches this alarm up (async_catch_up), so nothing is lost.
        await self._async_refresh_sounds()
        if self._stopped:
            return
        alarm = self.alarm(item.alarm_id)
        if alarm is None or not self._alarm_active(item.alarm_id):
            return  # deleted or switched off meanwhile
        if self.is_countdown(item.alarm_id) and self.countdown_ends(item.alarm_id) != item.fire:
            return  # switched off and on again (a new end) or extended meanwhile (review 60a)
        self.settings.setdefault(S_LAST_FIRED, {})[key] = item.fire.isoformat()
        self.settings.setdefault(S_PENDING, {}).pop(item.alarm_id, None)
        detail = self.settings.setdefault(S_PENDING_DETAIL, {}).pop(item.alarm_id, None)
        self._after_ring(item.alarm_id)
        self.hub.store.async_save()
        await self._async_occur(alarm, item.fire, detail)
        if not self._stopped:
            self.async_reschedule()

    async def _async_occur(self, alarm: dict[str, Any], fire: datetime, detail: str | None = None) -> None:
        """At T: the first check (unless an earlier one of this occurrence was made), then the ring
        (``detail``: a timer trigger's name, said by the ring)."""
        alarm_id = alarm[ALARM_ID]
        occurrences = self.settings.setdefault(S_OCCURRENCE, {})
        occurrence = occurrences.get(alarm_id)
        if not (isinstance(occurrence, dict) and occurrence.get("fire") == fire.isoformat()):
            occurrence = {"fire": fire.isoformat(), "first_check": None, "gate": None, "frozen": {}, "done": []}
            occurrence.update(self._trigger_record(alarm_id))
            occurrences[alarm_id] = occurrence
        occurrence.setdefault("done", [])
        occurrence.setdefault("frozen", {})
        asleep, assumed = self.alarm_asleep(alarm_id)
        now = dt_util.now()
        if occurrence.get("first_check") is None:
            occurrence["first_check"] = now.isoformat()
            occurrence["gate"] = asleep
        occurrence["rang"] = False
        occurrence["fired"] = True
        # A once alarm switched itself off at this fire: its after-alarm actions still run.
        occurrence["once_off"] = self.is_once(alarm_id) and not self.alarm_setting(alarm_id, A_ENABLED)
        self.hub.store.async_save()
        # Actions at T run first (each in its own task: none can delay or stop the ring), on the
        # same check; a run before T not made yet (missed while stopped) runs now within
        # CATCH_UP_MINUTES. What they change is frozen before they run.
        try:
            runs = self.alarm_runs(alarm, fire)
        except Exception:
            _LOGGER.exception("%s: the actions of %s could not be read", self.name, alarm_id)
            runs = []
        for run in runs:
            if run.at_fire:
                self.action_runner.start(run, asleep=asleep, occurrence=occurrence)
            elif run.offset < 0 and run.action_id not in occurrence["done"]:
                if now - run.at <= timedelta(minutes=CATCH_UP_MINUTES):
                    self.action_runner.start(run, asleep=asleep, occurrence=occurrence)
                else:
                    self.action_runner.skip(run, occurrence, "missed")
        name = self.alarm_name(alarm)
        if not asleep:
            _LOGGER.info("%s: %s alarm not rung, the alarm's conditions say awake", self.name, name)
            return
        # As the planner says (Planned.kind): only a trigger alarm is "trigger"; a clock alarm and a
        # countdown are "clock" (v0.6.0, the owner's "fix kind").
        kind = KIND_TRIGGER if (alarm.get("when") or {}).get("kind") == model.WHEN_TRIGGER else KIND_CLOCK
        rang = await self.async_ring(
            name, kind, self.alarm_setting(alarm_id, A_SOUND), alarm_id=alarm_id, assumed=assumed, detail=detail
        )
        occurrence["rang"] = rang
        self.hub.store.async_save()

    @callback
    def _after_ring(self, alarm_id: str) -> None:
        if self.alarm(alarm_id) is not None and self.is_once(alarm_id):
            self.hub.store.alarm(self.subentry_id, alarm_id)[A_ENABLED] = False
            if self.is_countdown(alarm_id):
                self._clear_countdown(alarm_id)

    # ----- ringing ----------------------------------------------------------------

    @property
    def alarm_state(self) -> str:
        """idle, ringing or snoozed."""
        if self.ring is None:
            return STATE_IDLE
        return STATE_SNOOZED if self.ring.snoozed_until else STATE_RINGING

    def _ring_devices_enabled(self) -> list[dict[str, Any]]:
        return [d for d in self.ring_devices if self.map_value(S_RING_ON, device_ref(d), True)]

    def device_volume(self, ref: str) -> float | None:
        """A ring device's volume: the dashboard's value, else the one set in Reconfigure."""
        volume = self.map_value("volume", ref, None)
        if volume is None:
            device = next((d for d in self.ring_devices if device_ref(d) == ref), {})
            volume = device.get(DEV_VOLUME)
        return float(volume) if volume not in (None, "") else None

    def person_pool(self) -> list[str]:
        """The sounds switched on for this person."""
        return [s for s in self.hub.sounds if self.map_value(S_SOUND_ON, s, True)]

    def device_plans(
        self,
        alarm_sound: str | None,
        only_device: str | None = None,
        devices: list[dict[str, Any]] | None = None,
        alarm_id: str | None = None,
    ) -> list[ringer.DevicePlan]:
        """The devices of a ring with their sounds, volume and repeat.

        ``devices``: an alarm's own list [{device, sound, volume}] (None: the person's enabled
        devices); a test of one device rings that device, even if it is off. A device's own
        sound in the alarm comes before the alarm's sound and v0.2's resolution.
        A phone's Notify again (v0.6.1): the alarm's own choice, else the device's set repeat,
        else the person's default.
        """
        alarm = self.alarm(alarm_id) if alarm_id else None
        notify_own = alarm.get("notify_every") if alarm is not None else None
        notify_default = model.person_notify_every(self.setting(S_NOTIFY_EVERY))
        known = self.hub.sounds
        if alarm_sound not in known:  # random, or a sound removed from the hub
            alarm_sound = None
        chosen: list[tuple[dict[str, Any], str | None, float | None]]
        if only_device is not None:
            chosen = [(d, None, None) for d in self.ring_devices if d.get(DEV_ID) == only_device]
        elif devices is not None:
            by_id = {d[DEV_ID]: d for d in self._ring_devices_enabled()}
            chosen = [
                (by_id[item["device"]], item.get("sound"), item.get("volume"))
                for item in devices
                if isinstance(item, dict) and item.get("device") in by_id
            ]
        else:
            chosen = [(d, None, None) for d in self._ring_devices_enabled()]
        plans = []
        for device, own_sound, own_volume in chosen:
            ref = device_ref(device)
            alexa_sound = device.get(DEV_WAY) == ways.WAY_ALEXA and device.get(DEV_ALEXA_TYPE) == ways.ALEXA_SOUND
            if own_sound == SOUND_RANDOM or (own_sound and own_sound not in known and not alexa_sound):
                own_sound = None
            device_sound = self.map_value(S_RING_SOUND, ref, SOUND_RANDOM)
            sounds = engine.resolve_sounds(
                own_sound or alarm_sound,
                device_sound if device_sound in known else None,
                device.get(DEV_SOUNDS) or [],  # may hold sounds only this device has
                self.person_pool(),
                self.hub.sounds,
            )
            repeat = device.get(DEV_REPEAT)
            plans.append(
                ringer.DevicePlan(
                    device=device,
                    ref=ref,
                    sounds=sounds,
                    volume=float(own_volume) if own_volume is not None else self.device_volume(ref),
                    repeat=int(repeat) if repeat not in (None, "", 0) else 0,
                    notify_own=notify_own,
                    notify_default=notify_default,
                )
            )
        return plans

    def script_variables(self, run: engine.RingRun, duration: int) -> dict[str, Any]:
        """The v0.1 ringing-script variables for one run of script devices."""
        ring = self.ring
        assert ring is not None
        is_test = ring.kind == KIND_TEST
        ringing_entity = self.entity_ids.get("ringing")
        variables: dict[str, Any] = {
            "person": self.person,
            "ring_id": ring.ring_id,
            "ringing_entity": ringing_entity,
            "asleep_entity": ringing_entity if is_test else self.entity_ids.get("asleep"),
            "ring_devices": list(run.devices),
            "duration_minutes": duration,
            "title": ring.name,
            "snooze_minutes": ring.snooze_minutes if ring.snooze_on else 0,
            "snooze_limit": ring.snooze_limit if ring.snooze_on else 0,
        }
        if run.sounds:
            variables["sounds"] = list(run.sounds)
        if run.volume is not None:
            variables["volume"] = run.volume
        if run.repeat_seconds is not None:
            variables["repeat_every"] = run.repeat_seconds
        if self.ringing_flag:
            variables["ringing_flag"] = self.ringing_flag
        if self.snooze_timer:
            variables["snooze_timer"] = self.snooze_timer
        return variables

    async def async_ring(
        self,
        name: str,
        kind: str,
        alarm_sound: str | None = None,
        *,
        alarm_id: str | None = None,
        only_device: str | None = None,
        assumed: bool = False,
        detail: str | None = None,
    ) -> bool:
        """Start ringing now. Returns True when it rang.

        A real alarm's caller has checked its conditions (asleep); a test always rings.
        ``only_device`` (a ring device id, tests only) rings that one device, even if it is off.
        """
        async with self._ring_lock:
            return await self._async_ring(
                name, kind, alarm_sound, alarm_id, only_device if kind == KIND_TEST else None, assumed, detail
            )

    async def _async_ring(
        self,
        name: str,
        kind: str,
        alarm_sound: str | None,
        alarm_id: str | None,
        only_device: str | None,
        assumed: bool,
        detail: str | None = None,
    ) -> bool:
        if self._stopped:
            return False
        is_test = kind == KIND_TEST
        if is_test and self.ring is not None and self.ring.kind != KIND_TEST:
            _LOGGER.info("%s: test ignored, a real alarm is ringing", self.name)
            return False
        alarm = None if is_test else self.alarm(alarm_id)
        settings = self.effective(alarm)
        devices = alarm.get("devices") if alarm is not None else None
        plans = self.device_plans(alarm_sound, only_device, devices, alarm_id if not is_test else None)
        if not plans:
            message = f"Nothing could ring for {self.name}'s {name} alarm: every device is off."
            _LOGGER.warning(message)
            persistent_notification.async_create(
                self.hass, message, title="Wake-up", notification_id=f"wakeup_nothing_rang_{self.subentry_id}"
            )
            return False

        if self.ring is not None:
            # A newer alarm replaces the ring. The old ring is detached at once (Stop and Snooze
            # no longer reach it), then its loop ends quietly (the Android notification is
            # cleared) before the new ring sends anything under the same tag.
            old = self.ring
            loop = self.ring_loop
            self._clear_ring_timers()
            self._unwatch_ring()
            self.ring = None
            self.ring_loop = None
            self.last_end_reason = END_SUPERSEDED
            self.hass.bus.async_fire(
                EVENT_RING_ENDED, {"person": self.person, "ring_id": old.ring_id, "reason": END_SUPERSEDED}
            )
            if loop is not None:
                loop.mark_ended()
                await loop.async_end(END_SUPERSEDED, 0)
            if self._stopped:
                # Unloaded meanwhile: the store still holds the old ring, so the reload rings it.
                return False
            if not is_test:
                asleep, assumed = self.alarm_asleep(alarm_id)
                if not asleep:
                    self._ring_changed()  # woke up while the old ring ended: nothing new rings
                    return False
        now = dt_util.now()
        if is_test:
            duration = TEST_DURATION_MINUTES
        else:
            minutes = settings["ring_minutes"]
            duration = 0 if minutes == model.INDEFINITE else int(minutes)
            if duration == 0 and assumed:
                duration = ASSUMED_ASLEEP_MAX_MINUTES  # #6: Indefinite counts as 60 when assumed
        snooze = settings["snooze"]
        self.ring = RingState(
            ring_id=uuid.uuid4().hex[:12],
            name=name,
            kind=kind,
            started=now,
            deadline=now + timedelta(minutes=duration) if duration else None,
            snooze_limit=int(snooze.get("count") or 0),
            snooze_minutes=int(snooze.get("minutes") or 0),
            alarm_sound=alarm_sound,
            only_device=only_device,
            alarm=alarm_id if not is_test else None,
            devices=[dict(d) for d in devices] if devices is not None else None,
            snooze_on=bool(snooze.get("enabled", True)),
            assumed=assumed and not is_test,
            detail=detail if not is_test else None,
        )
        self.last_end_reason = None
        self._arm_deadline()
        self._ring_changed()
        self._watch_ring()
        trigger = None
        if alarm is not None:
            # The trigger this occurrence rang on (kept in it), else the one the alarm uses now.
            kept = (self.occurrence(alarm[ALARM_ID]) or {}).get("trigger")
            trigger = self.hub.triggers.get(kept) if kept else self.alarm_trigger(alarm)
        self.hass.bus.async_fire(
            EVENT_ALARM,
            {
                "person": self.person,
                "alarm": name,
                "alarm_id": alarm_id if not is_test else None,
                "kind": kind,
                "trigger": self.hub.triggers.name(trigger) if trigger else None,
                "detail": self.ring.detail,
                "ring_id": self.ring.ring_id,
            },
        )
        await self._start_loop(plans, duration)
        return True

    async def _start_loop(self, plans: list[ringer.DevicePlan], duration: int) -> None:
        """A new ring loop for the current ring: resolve the devices, send the first round."""
        ring = self.ring
        if ring is None or self._stopped:
            return
        loop = ringer.RingLoop(self, ring.ring_id)
        self.ring_loop = loop
        self.ring_results = {}
        await loop.async_prepare(plans)
        if self.ring_loop is not loop:
            return  # stopped or replaced while resolving
        await loop.async_start(duration)

    async def async_resume_ring(self) -> None:
        """After a reload or restart: ring again for a restored ring.

        A restart ends the script runs; a reload makes the entities unavailable for a moment,
        which ends a run that reads them. Either way a new loop starts under a fresh ring_id,
        so a script run that did survive sees the change and ends quietly.
        """
        ring = self.ring
        if ring is None or self._stopped or self.ring_loop is not None:
            return
        if ring.snoozed_until is not None:
            ring.needs_loop = True  # started when the snooze ends
            return
        await self._resume_loop()

    async def _resume_loop(self) -> None:
        ring = self.ring
        if ring is None or self._stopped:
            return
        ring.needs_loop = False
        duration = 0
        if ring.deadline is not None:
            left = (ring.deadline - dt_util.now()).total_seconds()
            if left <= 0:
                return
            duration = max(math.ceil(left / 60), 1)
        ring.ring_id = uuid.uuid4().hex[:12]
        self._arm_deadline()
        self._ring_changed()
        _LOGGER.warning("%s: the %s alarm was ringing before a reload or restart; ringing again", self.name, ring.name)
        await self._start_loop(self.device_plans(ring.alarm_sound, ring.only_device, ring.devices, ring.alarm), duration)

    @callback
    def _restore_ring(self) -> None:
        stored = self.settings.get(S_RING)
        ring = RingState.from_dict(stored) if isinstance(stored, dict) else None
        if ring is None:
            return
        now = dt_util.now()
        if ring.deadline is not None:
            alive = now < ring.deadline + timedelta(seconds=END_GRACE_SECONDS)
        else:
            alive = now < ring.started + timedelta(hours=RESTORE_INDEFINITE_HOURS)
        if not alive:
            self.settings[S_RING] = None
            if ring.kind != KIND_TEST:
                self.action_runner.stop_for_ring(ring.alarm, now)  # it ended while Home Assistant was stopped
            self.hub.store.async_save()
            return
        if ring.snoozed_until is not None and ring.snoozed_until <= now:
            ring.snoozed_until = None
        self.ring = ring
        self._arm_deadline()

    # ----- the awake check during a ring (#11) ------------------------------------

    @callback
    def _unwatch_ring(self) -> None:
        for unsub in self._ring_watch:
            unsub()
        self._ring_watch.clear()

    @callback
    def _watch_ring(self) -> None:
        """During a real ring the alarm's set (frozen items kept) is checked on every change of
        its entities and every 60 s; awake (a known false) ends the ring. Unknown keeps it going:
        a restart or a sensor dropout must not silence an alarm."""
        self._unwatch_ring()
        ring = self.ring
        if ring is None or ring.kind == KIND_TEST or self._stopped:
            return
        compiled = self.alarm_set(ring.alarm)
        if entities := compiled.entities:
            self._ring_watch.append(async_track_state_change_event(self.hass, sorted(entities), self._check_awake))
        if compiled.needs_polling:
            self._ring_watch.append(
                async_track_time_interval(self.hass, self._check_awake, timedelta(seconds=AWAKE_CHECK_SECONDS))
            )

    @callback
    def _check_awake(self, *_args: Any) -> None:
        ring = self.ring
        if ring is None or ring.kind == KIND_TEST:
            return
        result = self.alarm_set(ring.alarm).evaluate(self.hass, self._frozen(ring.alarm))
        if result.value is False:
            self._end_ring(END_AWAKE)

    @callback
    def _ring_changed(self) -> None:
        """Store the ring (or its end) and update the entities."""
        self.settings[S_RING] = self.ring.as_dict() if self.ring else None
        self.hub.store.async_save()
        self._update_asleep()
        self._notify()

    ring_changed = _ring_changed

    @callback
    def _arm_deadline(self) -> None:
        ring = self.ring
        if ring is None:
            return
        for unsub in ring.unsubs:
            unsub()
        ring.unsubs.clear()
        if ring.deadline is not None:
            end_at = ring.deadline + timedelta(seconds=END_GRACE_SECONDS)
            ring_id = ring.ring_id

            @callback
            def _deadline(_now: datetime) -> None:
                if self.ring and self.ring.ring_id == ring_id:
                    self._end_ring(END_DURATION)

            ring.unsubs.append(async_track_point_in_time(self.hass, _deadline, end_at))
        if ring.snoozed_until is not None:
            ring_id = ring.ring_id

            @callback
            def _unsnooze(_now: datetime) -> None:
                if not (self.ring and self.ring.ring_id == ring_id):
                    return
                self.ring.snoozed_until = None
                self._ring_changed()
                loop = self.ring_loop
                job = self._resume_loop() if self.ring.needs_loop or loop is None else loop.async_resume()
                self.hub.entry.async_create_task(self.hass, job, "wakeup snooze ended")

            ring.unsubs.append(async_track_point_in_time(self.hass, _unsnooze, ring.snoozed_until))

    @callback
    def _clear_ring_timers(self) -> None:
        if self.ring:
            for unsub in self.ring.unsubs:
                unsub()
            self.ring.unsubs.clear()

    @callback
    def _end_ring(self, reason: str) -> None:
        ring = self.ring
        loop = self.ring_loop
        self.ring_loop = None
        self._clear_ring_timers()
        self._unwatch_ring()
        self.ring = None
        self.last_end_reason = reason
        self._ring_changed()
        if ring is not None:
            self.hass.bus.async_fire(
                EVENT_RING_ENDED, {"person": self.person, "ring_id": ring.ring_id, "reason": reason}
            )
            if loop is not None:
                loop.mark_ended()  # nothing rings from now on, before the end task runs
                minutes = max(round((dt_util.now() - ring.started).total_seconds() / 60), 1)
                self.hub.entry.async_create_task(self.hass, loop.async_end(reason, minutes), "wakeup ring end")
            if ring.kind != KIND_TEST:
                # After the loop's end: nothing here may keep a ring going. A ramp stops where it is.
                self.action_runner.stop_for_ring(ring.alarm, dt_util.now())

    @callback
    def async_stop(self, *, from_event: bool = False) -> bool:
        """Stop the ringing alarm (clears the ring ID). Returns True when one was ringing."""
        if self.ring is None:
            return False
        self._end_ring(END_STOPPED)
        if not from_event:
            self.hass.bus.async_fire(EVENT_STOP, {"person": self.person, EVENT_SOURCE: SOURCE_SELF})
        return True

    def snooze_refusal(self) -> str | None:
        """Why a snooze would be refused now (None: it is allowed)."""
        ring = self.ring
        if ring is None:
            return "nothing is ringing"
        if ring.snoozed_until is not None:
            return "already snoozed"
        if not ring.snooze_on:
            return "snooze is off for this alarm"
        if ring.snoozes_left <= 0:
            return "no snoozes left"
        return None

    @callback
    def async_snooze(self, *, from_event: bool = False) -> bool:
        """Snooze the ringing alarm if its snooze is on and snoozes are left. Returns True when it snoozed.

        A refused snooze (snooze off, or none left) leaves the ring going (#33).
        """
        refusal = self.snooze_refusal()
        ring = self.ring
        if refusal is not None or ring is None:
            if ring is not None:
                _LOGGER.info("%s: snooze refused (%s); the alarm keeps ringing", self.name, refusal)
            return False
        minutes = ring.snooze_minutes
        ring.snoozes += 1
        ring.snoozed_until = dt_util.now() + timedelta(minutes=minutes)
        if ring.deadline is not None:
            ring.deadline += timedelta(minutes=minutes)
        self._arm_deadline()
        self._ring_changed()
        if self.ring_loop is not None:
            self.ring_loop.pause()  # nothing rings from now on, before the snooze task runs
            until = dt_util.as_local(ring.snoozed_until).strftime("%H:%M")
            self.hub.entry.async_create_task(
                self.hass, self.ring_loop.async_snooze(until, ring.snoozes_left), "wakeup snooze"
            )
        if not from_event:
            self.hass.bus.async_fire(EVENT_SNOOZE, {"person": self.person, EVENT_SOURCE: SOURCE_SELF})
        return True

    # ----- helpers for entities ------------------------------------------------------

    def device_key(self, ref: str) -> str:
        """Key part for a ring device (entity or device ID)."""
        return item_slug(ref)

    def ringing_attributes(self) -> dict[str, Any]:
        """Attributes of the ringing binary sensor (the script reads ring_id)."""
        ring = self.ring
        if ring is None:
            return {"last_end_reason": self.last_end_reason}
        return {
            "ring_id": ring.ring_id,
            "alarm": ring.name,
            "alarm_id": ring.alarm,
            "kind": ring.kind,
            "detail": ring.detail,
            "started": ring.started.isoformat(),
            "deadline": ring.deadline.isoformat() if ring.deadline else None,
            "snoozes": ring.snoozes,
            "snooze_limit": ring.snooze_limit,
            "snoozes_left": ring.snoozes_left,
            "snoozed_until": ring.snoozed_until.isoformat() if ring.snoozed_until else None,
        }

