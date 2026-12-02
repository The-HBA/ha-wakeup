"""Tests of the pure scheduling rules."""

from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest

from custom_components.wakeup import engine

TZ = ZoneInfo("Europe/Istanbul")


def at(y, mo, d, h, mi, s=0):
    return datetime(y, mo, d, h, mi, s, tzinfo=TZ)


# 2026-11-26 is a Thursday, 2026-11-27 a Friday.


def test_every_day_later_today_and_tomorrow():
    now = at(2026, 11, 26, 6, 0)
    assert engine.next_clock_fire(now, time(7, 0), "every_day") == at(2026, 11, 26, 7, 0)
    now = at(2026, 11, 26, 7, 0)  # exactly at the time: next is tomorrow
    assert engine.next_clock_fire(now, time(7, 0), "every_day") == at(2026, 11, 27, 7, 0)


def test_sun_thu_skips_friday_and_saturday():
    now = at(2026, 11, 26, 9, 0)  # Thursday after 08:45
    assert engine.next_clock_fire(now, time(8, 45), "sun_thu") == at(2026, 11, 29, 8, 45)


def test_fri_sat_and_weekends():
    now = at(2026, 11, 26, 9, 0)
    assert engine.next_clock_fire(now, time(10, 0), "fri_sat") == at(2026, 11, 27, 10, 0)
    assert engine.next_clock_fire(now, time(10, 0), "sat_sun") == at(2026, 11, 28, 10, 0)
    assert engine.next_clock_fire(now, time(10, 0), "mon_fri") == at(2026, 11, 26, 10, 0)


def test_once_is_the_next_occurrence():
    now = at(2026, 11, 26, 23, 0)
    assert engine.next_clock_fire(now, time(6, 30), "once") == at(2026, 11, 27, 6, 30)


def test_custom_days_and_empty_custom():
    now = at(2026, 11, 26, 9, 0)
    assert engine.next_clock_fire(now, time(8, 0), "custom", [2]) == at(2026, 12, 2, 8, 0)
    assert engine.next_clock_fire(now, time(8, 0), "custom", []) is None
    # Bad values are ignored; Thursday 08:00 has passed, so next Thursday.
    assert engine.next_clock_fire(now, time(8, 0), "custom", ["x", 9, "3"]) == at(2026, 12, 3, 8, 0)
    assert engine.repeat_days("custom", ["x", 9, "3"]) == frozenset({3})
    assert engine.next_clock_fire(now, time(8, 0), "unknown") is None


def test_parse_time():
    assert engine.parse_time("07:05") == time(7, 5)
    assert engine.parse_time("07:05:30") == time(7, 5, 30)
    assert engine.parse_time("bad") is None
    assert engine.parse_time(None) is None


def test_prayer_fire_today_and_estimate():
    prayer = at(2026, 11, 26, 5, 0)
    result = engine.next_prayer_fire(at(2026, 11, 26, 3, 0), prayer, lambda _d: 80)
    assert result.fire == at(2026, 11, 26, 3, 40)
    assert not result.estimated
    result = engine.next_prayer_fire(at(2026, 11, 26, 4, 0), prayer, lambda _d: 80)
    assert result.fire == at(2026, 11, 27, 3, 40)
    assert result.estimated


def test_dhuhr_rule_uses_jummah_on_friday():
    rule = engine.dhuhr_offset_rule(True, 10, True, 45)
    assert rule(date(2026, 11, 26)) == 10
    assert rule(date(2026, 11, 27)) == 45
    dhuhr = at(2026, 11, 26, 12, 0)  # Thursday's Dhuhr, already past
    result = engine.next_prayer_fire(at(2026, 11, 26, 13, 0), dhuhr, rule)
    assert result.fire == at(2026, 11, 27, 11, 15)


