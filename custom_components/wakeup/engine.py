"""Pure scheduling and ringing rules for Wake-up.

No Home Assistant imports here, so these rules are tested on their own.
Weekdays follow ``datetime.weekday()``: Monday 0 to Sunday 6.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta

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
