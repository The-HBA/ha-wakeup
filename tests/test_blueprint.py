"""The stand-alone blueprint (blueprints/automation/the-hba/wake_up.yaml) in a running Home Assistant.

Each test copies the file into the test config's blueprints folder, sets up an automation from it on a frozen
clock with mocked notify services, and checks what the phones get. Every name here is made up.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from datetime import datetime, timedelta
from pathlib import Path
import shutil
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import device_registry as dr
from homeassistant.setup import async_setup_component
import homeassistant.util.dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

BLUEPRINT = Path(__file__).parent.parent / "blueprints" / "automation" / "the-hba" / "wake_up.yaml"
FOCUS = "binary_sensor.alex_focus"
FAJR = "sensor.alex_fajr"
AUTOMATION = "automation.alex_alarm"


def local(y: int, mo: int, d: int, h: int, mi: int, s: int = 0) -> datetime:
    return datetime(y, mo, d, h, mi, s, tzinfo=dt_util.get_default_time_zone())


async def settle() -> None:
    """Let the automation run until it waits again. Not hass.async_block_till_done(): it waits for the running
    automation, which waits on a timer of the frozen clock, so it would never return."""
    for _ in range(200):
        await asyncio.sleep(0)


async def move(hass: HomeAssistant, freezer: FrozenDateTimeFactory, when: datetime) -> None:
    """Move the clock a little past `when` (a timer due at exactly now never runs, L9)."""
    when = when + timedelta(milliseconds=100)
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await settle()


async def step(hass: HomeAssistant, freezer: FrozenDateTimeFactory, seconds: float) -> None:
    await move(hass, freezer, dt_util.now() + timedelta(seconds=seconds))


@pytest.fixture(autouse=True)
async def home(hass: HomeAssistant, tmp_path: Path) -> AsyncIterator[None]:
    """The blueprint in the test config's blueprints folder, a time zone, a focus sensor that is on."""
    hass.config.config_dir = str(tmp_path)
    target = tmp_path / "blueprints" / "automation" / "the-hba"
    target.mkdir(parents=True)
    shutil.copy(BLUEPRINT, target / "wake_up.yaml")
    await hass.config.async_set_time_zone("Europe/Istanbul")
    hass.states.async_set(FOCUS, "on", {"friendly_name": "Alex Focus"})
    yield
    # Turning the automations off detaches their triggers and stops a ring, so no timer outlives the test.
    if hass.services.has_service("automation", "turn_off"):
        await hass.services.async_call("automation", "turn_off", {"entity_id": "all", "stop_actions": True})
        await settle()
    # The phones' entries are marked loaded only for the blueprint's check; unloading them would import mobile_app.
    for entry in hass.config_entries.async_entries("mobile_app"):
        entry.mock_state(hass, ConfigEntryState.NOT_LOADED)


def add_phone(hass: HomeAssistant, name: str) -> tuple[str, list[ServiceCall]]:
    """A Companion app phone: its mobile_app entry, its device and its notify service."""
    app = MockConfigEntry(domain="mobile_app", title=name, data={"device_name": name})
    app.add_to_hass(hass)
    app.mock_state(hass, ConfigEntryState.LOADED)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=app.entry_id, identifiers={("mobile_app", name)}, name=name
    )
    service = "mobile_app_" + name.lower().replace(" ", "_")
    return device.id, async_mock_service(hass, "notify", service)


async def setup_alarm(hass: HomeAssistant, **inputs: Any) -> None:
    config = {
        "automation": [
            {
                "id": "alex_alarm",
                "alias": "Alex alarm",
                "use_blueprint": {"path": "the-hba/wake_up.yaml", "input": inputs},
            }
        ]
    }
    assert await async_setup_component(hass, "automation", config)
    await settle()
    assert hass.states.get(AUTOMATION).state == "on"


def rings(calls: list[ServiceCall]) -> list[ServiceCall]:
    return [c for c in calls if c.data["message"].startswith("Good morning. It is")]


def messages(calls: list[ServiceCall]) -> list[str]:
    return [c.data["message"] for c in calls]


async def press(hass: HomeAssistant, call: ServiceCall, title: str) -> None:
    """Press a notification button as the Companion app does."""
    action = next(a["action"] for a in call.data["data"]["actions"] if a["title"].startswith(title))
    hass.bus.async_fire("mobile_app_notification_action", {"action": action})
    await settle()