def test_dhuhr_rule_skips_disabled_days():
    rule = engine.dhuhr_offset_rule(False, 10, True, 30)  # Jummah only
    result = engine.next_prayer_fire(at(2026, 11, 28, 9, 0), at(2026, 11, 28, 12, 0), rule)
    assert result.fire == at(2026, 12, 4, 11, 30)
    rule = engine.dhuhr_offset_rule(True, 10, False, 30)  # Dhuhr only: Friday skipped
    result = engine.next_prayer_fire(at(2026, 11, 26, 13, 0), at(2026, 11, 26, 12, 0), rule)
    assert result.fire == at(2026, 11, 28, 11, 50)
    rule = engine.dhuhr_offset_rule(False, 10, False, 30)
    assert engine.next_prayer_fire(at(2026, 11, 26, 9, 0), at(2026, 11, 26, 12, 0), rule) is None


def test_duration_minutes():
    assert engine.duration_minutes("30") == 30
    assert engine.duration_minutes("indefinite") == 0
    assert engine.duration_minutes(None) == 30
    assert engine.duration_minutes("junk") == 30
    assert engine.duration_minutes(-5) == 0


def test_asleep_state():
    assert engine.asleep_state(["on", "off"], "any") == (True, False)
    assert engine.asleep_state(["on", "off"], "all") == (False, False)
    assert engine.asleep_state(["off"], "any") == (False, False)
    # A dead sensor is left out: the other decides.
    assert engine.asleep_state(["unavailable", "off"], "any") == (False, False)
    assert engine.asleep_state(["unavailable", "on"], "all") == (True, False)
    # Nothing readable: assumed asleep, never a missed alarm.
    assert engine.asleep_state([], "any") == (True, True)
    assert engine.asleep_state([None, "unknown"], "all") == (True, True)


def test_resolve_sounds_priority():
    all_sounds = ["a1.wav", "a2.wav", "a3.wav"]
    assert engine.resolve_sounds("a3.wav", "a2.wav", ["a1.wav"], ["a1.wav"], all_sounds) == ["a3.wav"]
    assert engine.resolve_sounds("random", "a2.wav", ["a1.wav"], ["a1.wav"], all_sounds) == ["a2.wav"]
    assert engine.resolve_sounds(None, "random", ["a1.wav", "a1.wav"], ["a2.wav"], all_sounds) == ["a1.wav"]
    assert engine.resolve_sounds(None, "random", [], ["a2.wav"], all_sounds) == ["a2.wav"]
    assert engine.resolve_sounds(None, None, [], [], all_sounds) == all_sounds
    assert engine.resolve_sounds(None, None, [], [], []) == []


def test_group_runs():
    runs = engine.group_runs(
        [
            ("person.alex", ["a1.wav"], 0.7, None),
            ("media_player.bedside", ["a8.wav"], None, 60),
            ("notify.mobile_app_tablet", ["a1.wav"], 0.7, None),
            ("person.alex", ["a1.wav"], 0.7, None),
        ]
    )
    assert runs == [
        engine.RingRun(("person.alex", "notify.mobile_app_tablet"), ("a1.wav",), 0.7, None),
        engine.RingRun(("media_player.bedside",), ("a8.wav",), None, 60),
    ]


# ----- v0.3: entity-time triggers (ARCHITECTURE.md "Triggers and how each gives the next time") -----

BERLIN = ZoneInfo("Europe/Berlin")  # made-up home with a DST change inside the 60 days
EVERY_DAY = frozenset(range(7))
NOT_FRIDAY = frozenset({0, 1, 2, 3, 5, 6})
FRIDAY_ONLY = frozenset({4})


