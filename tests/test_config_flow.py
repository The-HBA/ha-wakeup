"""Config flow tests: the hub entry, its options and the person subentry."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
import pytest

from custom_components.wakeup.const import DOMAIN

from .conftest import FOCUS, PERSON, setup_entry, strip_ids

pytestmark = pytest.mark.usefixtures("base_states")


async def test_user_flow_creates_the_hub(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "sounds": [" a1.wav ", "a2.wav", "a1.wav", ""],
            "home_zone": "zone.home",
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Wake-up"
    assert result["data"] == {}
    assert result["options"]["sounds"] == ["a1.wav", "a2.wav"]
    assert result["options"]["prayer_entry"] is None
    # Version 2 (#32): no hub scripts; the panel is on by default, no TTS engine yet.
    assert result["options"]["panel"] is True
    assert result["options"]["tts_engine"] is None
    assert "ring_script" not in result["options"]
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert (entry.version, entry.minor_version) == (2, 1)


async def test_only_one_hub(hass: HomeAssistant, make_entry) -> None:
    make_entry()
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_options_flow_changes_and_reloads(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    hass.states.async_set("tts.speaker", "unknown")
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {"sounds": ["b1.wav"], "home_zone": "zone.home", "tts_engine": "tts.speaker", "panel": False},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options["sounds"] == ["b1.wav"]
    assert entry.runtime_data.tts_engine == "tts.speaker"
    assert entry.options["panel"] is False
    assert hass.states.get("switch.alex_wake_up_sound_b1_wav") is not None


async def test_add_person(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    hass.states.async_set("person.sam", "home", {"friendly_name": "Sam"})
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"), context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"person": "person.sam", "asleep_sensors": [FOCUS], "asleep_mode": "all", "ring_devices": []},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    sam = next(s for s in entry.subentries.values() if s.unique_id == "person.sam")
    assert sam.title == "Sam"
    assert sam.data["asleep_mode"] == "all"
    assert sam.data["ring_devices"] == []
    assert sam.data["alarms"] == [] and sam.data["wake_groups"] == []
    # The entry reloaded with Sam's device.
    assert hass.states.get("binary_sensor.sam_wake_up_ringing") is not None


async def test_add_person_twice_aborts(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"), context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"person": PERSON, "asleep_mode": "any"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def _reconfigure(hass: HomeAssistant, entry, step: str):
    subentry_id = next(iter(entry.subentries))
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"),
        context={"source": config_entries.SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    assert result["type"] is FlowResultType.MENU
    return await hass.config_entries.subentries.async_configure(result["flow_id"], {"next_step_id": step})


async def test_reconfigure_person_keeps_device_settings(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry(ring_devices=[{"entity": PERSON, "sounds": ["a2.wav"], "volume": 0.5}])
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "person")
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"asleep_sensors": [FOCUS], "asleep_mode": "any", "ring_devices": [PERSON, "media_player.bedside"]},
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    data = next(iter(entry.subentries.values())).data
    assert data["asleep_sensors"] == [FOCUS]
    # The migrated device keeps the old ringing script (#32); a new device gets its default way.
    assert strip_ids(data["ring_devices"]) == [
        {"entity": PERSON, "sounds": ["a2.wav"], "volume": 0.5, "way": "script", "script": "script.wake_up"},
        {"entity": "media_player.bedside", "way": "media"},
    ]


async def test_reconfigure_devices_one_page_each(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry(ring_devices=[{"entity": PERSON}, {"entity": "media_player.bedside"}])
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "devices")
    assert result["step_id"] == "devices"
    assert result["description_placeholders"]["number"] == "1"
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"sounds": ["a1.wav"], "volume": 0.7})
    assert result["description_placeholders"]["number"] == "2"
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"sounds": ["a3.wav"], "repeat_seconds": 60}
    )
    assert result["type"] is FlowResultType.ABORT
    devices = next(iter(entry.subentries.values())).data["ring_devices"]
    # Each page also saves the way fields of its target (phone options, media options).
    assert strip_ids(devices) == [
        {
            "entity": PERSON,
            "sounds": ["a1.wav"],
            "volume": 0.7,
            "repeat_seconds": None,
            "way": "script",
            "script": "script.wake_up",
            "open_view": "sound_view",
            "alarm_stream_max": True,
        },
        {
            "entity": "media_player.bedside",
            "sounds": ["a3.wav"],
            "volume": None,
            "repeat_seconds": 60,
            "way": "script",
            "script": "script.wake_up",
            "alexa_type": "announce",
        },
    ]


async def test_wake_groups_add_edit_delete(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "add_group")
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"name": "Bedroom", "lights": ["light.bedside"], "brightness_pct": 60, "only_when": ["switch.bedroom_ac"]},
    )
    assert result["type"] is FlowResultType.ABORT
    await hass.async_block_till_done()
    groups = next(iter(entry.subentries.values())).data["wake_groups"]
    assert len(groups) == 1
    group_id = groups[0]["id"]
    assert groups[0]["name"] == "Bedroom" and groups[0]["brightness_pct"] == 60
    assert hass.states.get("switch.alex_wake_up_wake_group_bedroom") is not None

    result = await _reconfigure(hass, entry, "pick_group")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": group_id})
    assert result["step_id"] == "edit_group"
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"name": "Bedroom lamp", "lights": ["light.bedside"], "brightness_pct": 40}
    )
    await hass.async_block_till_done()
    groups = next(iter(entry.subentries.values())).data["wake_groups"]
    assert groups[0]["id"] == group_id and groups[0]["name"] == "Bedroom lamp"

    result = await _reconfigure(hass, entry, "pick_group")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": group_id})
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"name": "Bedroom lamp", "delete": True}
    )
    await hass.async_block_till_done()
    assert next(iter(entry.subentries.values())).data["wake_groups"] == []


async def test_alarm_rename_days_and_delete(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry(alarms=[{"id": "abc12345", "name": "Alarm 1", "days": []}])
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "pick_alarm")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": "abc12345"})
    assert result["step_id"] == "edit_alarm"
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"name": "Gym", "days": ["sun", "tue"]}
    )
    await hass.async_block_till_done()
    alarm = next(iter(entry.subentries.values())).data["alarms"][0]
    assert alarm == {"id": "abc12345", "name": "Gym", "days": [1, 6]}
    # The entity ID stays; the name follows the alarm.
    assert hass.states.get("switch.alex_wake_up_alarm_1").attributes["friendly_name"] == "Alex wake-up Gym"

    result = await _reconfigure(hass, entry, "pick_alarm")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": "abc12345"})
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"name": "Gym", "delete": True})
    await hass.async_block_till_done()
    assert next(iter(entry.subentries.values())).data["alarms"] == []


async def test_menu_hides_empty_lists(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    subentry_id = next(iter(entry.subentries))
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"),
        context={"source": config_entries.SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    assert result["menu_options"] == ["person", "devices", "add_alarm", "add_group"]