def running(hass: HomeAssistant) -> int:
    return hass.states.get(AUTOMATION).attributes.get("current", 0)


ASLEEP = [{"condition": "state", "entity_id": FOCUS, "state": "on"}]


async def test_rings_at_the_clock_time_on_chosen_days_only(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 25, 5, 0))  # a Wednesday
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:30:00", days=["thu", "fri"], phones=[phone])

    await move(hass, freezer, local(2026, 11, 25, 6, 30))
    assert calls == []  # Wednesday is not chosen
    await move(hass, freezer, local(2026, 11, 26, 6, 29, 59))
    assert calls == []
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(rings(calls)) == 1  # Thursday at 06:30
    await step(hass, freezer, 30)
    assert len(rings(calls)) == 2  # a new round every 30 s


async def test_an_empty_time_entity_is_accepted_and_the_entity_wins_when_set(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """The entity trigger stays valid while its input is empty (disabled); a chosen entity disables the clock time."""
    freezer.move_to(local(2026, 11, 26, 4, 0))
    hass.states.async_set(FAJR, "2026-11-26T02:30:00+00:00", {"device_class": "timestamp"})  # 05:30 local
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(
        hass, alarm_time="04:30:00", time_entity=FAJR, offset={"hours": 0, "minutes": -15, "seconds": 0}, phones=[phone]
    )
    await move(hass, freezer, local(2026, 11, 26, 4, 30))
    assert calls == []  # the clock time is off while an entity is chosen
    await move(hass, freezer, local(2026, 11, 26, 5, 14, 59))
    assert calls == []
    await move(hass, freezer, local(2026, 11, 26, 5, 15))  # Fajr minus 15 minutes
    assert len(rings(calls)) == 1


async def test_no_time_entity_input_at_all(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    """Inputs left out take their defaults: 06:00, every day, always rings."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert len(rings(calls)) == 1


async def test_asleep_conditions_false_no_ring_and_no_actions(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    wake = async_mock_service(hass, "test", "wake")
    stop = async_mock_service(hass, "test", "stop")
    await setup_alarm(
        hass,
        alarm_time="06:00:00",
        asleep_conditions=ASLEEP,
        phones=[phone],
        wake_actions=[{"action": "test.wake"}],
        stop_actions=[{"action": "test.stop"}],
    )
    hass.states.async_set(FOCUS, "off")
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await step(hass, freezer, 60)
    assert calls == [] and wake == [] and stop == []


async def test_both_payloads_on_every_phone(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    tablet, tablet_calls = add_phone(hass, "Alex Tab")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone, tablet], sound="Church bell.wav")
    await move(hass, freezer, local(2026, 11, 26, 6, 0))

    for got in (calls, tablet_calls):
        (ring,) = rings(got)
        assert ring.data["title"] == "Alex alarm"
        assert ring.data["message"] == "Good morning. It is 06:00."
        data = ring.data["data"]
        assert data["push"] == {
            "sound": {"name": "Church bell.wav", "critical": 1, "volume": 1},
            "interruption-level": "critical",
        }
        assert data["channel"] == "alarm_stream"
        assert data["priority"] == "high"
        assert data["ttl"] == 0
        assert data["tag"].startswith("wakeup-")
        assert [a["title"] for a in data["actions"]] == ["Snooze 5 min", "Stop"]
        assert all(a["action"].startswith(("WAKEUP_STOP_", "WAKEUP_SNOOZE_")) for a in data["actions"])
    assert rings(calls)[0].data["data"]["tag"] == rings(tablet_calls)[0].data["data"]["tag"]


async def test_stop_ends_it_and_runs_the_stop_actions(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    wake = async_mock_service(hass, "test", "wake")
    stop = async_mock_service(hass, "test", "stop")
    await setup_alarm(
        hass,
        alarm_time="06:00:00",
        phones=[phone],
        wake_actions=[{"action": "test.wake"}],
        stop_actions=[{"action": "test.stop"}],
    )
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert len(wake) == 1 and stop == []
    await step(hass, freezer, 10)
    await press(hass, rings(calls)[0], "Stop")

    assert running(hass) == 0
    assert len(stop) == 1
    tag = rings(calls)[0].data["data"]["tag"]
    assert calls[-1].data == {"message": "clear_notification", "data": {"tag": tag}}  # no final note after Stop
    count = len(calls)
    await step(hass, freezer, 120)
    assert len(calls) == count


async def test_an_old_runs_button_does_nothing(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    """Button ids are unique to the run: another run's Stop leaves this ring going."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_STOP_an-old-run"})
    await settle()
    await step(hass, freezer, 30)
    assert running(hass) == 1 and len(rings(calls)) == 2


async def test_snooze_waits_counts_and_hides_the_button_when_none_is_left(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone], snooze_minutes=7, snooze_count=2)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))

    for left in (2, 1):
        ring = rings(calls)[-1]
        assert [a["title"] for a in ring.data["data"]["actions"]] == ["Snooze 7 min", "Stop"]
        before = len(rings(calls))
        await press(hass, ring, "Snooze")
        assert calls[-1].data["message"] == "clear_notification"
        await step(hass, freezer, 7 * 60 - 1)
        assert len(rings(calls)) == before, f"rang during snooze ({left} left)"
        await step(hass, freezer, 1)
        assert len(rings(calls)) == before + 1

    assert [a["title"] for a in rings(calls)[-1].data["data"]["actions"]] == ["Stop"]
    # A late Snooze press from an old notification no longer snoozes.
    hass.bus.async_fire("mobile_app_notification_action", {"action": ring.data["data"]["actions"][0]["action"]})
    await settle()
    await step(hass, freezer, 30)
    assert rings(calls)[-1].data["data"]["actions"][0]["title"] == "Stop"
    assert running(hass) == 1