def _prayer_day(day_index: int) -> tuple[datetime, datetime, datetime]:
    """Made-up Fajr, Dhuhr and Islamic midnight for a day of 2027-03-01 + day_index (local)."""
    day = date(2027, 3, 1) + timedelta(days=day_index)
    drift = (day_index * 7) % 23  # minutes that move each day, up and down
    fajr = datetime.combine(day, time(4, 40), tzinfo=BERLIN) - timedelta(minutes=day_index // 2) + timedelta(minutes=drift % 5)
    dhuhr = datetime.combine(day, time(12, 20), tzinfo=BERLIN) + timedelta(minutes=drift % 7)
    midnight = datetime.combine(day, time(23, 40), tzinfo=BERLIN) + timedelta(minutes=drift % 11)
    return fajr, dhuhr, midnight


def _sensor_values(now: datetime) -> tuple[datetime, datetime]:
    """What the Fajr and Dhuhr sensors show at ``now``: today's times until Islamic midnight, then the next day's."""
    index = (now.date() - date(2027, 3, 1)).days
    fajr, dhuhr, midnight = _prayer_day(index)
    if now > midnight:
        fajr, dhuhr, _ = _prayer_day(index + 1)
    return fajr, dhuhr


def _earliest(*fires):
    found = [f for f in fires if f is not None]
    return min(found, key=lambda f: f.fire) if found else None


@pytest.mark.parametrize(
    ("fajr_off", "dhuhr_off", "jummah_off", "dhuhr_on", "jummah_on"),
    [(15, 10, 90, True, True), (0, 0, 0, True, True), (240, 240, 45, True, False), (30, 5, 120, False, True)],
)
def test_entity_time_equals_the_v02_prayer_planner_for_60_days(fajr_off, dhuhr_off, jummah_off, dhuhr_on, jummah_on):
    now = datetime(2027, 3, 1, 0, 0, tzinfo=BERLIN)
    end = now + timedelta(days=60)
    checked = 0
    while now < end:
        fajr, dhuhr = _sensor_values(now)
        old = engine.next_prayer_fire(now, fajr, lambda _day: fajr_off)
        new = engine.next_entity_time_fire(now, fajr, -fajr_off, EVERY_DAY)
        assert (new.fire, new.value, new.estimated) == (old.fire, old.prayer_time, old.estimated), now

        old = engine.next_prayer_fire(now, dhuhr, engine.dhuhr_offset_rule(dhuhr_on, dhuhr_off, jummah_on, jummah_off))
        new = _earliest(
            engine.next_entity_time_fire(now, dhuhr, -dhuhr_off, NOT_FRIDAY) if dhuhr_on else None,
            engine.next_entity_time_fire(now, dhuhr, -jummah_off, FRIDAY_ONLY) if jummah_on else None,
        )
        assert (new.fire, new.value, new.estimated) == (old.fire, old.prayer_time, old.estimated), now
        now += timedelta(minutes=20)
        checked += 1
    assert checked == 60 * 72


def test_entity_time_fire_rules():
    value = at(2026, 11, 26, 23, 52)  # Thursday
    # Offset after the value: the fire's own day counts (Friday 00:07).
    fire = engine.next_entity_time_fire(at(2026, 11, 26, 20, 0), value, 15, frozenset({4}))
    assert (fire.fire, fire.estimated) == (at(2026, 11, 27, 0, 7), False)
    # Thursday's value fires on Friday; a Thursday-only alarm uses Wednesday's value + 15 (estimated).
    fire = engine.next_entity_time_fire(at(2026, 11, 26, 20, 0), value, 15, frozenset({3}))
    assert (fire.fire, fire.days_ahead, fire.estimated) == (at(2026, 12, 3, 0, 7), 6, True)
    # Exactly at the fire time: the next day.
    fire = engine.next_entity_time_fire(at(2026, 11, 27, 0, 7), value, 15, EVERY_DAY)
    assert fire.fire == at(2026, 11, 28, 0, 7)
    # No days: never.
    assert engine.next_entity_time_fire(at(2026, 11, 26, 20, 0), value, 15, frozenset()) is None
    # A value weeks old still gives a time (the same clock time, estimated).
    fire = engine.next_entity_time_fire(at(2026, 11, 26, 20, 0), value - timedelta(days=40), 0, EVERY_DAY)
    assert (fire.fire, fire.estimated) == (at(2026, 11, 26, 23, 52), True)
    # A value in UTC is read in the home's zone.
    utc = (value - timedelta(minutes=30)).astimezone(ZoneInfo("UTC"))
    fire = engine.next_entity_time_fire(at(2026, 11, 26, 20, 0), utc, 0, EVERY_DAY)
    assert fire.fire == at(2026, 11, 26, 23, 22) and fire.fire.tzinfo == TZ


class _State:
    def __init__(self, state, attributes=None):
        self.state = state
        self.attributes = attributes or {}


def test_parse_entity_time():
    now = at(2026, 11, 26, 20, 0)
    # A timestamp sensor (UTC ISO), read as local.
    parsed = engine.parse_entity_time(_State("2026-11-27T01:30:00+00:00"), None, now)
    assert parsed == at(2026, 11, 27, 4, 30) and parsed.tzinfo == TZ
    # sun.sun's next_rising attribute.
    sun = _State("below_horizon", {"next_rising": "2026-11-27T04:10:00+00:00"})
    assert engine.parse_entity_time(sun, "next_rising", now) == at(2026, 11, 27, 7, 10)
    # A datetime object in an attribute.
    dt_attr = _State("x", {"when": datetime(2026, 11, 27, 3, 0, tzinfo=UTC)})
    assert engine.parse_entity_time(dt_attr, "when", now) == at(2026, 11, 27, 6, 0)
    # input_datetime with a date: local "YYYY-MM-DD HH:MM:SS".
    assert engine.parse_entity_time(_State("2026-11-28 06:45:00"), None, now) == at(2026, 11, 28, 6, 45)
    # A daily time (input_datetime without date, time entities): today's date.
    assert engine.parse_entity_time(_State("06:30:00"), None, now) == at(2026, 11, 26, 6, 30)
    assert engine.parse_entity_time(_State("06:30"), None, now) == at(2026, 11, 26, 6, 30)
    # Unknown, unavailable, unparsable, missing.
    for bad in (_State("unknown"), _State("unavailable"), _State("soon"), _State(""), None):
        assert engine.parse_entity_time(bad, None, now) is None
    assert engine.parse_entity_time(sun, "next_setting", now) is None


def test_rollover_rule():
    # Owner's night alarm: Midnight 23:52 + 15; at 23:52:01 the sensor rolls to the next day's 23:53.
    planned = at(2026, 11, 27, 0, 7)
    old_value = at(2026, 11, 26, 23, 52)
    change_at = at(2026, 11, 26, 23, 52, 1)
    rolled = engine.next_entity_time_fire(change_at, at(2026, 11, 27, 23, 53), 15, EVERY_DAY)
    assert engine.keep_planned(change_at, planned, old_value, rolled.fire)
    # A correction of the value before it passed moves the alarm.
    early = at(2026, 11, 26, 23, 0)
    moved = engine.next_entity_time_fire(early, at(2026, 11, 26, 23, 54), 15, EVERY_DAY)
    assert not engine.keep_planned(early, planned, old_value, moved.fire)
    # A dated value moved to a later day while the old one has not passed yet moves the alarm.
    later = engine.next_entity_time_fire(early, old_value + timedelta(days=2), 15, EVERY_DAY)
    assert not engine.keep_planned(early, planned, old_value, later.fire)
    # A planned fire already past is never kept; nothing planned: nothing kept.
    assert not engine.keep_planned(at(2026, 11, 27, 0, 8), planned, old_value, rolled.fire)
    assert not engine.keep_planned(change_at, None, old_value, rolled.fire)
    # The new candidate less than 12 hours later: a correction, re-planned.
    near = planned + timedelta(hours=11, minutes=59)
    assert not engine.keep_planned(change_at, planned, old_value, near)
    assert engine.keep_planned(change_at, planned, old_value, planned + timedelta(hours=12))
    assert engine.keep_planned(change_at, planned, old_value, None)
