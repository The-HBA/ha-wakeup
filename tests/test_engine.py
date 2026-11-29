"""Tests of the pure scheduling rules."""

from datetime import date, datetime, time
from zoneinfo import ZoneInfo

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