async def test_no_snooze_button_with_zero_snoozes(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone], snooze_count=0)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert [a["title"] for a in rings(calls)[0].data["data"]["actions"]] == ["Stop"]


async def test_the_ring_ends_after_ring_minutes_with_the_final_note(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    stop = async_mock_service(hass, "test", "stop")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone], ring_minutes=5, stop_actions=[{"action": "test.stop"}])
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    for _ in range(9):
        await step(hass, freezer, 30)
    assert running(hass) == 1 and stop == []
    await step(hass, freezer, 30)  # 06:05

    assert running(hass) == 0
    assert len(rings(calls)) == 10
    clear, note = calls[-2:]
    assert clear.data["message"] == "clear_notification"
    assert note.data["message"] == "No response after 5 min"
    assert note.data["data"]["push"] == {"sound": "none", "interruption-level": "active"}
    assert note.data["data"]["tag"] == clear.data["data"]["tag"]
    assert len(stop) == 1


async def test_a_snooze_adds_its_minutes_to_the_ring_time(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone], ring_minutes=5, snooze_minutes=5)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await press(hass, rings(calls)[0], "Snooze")
    await move(hass, freezer, local(2026, 11, 26, 6, 5))  # snooze over: rings again
    await move(hass, freezer, local(2026, 11, 26, 6, 9, 30))
    assert running(hass) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert running(hass) == 0
    assert calls[-1].data["message"] == "No response after 10 min"


