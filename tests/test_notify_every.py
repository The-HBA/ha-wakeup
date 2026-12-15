"""Notify again (v0.6.1): how often a phone gets the next notification while it rings.

"When the sound ends" (the default) waits for the sound's length: a file in the Wake-up folder is
read, a sound only on the devices takes the length set for it in the hub; an unknown length
sends every 30 s. "Every N s" sends at a fixed interval. The person's choice (Settings, a select
entity) is the default; an alarm can choose its own, which wins over a device's set repeat.
"""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wakeup import model
from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON

from .conftest import PERSON, SOUNDS, entity_id, person_data, setup_entry
from .test_alarms import add_alarm, local, move, press
from .test_notify_options import write_wav
from .test_ringer import add_phone, link_trackers, sub_id
from .test_websocket import error, ok

pytestmark = pytest.mark.usefixtures("base_states")


@pytest.fixture
def make_v2(hass: HomeAssistant):
    """A version 2 hub entry with Alex and the given ring devices and hub options (as test_ringer.py's)."""

    def _make(devices: list[dict[str, Any]], options: dict[str, Any] | None = None) -> MockConfigEntry:
        entry = MockConfigEntry(
            domain=DOMAIN,
            title="Wake-up",
            data={},
            version=2,
            minor_version=1,
            options={"sounds": list(SOUNDS), "prayer_entry": None, "home_zone": "zone.home", "panel": True, "tts_engine": None, **(options or {})},
            subentries_data=[
                ConfigSubentryData(data=person_data(ring_devices=devices), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id=PERSON)
            ],
        )
        entry.add_to_hass(hass)
        return entry

    return _make


def set_alarm_field(hass: HomeAssistant, entry, **fields: Any) -> None:
    subentry = entry.subentries[sub_id(entry)]
    data = dict(subentry.data)
    alarms = [dict(a) for a in data["alarms"]]
    alarms[-1].update(fields)
    data["alarms"] = alarms
    hass.config_entries.async_update_subentry(entry, subentry, data=data)


async def iphone(hass: HomeAssistant, make_v2, device: dict[str, Any] | None = None, **options: Any):
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone", **(device or {})}], options or None)
    await setup_entry(hass, entry)
    return entry, calls


# ----- the model ---------------------------------------------------------------------------


def test_alarm_notify_every_is_checked() -> None:
    base = model.new_alarm("Work", {"kind": "clock", "time": "06:30"})
    assert base["notify_every"] is None
    for good in (None, "sound", 15, 30, 300):
        assert model.validate_alarm({**base, "notify_every": good})["notify_every"] == good
    for bad in (14, 301, "30", True, "loud"):
        with pytest.raises(model.ModelError):
            model.validate_alarm({**base, "notify_every": bad})


def test_effective_notify_every_takes_the_person_default() -> None:
    base = model.new_alarm("Work", {"kind": "clock", "time": "06:30"})
    assert model.effective(base, {"notify_every": "60"})["notify_every"] == 60
    assert model.effective(base, {"notify_every": "sound"})["notify_every"] == "sound"
    assert model.effective(base, {})["notify_every"] == "sound"
    assert model.effective({**base, "notify_every": 45}, {"notify_every": "sound"})["notify_every"] == 45
    assert "notify_every" in model.effective(base, {})["defaults"]


# ----- ringing -----------------------------------------------------------------------------


