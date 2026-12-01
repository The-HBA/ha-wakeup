"""One person's alarms: schedule, asleep state, ringing, stop and snooze."""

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
from homeassistant.components.zone import in_zone
from homeassistant.config_entries import ConfigSubentry
from homeassistant.const import ATTR_LATITUDE, ATTR_LONGITUDE, STATE_HOME
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_point_in_time, async_track_state_change_event
from homeassistant.helpers.target import TargetSelection, async_extract_referenced_entity_ids
from homeassistant.util import dt as dt_util, slugify

from . import engine, fade, ringer, targets as target_lookup, ways
from .const import (
    A_ENABLED,
    A_REPEAT,
    A_SOUND,
    A_TIME,
    ALARM_DAYS,
    ALARM_ID,
    ALARM_NAME,
    ASLEEP_ANY,
    ASSUMED_ASLEEP_MAX_MINUTES,
    CATCH_UP_MINUTES,
    CONF_ALARMS,
    CONF_ASLEEP_MODE,
    CONF_ASLEEP_SENSORS,
    CONF_PERSON,
    CONF_RING_DEVICES,
    CONF_RINGING_FLAG,
    CONF_SNOOZE_TIMER,
    CONF_WAKE_GROUPS,
    DEV_ENTITY,
    DEV_ID,
    DEV_REPEAT,
    DEV_SOUNDS,
    DEV_VOLUME,
    DEV_WAY,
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
    GRP_BRIGHTNESS,
    GRP_FADE,
    GRP_ID,
    GRP_KELVIN,
    GRP_LIGHT_AREAS,
    GRP_LIGHTS,
    GRP_NAME,
    GRP_ONLY_WHEN,
    GRP_SCRIPT,
    GRP_TRANSITION,
    GRP_TURN_OFF,
    GRP_WAY,
    GRP_WAY_LIGHTS,
    GRP_WAY_SCRIPT,
    INACTIVE_STATES,
    KIND_CLOCK,
    KIND_PRAYER,
    KIND_TEST,
    RESTORE_INDEFINITE_HOURS,
    S_CITY,
    S_CLOCK_ON,
    S_FADE,
    S_LAST_FIRED,
    S_LIGHTS_DONE,
    S_LIGHTS_LEAD,
    S_OFFSET_DHUHR,
    S_OFFSET_FAJR,
    S_OFFSET_JUMMAH,
    S_PLANNED,
    S_PRAYER_DHUHR,
    S_PRAYER_FAJR,
    S_PRAYER_JUMMAH,
    S_PRAYER_ON,
    S_RING,
    S_RING_DURATION,
    S_RING_ON,
    S_RING_SOUND,
    S_RING_UNKNOWN,
    S_SNOOZE_LIMIT,
    S_SNOOZE_MINUTES,
    S_SOUND_ON,
    S_USE_SENSOR,
    S_WAKE_ON,
    SOUND_RANDOM,
    SOURCE_PRAYER_DHUHR,
    SOURCE_PRAYER_FAJR,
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


@dataclass
class Planned:
    """A planned alarm."""

    key: str
    fire: datetime
    name: str
    kind: str
    prayer: str | None = None
    alarm_id: str | None = None
    estimated: bool = False


@dataclass
class RingState:
    """The alarm that is ringing now."""

    ring_id: str
    name: str
    kind: str
    prayer: str | None
    started: datetime
    deadline: datetime | None
    snooze_limit: int
    snooze_minutes: int
    snoozes: int = 0
    snoozed_until: datetime | None = None
    alarm_sound: str | None = None
    targets_ok: int = 0
    # A test ring of one ring device (its id); None: every enabled device.
    only_device: str | None = None
    # Media volumes before the ring {entity: level}, set back when it ends (also after a reload).
    volumes: dict[str, float] = field(default_factory=dict)
    # Restored while snoozed: the ring loop starts when the snooze ends.
    needs_loop: bool = False
    unsubs: list[CALLBACK_TYPE] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """What is stored, so a reload or restart keeps the ring."""
        return {
            "ring_id": self.ring_id,
            "name": self.name,
            "kind": self.kind,
            "prayer": self.prayer,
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
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RingState | None:
        """Read a stored ring; None when it cannot be read."""
        try:
            started = dt_util.parse_datetime(data["started"])
            deadline = dt_util.parse_datetime(data["deadline"]) if data.get("deadline") else None
            snoozed = dt_util.parse_datetime(data["snoozed_until"]) if data.get("snoozed_until") else None
            if started is None:
                return None
            return cls(
                ring_id=str(data["ring_id"]),
                name=str(data["name"]),
                kind=str(data["kind"]),
                prayer=data.get("prayer"),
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
            )
        except (KeyError, TypeError, ValueError):
            return None

    @property
    def snoozes_left(self) -> int:
        """Snoozes still allowed."""
        if self.snooze_minutes <= 0:
            return 0
        return max(self.snooze_limit - self.snoozes, 0)


def item_slug(value: str) -> str:
    """A stable key part for an entity ID or sound name."""
    return slugify(value) or "item"


device_ref = target_lookup.device_ref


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
        self.asleep_sensors: list[str] = list(data.get(CONF_ASLEEP_SENSORS) or [])
        self.asleep_mode: str = data.get(CONF_ASLEEP_MODE) or ASLEEP_ANY
        devices = [dict(d) for d in data.get(CONF_RING_DEVICES) or [] if device_ref(d)]
        if not devices:  # no device chosen: the person's phones
            devices = [{DEV_ENTITY: self.person, DEV_WAY: ways.WAY_PHONE}]
        for device in devices:
            device.setdefault(DEV_ID, item_slug(device_ref(device)))
            if not device.get(DEV_WAY):
                device[DEV_WAY] = target_lookup.default_way_for(hass, device)
        self.ring_devices: list[dict[str, Any]] = devices
        self.wake_groups: list[dict[str, Any]] = [dict(g) for g in data.get(CONF_WAKE_GROUPS) or []]
        self.alarms: list[dict[str, Any]] = [dict(a) for a in data.get(CONF_ALARMS) or []]
        self.ringing_flag: str | None = data.get(CONF_RINGING_FLAG) or None
        self.snooze_timer: str | None = data.get(CONF_SNOOZE_TIMER) or None
        self.settings = hub.store.person(self.subentry_id)

        self.asleep = True
        self.asleep_assumed = True
        self.ring: RingState | None = None
        self.firing = False  # an alarm is being fired (before its ring exists)
        self.ring_loop: ringer.RingLoop | None = None
        # Sunrise fades going on, by wake group ID (stored under S_FADE to survive a restart).
        self.fades: dict[str, fade.FadeRun] = {}
        # One ring starts at a time: a second alarm in the same minute waits, then supersedes.
        self._ring_lock = asyncio.Lock()
        # Per ring device of the current (or last) ring: label, way, result, rang.
        self.ring_results: dict[str, dict[str, Any]] = {}
        self.last_end_reason: str | None = None
        self.planned: dict[str, Planned] = {}
        self.entity_ids: dict[str, str] = {}
        self._timers: list[CALLBACK_TYPE] = []
        self._unsubs: list[CALLBACK_TYPE] = []
        self._listeners: set[Callable[[], None]] = set()
        self._stopped = False

    # ----- identity -------------------------------------------------------

    @property
    def name(self) -> str:
        """The person's name."""
        state = self.hass.states.get(self.person)
        if state and state.name:
            return state.name
        return self.subentry.title

    def alarm_name(self, alarm: dict[str, Any]) -> str:
        """The clock alarm's name, following a rename of its switch in the UI."""
        entity_id = self.entity_ids.get(f"alarm_{alarm[ALARM_ID]}")
        if entity_id:
            entry = er.async_get(self.hass).async_get(entity_id)
            if entry and entry.name:
                return entry.name
        return alarm.get(ALARM_NAME) or "Alarm"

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
        """Restore a ring that was going on, track the asleep sensors, plan the alarms."""
        self._restore_ring()
        if self.asleep_sensors:
            self._unsubs.append(
                async_track_state_change_event(self.hass, self.asleep_sensors, self._asleep_changed)
            )
        self._update_asleep()
        self.async_reschedule()

    @callback
    def async_stop_controller(self) -> None:
        """Cancel everything (unload)."""
        self._stopped = True
        self._cancel_timers()
        if self.ring_loop:
            self.ring_loop.async_cancel()
            self.ring_loop = None
        for run in self.fades.values():
            run.stop()  # the store keeps them: the reload or restart resumes them
        self.fades.clear()
        if self.ring:
            for unsub in self.ring.unsubs:
                unsub()
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        self._listeners.clear()

    async def async_catch_up(self, previous: dict[str, str]) -> None:
        """Ring once for an alarm missed by at most CATCH_UP_MINUTES while stopped."""
        now = dt_util.now()
        last = self.settings.setdefault(S_LAST_FIRED, {})
        missed: list[tuple[datetime, str]] = []
        for key, iso in previous.items():
            when = dt_util.parse_datetime(iso)
            if when is None or last.get(key) == iso:
                continue
            if now - timedelta(minutes=CATCH_UP_MINUTES) <= when <= now and self._source_active(key):
                missed.append((when, key))
            elif when <= now and key.startswith("alarm:"):
                # Missed too long ago to ring: a once alarm must not ring a day late.
                last[key] = iso
                self._after_clock_ring(key.split(":", 1)[1])
        if not missed:
            self.hub.store.async_save()
            self.async_reschedule()  # a once alarm may have switched off
            return
        when, key = max(missed)
        for _, other in missed:
            last[other] = previous[other]
            if other.startswith("alarm:"):
                self._after_clock_ring(other.split(":", 1)[1])
        self.hub.store.async_save()
        name, kind, prayer, alarm_id = self._describe(key)
        _LOGGER.warning(
            "%s: ringing the %s alarm missed at %s while Home Assistant was stopped", self.name, name, when
        )
        sound = self.alarm_setting(alarm_id, A_SOUND) if alarm_id else None
        await self.async_ring(name, kind, prayer, sound)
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
            if not value and self.asleep_assumed and self.ring and self.ring.kind != KIND_TEST:
                self._end_ring(END_AWAKE)  # the person chose: unknown is not asleep
            self._update_asleep()
        self._changed()

    @callback
    def async_set_map(self, key: str, item: str, value: Any) -> None:
        """Change one item of a dashboard map (use_sensor, ring_on, sound_on...)."""
        self.settings.setdefault(key, {})[item] = value
        if key == S_USE_SENSOR:
            self._update_asleep()
        self._changed()

    def map_value(self, key: str, item: str, default: Any) -> Any:
        """One item of a dashboard map."""
        return self.settings.get(key, {}).get(item, default)

    def alarm_setting(self, alarm_id: str, key: str) -> Any:
        """A clock alarm's dashboard value."""
        return self.hub.store.alarm_values(self.subentry_id, alarm_id)[key]

    @callback
    def async_set_alarm(self, alarm_id: str, key: str, value: Any) -> None:
        """Change a clock alarm's dashboard value."""
        self.hub.store.alarm(self.subentry_id, alarm_id)[key] = value
        self._changed()

    @callback
    def _changed(self) -> None:
        self.hub.store.async_save()
        self.async_reschedule()

    # ----- asleep -----------------------------------------------------------

    @callback
    def _asleep_changed(self, event: Event[EventStateChangedData]) -> None:
        self._update_asleep()

    @callback
    def _update_asleep(self) -> None:
        states: list[str | None] = []
        for sensor in self.asleep_sensors:
            if not self.map_value(S_USE_SENSOR, sensor, True):
                continue
            state = self.hass.states.get(sensor)
            states.append(state.state if state else None)
        asleep, assumed = engine.asleep_state(states, self.asleep_mode)
        real_ring = self.ring is not None and self.ring.kind != KIND_TEST
        if assumed and not self.setting(S_RING_UNKNOWN) and not real_ring:
            # The person chose: no readable sensor means no ring. A ring already going on
            # keeps going (a restart or a sensor dropout must not silence it).
            asleep = False
        changed = (asleep, assumed) != (self.asleep, self.asleep_assumed)
        self.asleep, self.asleep_assumed = asleep, assumed
        if not asleep and self.ring and self.ring.kind != KIND_TEST:
            self._end_ring(END_AWAKE)
            return
        if changed:
            self._notify()

    # ----- schedule ---------------------------------------------------------

    @callback
    def _cancel_timers(self) -> None:
        for unsub in self._timers:
            unsub()
        self._timers.clear()

    @callback
    def async_reschedule(self) -> None:
        """Work out every next alarm and set the timers."""
        self._cancel_timers()
        if self._stopped:
            return
        now = dt_util.now()
        planned: dict[str, Planned] = {}

        for alarm in self.alarms if self.setting(S_CLOCK_ON) else []:
            alarm_id = alarm[ALARM_ID]
            if not self.alarm_setting(alarm_id, A_ENABLED):
                continue
            at = engine.parse_time(self.alarm_setting(alarm_id, A_TIME))
            if at is None:
                continue
            fire = engine.next_clock_fire(
                now, at, self.alarm_setting(alarm_id, A_REPEAT), alarm.get(ALARM_DAYS) or []
            )
            if fire is not None:
                key = f"alarm:{alarm_id}"
                planned[key] = Planned(key, fire, self.alarm_name(alarm), KIND_CLOCK, alarm_id=alarm_id)

        city = self.city if self.setting(S_PRAYER_ON) else None
        if city:
            for key, planned_item in (
                (SOURCE_PRAYER_FAJR, self._plan_fajr(now, city)),
                (SOURCE_PRAYER_DHUHR, self._plan_dhuhr(now, city)),
            ):
                if planned_item is not None:
                    planned[key] = planned_item

        self.planned = planned
        lead = float(self.setting(S_LIGHTS_LEAD) or 0)
        for key, item in planned.items():
            self._timers.append(
                async_track_point_in_time(self.hass, self._make_fire(key), item.fire)
            )
            if self.wake_groups and lead > 0:
                lights_at = item.fire - timedelta(minutes=lead)
                fire_iso = item.fire.isoformat()
                if lights_at > now:
                    self._timers.append(
                        async_track_point_in_time(self.hass, self._make_lights(key, fire_iso), lights_at)
                    )
                elif self.hass.is_running and not self._lights_done(key, fire_iso):
                    # Planned again inside the lead window (a change, a reload, a restart):
                    # the lights have not run for this alarm yet, so run them now.
                    self.hub.entry.async_create_background_task(
                        self.hass, self.async_run_wake_groups(key, fire_iso), "wakeup wake groups"
                    )
        self.settings[S_PLANNED] = {key: item.fire.isoformat() for key, item in planned.items()}
        self.hub.store.async_save()
        self._notify()

    def _plan_fajr(self, now: datetime, city: str) -> Planned | None:
        if not self.setting(S_PRAYER_FAJR):
            return None
        prayer_time = self.hub.prayer_time(city, "fajr")
        if prayer_time is None:
            return None
        offset = float(self.setting(S_OFFSET_FAJR) or 0)
        result = engine.next_prayer_fire(now, prayer_time, lambda _day: offset)
        if result is None:
            return None
        return Planned(SOURCE_PRAYER_FAJR, result.fire, "Fajr", KIND_PRAYER, "fajr", estimated=result.estimated)

    def _plan_dhuhr(self, now: datetime, city: str) -> Planned | None:
        dhuhr_on = bool(self.setting(S_PRAYER_DHUHR))
        jummah_on = bool(self.setting(S_PRAYER_JUMMAH))
        if not (dhuhr_on or jummah_on):
            return None
        prayer_time = self.hub.prayer_time(city, "dhuhr")
        if prayer_time is None:
            return None
        rule = engine.dhuhr_offset_rule(
            dhuhr_on,
            float(self.setting(S_OFFSET_DHUHR) or 0),
            jummah_on,
            float(self.setting(S_OFFSET_JUMMAH) or 0),
        )
        result = engine.next_prayer_fire(now, prayer_time, rule)
        if result is None:
            return None
        is_jummah = result.prayer_time.weekday() == engine.FRIDAY
        prayer = "jummah" if is_jummah else "dhuhr"
        return Planned(
            SOURCE_PRAYER_DHUHR,
            result.fire,
            "Jummah" if is_jummah else "Dhuhr",
            KIND_PRAYER,
            prayer,
            estimated=result.estimated,
        )

    def next_alarm(self, keys: tuple[str, ...] | None = None) -> Planned | None:
        """The earliest planned alarm, optionally among some sources."""
        items = [p for k, p in self.planned.items() if keys is None or k in keys]
        return min(items, key=lambda p: p.fire) if items else None

    def _make_fire(self, key: str) -> Callable[[datetime], Any]:
        async def _fire(_now: datetime) -> None:
            await self._async_fire(key)

        return _fire

    def _make_lights(self, key: str, fire_iso: str) -> Callable[[datetime], Any]:
        async def _lights(_now: datetime) -> None:
            await self.async_run_wake_groups(key, fire_iso)

        return _lights

    def _lights_done(self, key: str, fire_iso: str) -> bool:
        return self.settings.get(S_LIGHTS_DONE, {}).get(key) == fire_iso

    async def _async_fire(self, key: str) -> None:
        item = self.planned.get(key)
        if item is None or self._stopped:
            return
        self.firing = True
        try:
            await self._async_fire_item(key, item)
        finally:
            self.firing = False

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
        if self.wake_groups and float(self.setting(S_LIGHTS_LEAD) or 0) <= 0:
            await self.async_run_wake_groups(key, item.fire.isoformat())
            if self._stopped:
                return
        self.settings.setdefault(S_LAST_FIRED, {})[key] = item.fire.isoformat()
        if item.alarm_id:
            self._after_clock_ring(item.alarm_id)
        self.hub.store.async_save()
        name, sound = item.name, None
        if item.alarm_id:
            # Read the name now: the switch may have been renamed since the plan was made.
            alarm = next((a for a in self.alarms if a[ALARM_ID] == item.alarm_id), None)
            name = self.alarm_name(alarm) if alarm else name
            sound = self.alarm_setting(item.alarm_id, A_SOUND)
        await self.async_ring(name, item.kind, item.prayer, sound)
        if not self._stopped:
            self.async_reschedule()

    @callback
    def _after_clock_ring(self, alarm_id: str) -> None:
        if self.alarm_setting(alarm_id, A_REPEAT) == "once":
            self.hub.store.alarm(self.subentry_id, alarm_id)[A_ENABLED] = False

    def _source_active(self, key: str) -> bool:
        if not self.setting(S_CLOCK_ON if key.startswith("alarm:") else S_PRAYER_ON):
            return False
        if key.startswith("alarm:"):
            alarm_id = key.split(":", 1)[1]
            return any(a[ALARM_ID] == alarm_id for a in self.alarms) and bool(
                self.alarm_setting(alarm_id, A_ENABLED)
            )
        if key == SOURCE_PRAYER_FAJR:
            return bool(self.setting(S_PRAYER_FAJR))
        if key == SOURCE_PRAYER_DHUHR:
            return bool(self.setting(S_PRAYER_DHUHR) or self.setting(S_PRAYER_JUMMAH))
        return False

    def _describe(self, key: str) -> tuple[str, str, str | None, str | None]:
        if key.startswith("alarm:"):
            alarm_id = key.split(":", 1)[1]
            alarm = next((a for a in self.alarms if a[ALARM_ID] == alarm_id), {ALARM_ID: alarm_id})
            return self.alarm_name(alarm), KIND_CLOCK, None, alarm_id
        if key == SOURCE_PRAYER_FAJR:
            return "Fajr", KIND_PRAYER, "fajr", None
        if dt_util.now().weekday() == engine.FRIDAY:
            return "Jummah", KIND_PRAYER, "jummah", None
        return "Dhuhr", KIND_PRAYER, "dhuhr", None

    # ----- city and presence --------------------------------------------------

    @property
    def city(self) -> str | None:
        """The person's Islamic Prayer Times entry ID (default: the home's)."""
        entries = {e.entry_id for e in self.hub.prayer_entries()}
        chosen = self.setting(S_CITY)
        if chosen in entries:
            return chosen
        home = self.hub.home_prayer_entry
        if home in entries:
            return home
        return next(iter(sorted(entries)), None) if len(entries) == 1 else None

    def in_home_city(self) -> bool:
        """True when the person's city is the home's (or the home has none)."""
        home = self.hub.home_prayer_entry
        return not home or self.city == home

    def is_home(self) -> bool:
        """True when the person is in the home zone."""
        person = self.hass.states.get(self.person)
        if person is None:
            return False
        zone_id = self.hub.home_zone
        if zone_id == "zone.home":
            return person.state == STATE_HOME
        zone = self.hass.states.get(zone_id)
        if zone is None:
            return False
        lat, lon = person.attributes.get(ATTR_LATITUDE), person.attributes.get(ATTR_LONGITUDE)
        if lat is not None and lon is not None:
            return in_zone(zone, lat, lon, person.attributes.get("gps_accuracy", 0) or 0)
        return person.state == zone.name

    # ----- wake groups ----------------------------------------------------------

    def _group_ready(self, group: dict[str, Any]) -> bool:
        if not self.map_value(S_WAKE_ON, group[GRP_ID], True):
            return False
        for entity_id in group.get(GRP_ONLY_WHEN) or []:
            state = self.hass.states.get(entity_id)
            if state is None or state.state.lower() in INACTIVE_STATES:
                return False
        return True

    async def async_run_wake_groups(self, key: str, fire_iso: str) -> None:
        """At the lights time: run each ready wake group when the person is home and asleep."""
        if self._stopped or self._lights_done(key, fire_iso):
            return
        self.settings.setdefault(S_LIGHTS_DONE, {})[key] = fire_iso
        self.hub.store.async_save()
        if not (self.asleep and self.is_home() and self.in_home_city()):
            _LOGGER.debug("%s: wake groups skipped (not home, awake or away from the home city)", self.name)
            return
        for group in self.wake_groups:
            try:  # one group's failure must not cost the others or the alarm (lead 0 runs before it)
                if not self._group_ready(group):
                    continue
                if (group.get(GRP_WAY) or GRP_WAY_LIGHTS) == GRP_WAY_SCRIPT:
                    await self._run_group_script(group)
                else:
                    await self._run_group_lights(group, fire_iso)
            except Exception:
                _LOGGER.exception("%s: wake group %s failed", self.name, group.get(GRP_NAME))

    async def _run_group_script(self, group: dict[str, Any]) -> None:
        """The v0.1 contract: the group's script with the wake variables."""
        script = group.get(GRP_SCRIPT) or ""
        if not self._script_exists(script, "wake-actions"):
            return
        variables = {
            "name": group.get(GRP_NAME) or "",
            "lights": list(group.get(GRP_LIGHTS) or []),
            "light_areas": list(group.get(GRP_LIGHT_AREAS) or []),
            "turn_off": list(group.get(GRP_TURN_OFF) or []),
        }
        for field_key in (GRP_BRIGHTNESS, GRP_KELVIN, GRP_TRANSITION):
            if group.get(field_key) is not None:
                variables[field_key] = group[field_key]
        await self._turn_on_script(script, variables)

    async def _run_group_lights(self, group: dict[str, Any], fire_iso: str) -> None:
        """Wake-up sets the lights itself: one light.turn_on, or the sunrise fade (#26)."""
        calls: list[tuple[str, str, dict[str, Any]]] = []
        if turn_off := list(group.get(GRP_TURN_OFF) or []):
            calls.append(("homeassistant", "turn_off", {"entity_id": turn_off}))
        lights = list(group.get(GRP_LIGHTS) or [])
        areas = list(group.get(GRP_LIGHT_AREAS) or [])
        fading = bool(group.get(GRP_FADE))
        if (lights or areas) and not fading:
            data: dict[str, Any] = {}
            if lights:
                data["entity_id"] = lights
            if areas:
                data["area_id"] = areas
            if group.get(GRP_BRIGHTNESS) is not None:
                data["brightness_pct"] = group[GRP_BRIGHTNESS]
            if group.get(GRP_KELVIN):
                data["color_temp_kelvin"] = group[GRP_KELVIN]
            if group.get(GRP_TRANSITION):
                data["transition"] = group[GRP_TRANSITION]
            calls.append(("light", "turn_on", data))
        for domain, service, data in calls:
            try:
                await self.hass.services.async_call(domain, service, data, blocking=True)
            except Exception:
                _LOGGER.exception("%s: wake group %s: %s.%s failed", self.name, group.get(GRP_NAME), domain, service)
        if fading and (lights or areas) and not self._stopped:
            # Its own task: the fade's first step never delays the ring that may follow.
            self.hub.entry.async_create_task(self.hass, self._start_fade(group, fire_iso), "wakeup fade start")

    # ----- sunrise fade -------------------------------------------------------------

    def _group_lights(self, group: dict[str, Any]) -> list[str]:
        """The group's lights, with the lights of its areas as they are now."""
        lights = list(group.get(GRP_LIGHTS) or [])
        areas = list(group.get(GRP_LIGHT_AREAS) or [])
        if areas:
            selected = async_extract_referenced_entity_ids(self.hass, TargetSelection({"area_id": areas}))
            lights += sorted(e for e in selected.indirectly_referenced if e.startswith("light."))
        return list(dict.fromkeys(lights))

    def _fade_records(self) -> dict[str, dict[str, Any]]:
        records = self.settings.get(S_FADE)
        if not isinstance(records, dict):
            records = self.settings[S_FADE] = {}
        return records

    async def _start_fade(self, group: dict[str, Any], fire_iso: str) -> None:
        """Start (or start again) a group's fade, from the lights time on the clock."""
        try:
            await self._start_fade_unguarded(group, fire_iso)
        except Exception:
            _LOGGER.exception("%s: the sunrise fade of %s could not start", self.name, group.get(GRP_NAME))

    async def _start_fade_unguarded(self, group: dict[str, Any], fire_iso: str) -> None:
        fire = dt_util.parse_datetime(fire_iso)
        if fire is None or self._stopped:
            return
        lead = max(float(self.setting(S_LIGHTS_LEAD) or 0), 0.0)
        start = fire - timedelta(minutes=lead)
        end = start + timedelta(minutes=fade.fade_minutes(group, lead))
        record = {
            "start": start.isoformat(),
            "end": end.isoformat(),
            "fire": fire_iso,
            "lights": self._group_lights(group),
            "left": [],
        }
        self._fade_records()[group[GRP_ID]] = record
        self.hub.store.async_save()
        self.hub.async_view_changed()
        await self._begin_fade(group, record)

    async def _begin_fade(self, group: dict[str, Any], record: dict[str, Any]) -> None:
        group_id = group[GRP_ID]
        if old := self.fades.pop(group_id, None):
            old.stop()
        start = dt_util.parse_datetime(record["start"])
        end = dt_util.parse_datetime(record["end"])
        if start is None or end is None:
            self._drop_fade(group_id)
            return

        run: fade.FadeRun

        @callback
        def _leave(light: str) -> None:
            if self.fades.get(group_id) is run:
                record["left"] = list(run.left)
                self.hub.store.async_save()

        @callback
        def _done() -> None:
            if self.fades.get(group_id) is run:
                self._drop_fade(group_id)

        run = fade.FadeRun(
            self.hass,
            self.hub.entry,
            name=f"{self.name}, {group.get(GRP_NAME) or group_id}",
            lights=list(record.get("lights") or []),
            spec=fade.FadeSpec.from_group(group),
            start=start,
            end=end,
            left=list(record.get("left") or []),
            on_leave=_leave,
            on_done=_done,
        )
        self.fades[group_id] = run
        await run.async_begin()

    @callback
    def _drop_fade(self, group_id: str) -> None:
        if run := self.fades.pop(group_id, None):
            run.stop()
        if self._fade_records().pop(group_id, None) is not None:
            self.hub.store.async_save()
            self.hub.async_view_changed()

    @callback
    def _stop_fades(self, until: datetime) -> None:
        """The ring of these alarms was stopped or ended: their fades stop, the lights stay."""
        try:
            for group_id, record in list(self._fade_records().items()):
                fire = dt_util.parse_datetime(str(record.get("fire"))) if isinstance(record, dict) else None
                if fire is None or fire <= until:
                    _LOGGER.debug("%s: sunrise fade of %s stops with the ring", self.name, group_id)
                    self._drop_fade(group_id)
        except Exception:
            _LOGGER.exception("%s: could not stop the sunrise fades", self.name)

    async def async_resume_fades(self) -> None:
        """After a reload or restart: each stored fade goes on at the progress of the clock."""
        now = dt_util.now()
        for group_id, record in list(self._fade_records().items()):
            if self._stopped:
                return
            group = next((g for g in self.wake_groups if g.get(GRP_ID) == group_id), None)
            end = dt_util.parse_datetime(str(record.get("end"))) if isinstance(record, dict) else None
            usable = (
                group is not None
                and (group.get(GRP_WAY) or GRP_WAY_LIGHTS) == GRP_WAY_LIGHTS
                and bool(group.get(GRP_FADE))
                and end is not None
                and now < end
            )
            if not usable:
                self._drop_fade(group_id)  # done, changed or deleted meanwhile
                continue
            if group_id in self.fades:
                continue
            _LOGGER.info("%s: the sunrise fade of %s goes on after a reload or restart", self.name, group_id)
            # Its own task: a slow light must not delay a catch-up ring that follows.
            self.hub.entry.async_create_task(self.hass, self._resume_fade(group, record), "wakeup fade resume")

    async def _resume_fade(self, group: dict[str, Any], record: dict[str, Any]) -> None:
        if self._stopped or group[GRP_ID] in self.fades:
            return
        try:
            await self._begin_fade(group, record)
        except Exception:
            _LOGGER.exception("%s: the sunrise fade of %s could not go on", self.name, group[GRP_ID])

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

    def device_plans(self, alarm_sound: str | None, only_device: str | None = None) -> list[ringer.DevicePlan]:
        """The enabled ring devices (or the one device of a test) with this ring's sounds, volume and repeat."""
        known = self.hub.sounds
        if alarm_sound not in known:  # random, or a sound removed from the hub
            alarm_sound = None
        plans = []
        if only_device is not None:
            devices = [d for d in self.ring_devices if d.get(DEV_ID) == only_device]
        else:
            devices = self._ring_devices_enabled()
        for device in devices:
            ref = device_ref(device)
            device_sound = self.map_value(S_RING_SOUND, ref, SOUND_RANDOM)
            sounds = engine.resolve_sounds(
                alarm_sound,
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
                    volume=self.device_volume(ref),
                    repeat=int(repeat) if repeat not in (None, "", 0) else 0,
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
            "snooze_minutes": ring.snooze_minutes,
            "snooze_limit": ring.snooze_limit,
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
        prayer: str | None = None,
        alarm_sound: str | None = None,
        *,
        only_device: str | None = None,
    ) -> bool:
        """Start ringing now (if asleep, or always for a test). Returns True when it rang.

        ``only_device`` (a ring device id, tests only) rings that one device, even if it is off.
        """
        async with self._ring_lock:
            return await self._async_ring(name, kind, prayer, alarm_sound, only_device if kind == KIND_TEST else None)

    async def _async_ring(
        self, name: str, kind: str, prayer: str | None, alarm_sound: str | None, only_device: str | None = None
    ) -> bool:
        if self._stopped:
            return False
        is_test = kind == KIND_TEST
        if is_test and self.ring is not None and self.ring.kind != KIND_TEST:
            _LOGGER.info("%s: test ignored, a real alarm is ringing", self.name)
            return False
        if not is_test and not self.asleep:
            _LOGGER.info("%s: %s alarm not rung, the person is awake", self.name, name)
            return False
        plans = self.device_plans(alarm_sound, only_device)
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
            if not is_test and not self.asleep:
                self._ring_changed()  # woke up while the old ring ended: nothing new rings
                return False
        now = dt_util.now()
        if is_test:
            duration = TEST_DURATION_MINUTES
        else:
            duration = engine.duration_minutes(self.setting(S_RING_DURATION))
            if duration == 0 and self.asleep_assumed:
                duration = ASSUMED_ASLEEP_MAX_MINUTES
        self.ring = RingState(
            ring_id=uuid.uuid4().hex[:12],
            name=name,
            kind=kind,
            prayer=prayer,
            started=now,
            deadline=now + timedelta(minutes=duration) if duration else None,
            snooze_limit=int(self.setting(S_SNOOZE_LIMIT) or 0),
            snooze_minutes=int(self.setting(S_SNOOZE_MINUTES) or 0),
            alarm_sound=alarm_sound,
            only_device=only_device,
        )
        self.last_end_reason = None
        self._arm_deadline()
        self._ring_changed()

        self.hass.bus.async_fire(
            EVENT_ALARM,
            {
                "person": self.person,
                "alarm": name,
                "kind": kind,
                "prayer": prayer,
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
        await self._start_loop(self.device_plans(ring.alarm_sound, ring.only_device), duration)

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
                self._stop_fades(now)  # it ended while Home Assistant was stopped
            self.hub.store.async_save()
            return
        if ring.snoozed_until is not None and ring.snoozed_until <= now:
            ring.snoozed_until = None
        self.ring = ring
        self._arm_deadline()

    @callback
    def _ring_changed(self) -> None:
        """Store the ring (or its end) and update the entities."""
        self.settings[S_RING] = self.ring.as_dict() if self.ring else None
        self.hub.store.async_save()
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
                self._stop_fades(dt_util.now())  # after the loop's end: nothing here may keep a ring going
        self._update_asleep()  # "unknown" may count as awake again now

    @callback
    def async_stop(self, *, from_event: bool = False) -> bool:
        """Stop the ringing alarm (clears the ring ID). Returns True when one was ringing."""
        if self.ring is None:
            return False
        self._end_ring(END_STOPPED)
        if not from_event:
            self.hass.bus.async_fire(EVENT_STOP, {"person": self.person, EVENT_SOURCE: SOURCE_SELF})
        return True

    @callback
    def async_snooze(self, *, from_event: bool = False) -> bool:
        """Snooze the ringing alarm if snoozes are left. Returns True when it snoozed.

        A snooze with none left is refused and the ring goes on (#33).
        """
        ring = self.ring
        if ring is None or ring.snoozed_until is not None:
            return False
        if ring.snoozes_left <= 0:
            _LOGGER.info("%s: snooze refused, no snoozes left; the alarm keeps ringing", self.name)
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

    # ----- scripts ------------------------------------------------------------------

    def _script_exists(self, script: str, role: str) -> bool:
        if script and self.hass.states.get(script) is not None:
            return True
        message = (
            f"The {role} script {script or '(none)'} set in Wake-up does not exist, so the "
            f"alarm for {self.name} could not use it. Choose an existing script in Settings, "
            "Devices and services, Wake-up, Configure."
        )
        _LOGGER.error(message)
        persistent_notification.async_create(
            self.hass, message, title="Wake-up", notification_id=f"wakeup_missing_{role}_script"
        )
        return False

    async def _turn_on_script(self, script: str, variables: dict[str, Any]) -> None:
        try:
            await self.hass.services.async_call(
                "script",
                "turn_on",
                {"entity_id": script, "variables": variables},
                blocking=True,
            )
        except Exception:
            _LOGGER.exception("%s: could not start %s", self.name, script)

    # ----- helpers for entities ------------------------------------------------------

    def device_key(self, ref: str) -> str:
        """Key part for a ring device (entity or device ID) or asleep sensor."""
        return item_slug(ref)

    def ringing_attributes(self) -> dict[str, Any]:
        """Attributes of the ringing binary sensor (the script reads ring_id)."""
        ring = self.ring
        if ring is None:
            return {"last_end_reason": self.last_end_reason}
        return {
            "ring_id": ring.ring_id,
            "alarm": ring.name,
            "kind": ring.kind,
            "prayer": ring.prayer,
            "started": ring.started.isoformat(),
            "deadline": ring.deadline.isoformat() if ring.deadline else None,
            "snoozes": ring.snoozes,
            "snooze_limit": ring.snooze_limit,
            "snoozes_left": ring.snoozes_left,
            "snoozed_until": ring.snoozed_until.isoformat() if ring.snoozed_until else None,
        }