async def test_waking_mid_ring_ends_it(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    stop = async_mock_service(hass, "test", "stop")
    await setup_alarm(
        hass, alarm_time="06:00:00", asleep_conditions=ASLEEP, phones=[phone], stop_actions=[{"action": "test.stop"}]
    )
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await step(hass, freezer, 30)
    assert len(rings(calls)) == 2
    hass.states.async_set(FOCUS, "off")
    await step(hass, freezer, 30)

    assert running(hass) == 0
    assert len(rings(calls)) == 2
    assert calls[-1].data["message"] == "Finally! Good morning."
    assert len(stop) == 1


async def test_a_failing_wake_action_or_a_missing_phone_does_not_hold_the_ring(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """RULES.md 8: a broken wake action or a phone without its notify service never stops the alarm."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    gone = MockConfigEntry(domain="mobile_app", title="Old Phone", data={"device_name": "Old Phone"})
    gone.add_to_hass(hass)
    old = dr.async_get(hass).async_get_or_create(
        config_entry_id=gone.entry_id, identifiers={("mobile_app", "Old Phone")}, name="Old Phone"
    )
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(
        hass,
        alarm_time="06:00:00",
        phones=[old.id, phone],
        wake_actions=[{"action": "test.not_there"}, {"delay": "00:20:00"}],
    )
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert len(rings(calls)) == 1
    await step(hass, freezer, 30)
    assert len(rings(calls)) == 2


async def test_a_second_fire_while_ringing_is_dropped(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await hass.services.async_call("automation", "trigger", {"entity_id": AUTOMATION})
    await settle()
    assert running(hass) == 1
    assert len({c.data["data"]["tag"] for c in rings(calls)}) == 1


async def test_a_time_only_input_datetime_with_an_offset_across_midnight(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """00:10 minus 15 minutes rings at 23:55 the evening before, and not at midnight."""
    freezer.move_to(local(2026, 11, 26, 23, 0))
    hass.states.async_set("input_datetime.alex_wake", "00:10:00", {"has_date": False, "has_time": True})
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(
        hass, time_entity="input_datetime.alex_wake", offset={"hours": 0, "minutes": -15, "seconds": 0}, phones=[phone]
    )
    await move(hass, freezer, local(2026, 11, 26, 23, 54))
    assert calls == []
    await move(hass, freezer, local(2026, 11, 26, 23, 55))
    assert len(rings(calls)) == 1
    await press(hass, rings(calls)[0], "Stop")  # the trigger keeps its state across midnight
    assert running(hass) == 0
    count = len(calls)
    await move(hass, freezer, local(2026, 11, 27, 0, 0))
    await move(hass, freezer, local(2026, 11, 27, 0, 10))
    assert len(calls) == count  # nothing at midnight or at 00:10; next ring 23:55


async def test_an_input_datetime_with_a_date_rings_at_the_next_minute_start(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """The entity's time fires at the first minute start at or after it (the template renders once a minute)."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    at = local(2026, 11, 26, 5, 30, 20)
    hass.states.async_set(
        "input_datetime.alex_wake",
        "2026-11-26 05:30:20",
        {"has_date": True, "has_time": True, "timestamp": at.timestamp()},
    )
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, time_entity="input_datetime.alex_wake", phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    await move(hass, freezer, local(2026, 11, 26, 5, 30, 30))
    assert calls == []
    await move(hass, freezer, local(2026, 11, 26, 5, 31))
    assert len(rings(calls)) == 1


async def test_an_unknown_entity_time_never_rings(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    hass.states.async_set(FAJR, "unknown", {"device_class": "timestamp"})
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="05:30:00", time_entity=FAJR, phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert calls == []


async def test_a_phone_renamed_in_home_assistant_still_rings(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    """The notify service keeps the name the app registered; a name given in Home Assistant does not change it."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    dr.async_get(hass).async_update_device(phone, name_by_user="Bedside")
    await setup_alarm(hass, phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert len(rings(calls)) == 1



async def test_an_entity_coming_back_later_the_same_day_does_not_ring_again(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """A prayer sensor that goes unavailable at 14:00 (a reload) and returns with today's time stays quiet."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    hass.states.async_set(FAJR, "2026-11-26T02:30:00+00:00", {"device_class": "timestamp"})  # 05:30 local
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, time_entity=FAJR, phones=[phone])
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    assert len(rings(calls)) == 1
    await press(hass, rings(calls)[0], "Stop")
    count = len(calls)
    await move(hass, freezer, local(2026, 11, 26, 14, 0))
    hass.states.async_set(FAJR, "unavailable", {"device_class": "timestamp"})
    await settle()
    hass.states.async_set(FAJR, "2026-11-26T02:30:00+00:00", {"device_class": "timestamp"})
    await settle()
    await move(hass, freezer, local(2026, 11, 26, 14, 1))
    assert len(calls) == count


async def test_moving_the_time_to_before_now_does_not_ring(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 10, 0))
    hass.states.async_set("input_datetime.alex_wake", "11:00:00", {"has_date": False, "has_time": True})
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, time_entity="input_datetime.alex_wake", phones=[phone])
    hass.states.async_set("input_datetime.alex_wake", "09:00:00", {"has_date": False, "has_time": True})
    await settle()
    await move(hass, freezer, local(2026, 11, 26, 10, 1))
    await move(hass, freezer, local(2026, 11, 26, 11, 0))
    assert calls == []


async def test_the_timeout_note_counts_snoozed_minutes(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    phone, calls = add_phone(hass, "Alex Phone")
    await setup_alarm(hass, alarm_time="06:00:00", phones=[phone], ring_minutes=5, snooze_minutes=5)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await press(hass, rings(calls)[0], "Snooze")
    await move(hass, freezer, local(2026, 11, 26, 6, 5))
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert running(hass) == 0
    assert calls[-1].data["message"] == "No response after 10 min"
