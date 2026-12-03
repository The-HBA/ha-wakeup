"""Pure scheduling and ringing rules for Wake-up.

No Home Assistant imports here, so these rules are tested on their own.
Weekdays follow ``datetime.weekday()``: Monday 0 to Sunday 6.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Any

FRIDAY = 4
RANDOM = "random"
INDEFINITE = "indefinite"

REPEAT_DAYS: dict[str, frozenset[int]] = {
    "every_day": frozenset(range(7)),
    "once": frozenset(range(7)),
    "sun_thu": frozenset({6, 0, 1, 2, 3}),
    "fri_sat": frozenset({4, 5}),
    "mon_fri": frozenset({0, 1, 2, 3, 4}),
    "sat_sun": frozenset({5, 6}),
}


def repeat_days(repeat: str, custom_days: Iterable[int] = ()) -> frozenset[int]:
    """Return the weekdays an alarm with this repeat rings on."""
    if repeat == "custom":
        days: set[int] = set()
        for day in custom_days:
            try:
                value = int(day)
            except (TypeError, ValueError):
                continue
            if 0 <= value <= 6:
                days.add(value)
        return frozenset(days)
    return REPEAT_DAYS.get(repeat, frozenset())


def parse_time(value: str | time | None) -> time | None:
    """Parse "HH:MM" or "HH:MM:SS"; None when it cannot be read."""
    if isinstance(value, time):
        return value
    if not value:
        return None
    try:
        return time.fromisoformat(str(value))
    except ValueError:
        return None


def next_clock_fire(
    now: datetime, at: time, repeat: str, custom_days: Iterable[int] = ()
) -> datetime | None:
    """Return the next time strictly after ``now`` a clock alarm rings, in now's zone."""
    days = repeat_days(repeat, custom_days)
    if not days:
        return None
    for offset in range(8):
        day = now.date() + timedelta(days=offset)
        if day.weekday() not in days:
            continue
        candidate = datetime.combine(day, at.replace(tzinfo=None), tzinfo=now.tzinfo)
        if candidate > now:
            return candidate
    return None


def next_countdown_fire(ends: datetime | None, now: datetime) -> datetime | None:
    """A running countdown's fire: its ``ends`` while that is still ahead, else None (a missed
    end is the catch-up's, never planned again)."""
    return ends if ends is not None and ends > now else None


@dataclass(frozen=True)
class PrayerFire:
    """A planned prayer alarm."""

    fire: datetime
    prayer_time: datetime
    days_ahead: int

    @property
    def estimated(self) -> bool:
        """True when the time is estimated from an earlier day's prayer time."""
        return self.days_ahead > 0


def next_prayer_fire(
    now: datetime,
    prayer_time: datetime,
    offset_for: Callable[[date], float | None],
) -> PrayerFire | None:
    """Return the next prayer alarm after ``now``.

    ``prayer_time`` is the prayer-time sensor's value (local time). ``offset_for``
    returns the minutes before the prayer for a date, or None when no alarm is
    wanted that day. Days after the sensor's date are estimated with the same
    clock time until the sensor updates.
    """
    for ahead in range(8):
        estimate = prayer_time + timedelta(days=ahead)
        offset = offset_for(estimate.date())
        if offset is None:
            continue
        fire = estimate - timedelta(minutes=float(offset))
        if fire > now:
            return PrayerFire(fire=fire, prayer_time=estimate, days_ahead=ahead)
    return None


def dhuhr_offset_rule(
    dhuhr_on: bool, dhuhr_offset: float, jummah_on: bool, jummah_offset: float
) -> Callable[[date], float | None]:
    """Offsets for the noon prayer: Jummah on Fridays, Dhuhr on the other days."""

    def offset_for(day: date) -> float | None:
        if day.weekday() == FRIDAY:
            return jummah_offset if jummah_on else None
        return dhuhr_offset if dhuhr_on else None

    return offset_for


@dataclass(frozen=True)
class EntityFire:
    """A planned fire of an alarm on an entity-time trigger (v0.3)."""

    fire: datetime
    value: datetime
    days_ahead: int

    @property
    def estimated(self) -> bool:
        """True when the fire uses an earlier day's value at the same clock time."""
        return self.days_ahead > 0


# Later candidates than this after a rollover keep the planned fire (ARCHITECTURE.md, rollover rule).
ROLLOVER_HOURS = 12
_NO_TIME = frozenset({"", "unknown", "unavailable", "none"})


def parse_entity_time(state: Any, attribute: str | None, now: datetime) -> datetime | None:
    """Read an entity-time trigger's value in now's zone; None when it has no time.

    ``state`` is a Home Assistant State (anything with ``state`` and ``attributes``), or None
    when the entity is missing. The value is the state, or ``attribute`` when set: an ISO
    datetime with a zone (timestamp sensors, sun attributes), a local "YYYY-MM-DD HH:MM[:SS]"
    (``input_datetime`` with a date), or a daily "HH:MM[:SS]" (``input_datetime`` without a
    date, ``time`` entities), which counts as today's date.
    """
    if state is None:
        return None
    if attribute:
        attributes = getattr(state, "attributes", None) or {}
        if attribute not in attributes:
            return None
        raw = attributes[attribute]
    else:
        raw = getattr(state, "state", None)
    if isinstance(raw, datetime):
        value = raw
    elif isinstance(raw, time):
        return datetime.combine(now.date(), raw.replace(tzinfo=None), tzinfo=now.tzinfo)
    else:
        text = str(raw or "").strip()
        if text.lower() in _NO_TIME:
            return None
        try:
            value = datetime.fromisoformat(text)
        except ValueError:
            daily = parse_time(text)
            if daily is None:
                return None
            return datetime.combine(now.date(), daily.replace(tzinfo=None), tzinfo=now.tzinfo)
    if value.tzinfo is None:
        return value.replace(tzinfo=now.tzinfo)
    return value.astimezone(now.tzinfo)