async def test_a_sound_only_on_the_devices_waits_for_its_set_length(hass, make_v2, freezer, media_folder) -> None:
    """The owner's case: a4.wav is on the iPhone only; with its length set, no 30 s repeat."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry, calls = await iphone(hass, make_v2, {"sounds": ["a1.wav"]}, sound_seconds={"a1.wav": 50})
    await press(hass, entity_id(hass, entry, "test"))
    assert calls[-1].data["data"]["push"]["sound"]["name"] == "a1.wav"
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 31))
    assert len(calls) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 51))
    assert len(calls) == 2


async def test_an_unknown_length_still_sends_every_30_s(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry, calls = await iphone(hass, make_v2, {"sounds": ["a1.wav"]})
    await press(hass, entity_id(hass, entry, "test"))
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 31))
    assert len(calls) == 2


async def test_the_person_default_sets_a_fixed_interval(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "long.wav", 43)
    entry, calls = await iphone(hass, make_v2, {"sounds": ["long.wav"]})
    select = entity_id(hass, entry, "notify_every")
    assert hass.states.get(select).state == "sound"
    await hass.services.async_call("select", "select_option", {"entity_id": select, "option": "60"}, blocking=True)
    await hass.async_block_till_done()
    await press(hass, entity_id(hass, entry, "test"))
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 44))
    assert len(calls) == 1  # not when the 43 s sound ends
    await move(hass, freezer, local(2026, 11, 26, 6, 1, 1))
    assert len(calls) == 2


async def test_an_alarm_waits_for_the_sound_over_a_device_repeat(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "long.wav", 43)
    entry, calls = await iphone(hass, make_v2, {"sounds": ["long.wav"], "repeat_seconds": 20})
    await add_alarm(hass, entry, "06:30:00")
    set_alarm_field(hass, entry, notify_every="sound")
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(calls) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 30, 21))
    assert len(calls) == 1  # the device's 20 s gives way to the alarm's choice
    await move(hass, freezer, local(2026, 11, 26, 6, 30, 44))
    assert len(calls) == 2


async def test_an_alarm_interval_wins_over_the_person_default(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "long.wav", 43)
    entry, calls = await iphone(hass, make_v2, {"sounds": ["long.wav"]})
    await add_alarm(hass, entry, "06:30:00")
    set_alarm_field(hass, entry, notify_every=15)
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    await move(hass, freezer, local(2026, 11, 26, 6, 30, 16))
    assert len(calls) == 2


# ----- the view's commands ----------------------------------------------------------------


async def test_view_sets_the_default_the_alarm_and_typed_lengths(hass, make_v2, hass_ws_client, media_folder) -> None:
    entry, _calls = await iphone(hass, make_v2)
    client = await hass_ws_client(hass)
    sid = sub_id(entry)
    await ok(client, type="wakeup/person/update", person=sid, changes={"notify_every": "90"})
    assert hass.states.get(entity_id(hass, entry, "notify_every")).state == "90"
    assert await error(client, type="wakeup/person/update", person=sid, changes={"notify_every": "7"}) == "invalid_format"
    added = (
        await ok(
            client,
            type="wakeup/alarm/add",
            person=sid,
            alarm={"name": "Work", "when": {"kind": "clock", "time": "06:30"}, "notify_every": 120},
        )
    )["alarm"]
    stored = next(a for a in entry.subentries[sid].data["alarms"] if a["id"] == added)
    assert stored["notify_every"] == 120
    await ok(client, type="wakeup/hub/update", changes={"typed_seconds": {"a1.wav": 95, "gone.wav": 10}})
    await hass.async_block_till_done()
    assert hass.config_entries.async_get_entry(entry.entry_id).options["sound_seconds"] == {"a1.wav": 95}
    listed = await ok(client, type="wakeup/sounds/list")
    assert listed["typed_seconds"] == {"a1.wav": 95}


async def test_lengths_follow_the_typed_names(hass, make_v2, hass_ws_client, media_folder) -> None:
    """Review 65a: a name sent with spaces keeps its length; removing a name drops it."""
    entry, _calls = await iphone(hass, make_v2)
    client = await hass_ws_client(hass)
    await ok(client, type="wakeup/hub/update", changes={"typed": [" a1.wav", "a2.wav"], "typed_seconds": {"a1.wav": 40, "a2.wav": 50}})
    await hass.async_block_till_done()
    assert hass.config_entries.async_get_entry(entry.entry_id).options["sound_seconds"] == {"a1.wav": 40, "a2.wav": 50}
    await ok(client, type="wakeup/hub/update", changes={"typed": ["a2.wav"]})
    await hass.async_block_till_done()
    assert hass.config_entries.async_get_entry(entry.entry_id).options["sound_seconds"] == {"a2.wav": 50}
    listed = await ok(client, type="wakeup/sounds/list")
    assert listed["typed_seconds"] == {"a2.wav": 50}


async def test_android_keeps_30_s_when_the_sound_ends(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Pixel", "Android")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone", "sounds": ["a1.wav"]}], {"sound_seconds": {"a1.wav": 90}})
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    first = len(calls)
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 31))
    assert len(calls) > first  # Android plays its own sound: every 30 s


async def test_a_restored_ring_keeps_the_alarms_choice(hass, make_v2, freezer, media_folder) -> None:
    """A ring going on after a reload plans its devices from the alarm again (ring.alarm)."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "long.wav", 43)
    entry, calls = await iphone(hass, make_v2, {"sounds": ["long.wav"]})
    await add_alarm(hass, entry, "06:30:00")
    set_alarm_field(hass, entry, notify_every=15)
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    sent = len(calls)
    await move(hass, freezer, local(2026, 11, 26, 6, 30, 20))
    assert len(calls) > sent  # still every 15 s, not the sound's 43 s
