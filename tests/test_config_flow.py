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
    # Version 3: triggers are made in the view; no prayer entry any more. Version 4: places too.
    assert result["options"]["triggers"] == [] and "prayer_entry" not in result["options"]
    assert result["options"]["places"] == []
    # Version 2 (#32): no hub scripts; the panel is on by default, no TTS engine yet.
    assert result["options"]["panel"] is True
    assert result["options"]["tts_engine"] is None
    assert "ring_script" not in result["options"]
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert (entry.version, entry.minor_version) == (5, 1)  # v0.5 (P5.S5)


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
    assert entry.options["triggers"] == []  # the view's triggers stay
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
        {"person": "person.sam", "ring_devices": []},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    sam = next(s for s in entry.subentries.values() if s.unique_id == "person.sam")
    assert sam.title == "Sam"
    assert sam.data["ring_devices"] == []
    # Version 5: asleep has no conditions (asleep, #47) anywhere, the library is empty, no actions, no alarms.
    assert sam.data["asleep"] == {"condition": "and", "conditions": [], "places": {}}
    assert sam.data["condition_sets"] == [] and sam.data["default_conditions"] == []
    assert "default_set" not in sam.data and "conditions" not in sam.data
    assert sam.data["alarms"] == [] and sam.data["actions"] == []
    assert "asleep_sensors" not in sam.data and "wake_groups" not in sam.data
    # The entry reloaded with Sam's device.
    assert hass.states.get("binary_sensor.sam_wake_up_ringing") is not None


async def test_add_person_twice_aborts(hass: HomeAssistant, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"), context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"person": PERSON}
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
        {"ring_devices": [PERSON, "media_player.bedside"]},
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    data = next(iter(entry.subentries.values())).data
    assert data["asleep"]["conditions"][0]["entity_id"] == FOCUS  # kept (set in the view)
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


async def test_reconfigure_keeps_only_the_person_and_devices(hass: HomeAssistant, make_entry) -> None:
    """Alarms, triggers, actions and conditions are edited in the view (RULES.md 9, ARCHITECTURE.md)."""
    entry = make_entry(alarms=[{"id": "abc12345", "name": "Gym", "days": []}])
    await setup_entry(hass, entry)
    subentry_id = next(iter(entry.subentries))
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"),
        context={"source": config_entries.SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    assert result["menu_options"] == ["person", "devices"]