def next_entity_time_fire(
    now: datetime, value: datetime, offset: float, days: Iterable[int]
) -> EntityFire | None:
    """Return the next fire after ``now`` of an alarm at ``value`` + ``offset`` minutes.

    Candidates are value + k days + offset, for the smallest k >= 0 that is later than now,
    then up to 7 more days; the first whose fire time falls on one of ``days`` (weekdays,
    Monday 0) wins. Days after the value's are estimated at the same clock time (k > 0).
    For prayer sensors this equals v0.2's ``next_prayer_fire`` with ``dhuhr_offset_rule``.
    """
    wanted = frozenset(days)
    if not wanted:
        return None
    if now.tzinfo is not None and value.tzinfo is not None and value.tzinfo != now.tzinfo:
        value = value.astimezone(now.tzinfo)
    delta = timedelta(minutes=float(offset))

    def candidate(ahead: int) -> datetime:
        return (value + timedelta(days=ahead)) + delta

    first = max((now.date() - candidate(0).date()).days - 1, 0)
    while candidate(first) <= now:
        first += 1
    while first > 0 and candidate(first - 1) > now:
        first -= 1
    for ahead in range(first, first + 8):
        fire = candidate(ahead)
        if fire.weekday() in wanted:
            return EntityFire(fire=fire, value=value + timedelta(days=ahead), days_ahead=ahead)
    return None


def keep_planned(
    now: datetime, planned: datetime | None, old_value: datetime | None, new_fire: datetime | None
) -> bool:
    """The rollover rule: keep a planned fire when the trigger's entity changed at ``now``.

    True when the planned fire is still to come, the entity's old value (the trigger time
    before the offset) had already passed, and the new candidate is none (the entity has no
    time now) or at least 12 hours later: the entity rolled over to the next day's value
    (prayer sensors after Islamic midnight, ``sun.sun`` ``next_rising`` at sunrise). Any other
    change re-plans.
    """
    if planned is None or planned <= now or old_value is None or old_value > now:
        return False
    return new_fire is None or new_fire - planned >= timedelta(hours=ROLLOVER_HOURS)


def duration_minutes(value: str | int | None) -> int:
    """Ring duration in minutes; 0 means indefinite."""
    if value in (None, ""):
        return 30
    if str(value) == INDEFINITE:
        return 0
    try:
        return max(int(float(value)), 0)
    except (TypeError, ValueError):
        return 30


def asleep_state(states: Sequence[str | None], mode: str) -> tuple[bool, bool]:
    """Return (asleep, assumed) from the states of the enabled asleep sensors.

    Sensors that are not "on" or "off" are left out. When none is left, the person
    counts as asleep (assumed), so an alarm is never missed because of a dead sensor.
    """
    usable = [state for state in states if state in ("on", "off")]
    if not usable:
        return True, True
    if mode == "all":
        return all(state == "on" for state in usable), False
    return any(state == "on" for state in usable), False


def resolve_sounds(
    alarm_sound: str | None,
    device_sound: str | None,
    device_pool: Sequence[str],
    person_pool: Sequence[str],
    all_sounds: Sequence[str],
) -> list[str]:
    """Pick the sounds for one ring device.

    The alarm's own sound wins, then the device's chosen sound, then the device's
    pool, then the person's pool (the sounds switched on), then every sound.
    """
    if alarm_sound and alarm_sound != RANDOM:
        return [alarm_sound]
    if device_sound and device_sound != RANDOM:
        return [device_sound]
    for pool in (device_pool, person_pool, all_sounds):
        cleaned = [s for s in pool if s]
        if cleaned:
            return list(dict.fromkeys(cleaned))
    return []


@dataclass(frozen=True)
class RingRun:
    """One ringing-script run: devices that share sounds, volume and repeat."""

    devices: tuple[str, ...]
    sounds: tuple[str, ...]
    volume: float | None
    repeat_seconds: int | None


def group_runs(
    devices: Iterable[tuple[str, Sequence[str], float | None, int | None]],
) -> list[RingRun]:
    """Group (entity, sounds, volume, repeat) into runs, keeping the first-seen order."""
    groups: dict[tuple, list[str]] = {}
    for entity, sounds, volume, repeat in devices:
        key = (tuple(sounds), volume, repeat)
        groups.setdefault(key, [])
        if entity not in groups[key]:
            groups[key].append(entity)
    return [
        RingRun(devices=tuple(ents), sounds=key[0], volume=key[1], repeat_seconds=key[2])
        for key, ents in groups.items()
    ]
