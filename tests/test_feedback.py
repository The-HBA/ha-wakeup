"""First-install feedback: restore deleted alarms, add alarms in Reconfigure, master switches,
a volume number per ring device, and following entity ID renames."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
import pytest

from .conftest import FOCUS, PERSON, add_city, entity_id, setup_entry, strip_ids
from .test_alarms import add_alarm, local, move, press

pytestmark = pytest.mark.usefixtures("base_states")


def alarms(entry) -> list[dict]:
    return next(iter(entry.subentries.values())).data["alarms"]


async def call(hass, domain: str, service: str, entity: str, **data) -> None:
    await hass.services.async_call(domain, service, {"entity_id": entity, **data}, blocking=True)
    await hass.async_block_till_done()


# ----- restore deleted alarms ------------------------------------------------------


async def test_restore_brings_back_a_deleted_alarm(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))  # a Thursday
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00", "sun_thu")
    await call(hass, "select", "select_option", entity_id(hass, entry, f"alarm_{alarm_id}_sound"), option="a2.wav")
    ids = {k: entity_id(hass, entry, k) for k in (f"alarm_{alarm_id}", f"alarm_{alarm_id}_time")}

    await press(hass, entity_id(hass, entry, f"alarm_{alarm_id}_delete"))
    assert alarms(entry) == []
    assert hass.states.get(entity_id(hass, entry, "deleted_alarms")).state == "1"

    await press(hass, entity_id(hass, entry, "restore_alarm"))
    assert [a["id"] for a in alarms(entry)] == [alarm_id]
    # Same entity IDs as before, so dashboards keep working, and the same values.
    assert {k: entity_id(hass, entry, k) for k in ids} == ids
    assert hass.states.get(ids[f"alarm_{alarm_id}"]).state == "on"
    assert hass.states.get(ids[f"alarm_{alarm_id}_time"]).state == "06:30:00"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_repeat")).state == "sun_thu"
    assert hass.states.get(entity_id(hass, entry, "deleted_alarms")).state == "0"

    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(script_calls) == 1
    assert script_calls[0].data["variables"]["sounds"] == ["a2.wav"]


async def test_restore_with_nothing_deleted_says_so(hass, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            "button", "press", {"entity_id": entity_id(hass, entry, "restore_alarm")}, blocking=True
        )


async def test_restore_newest_first_and_after_a_flow_delete(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    first = await add_alarm(hass, entry, "06:30:00")
    second = await add_alarm(hass, entry, "07:30:00")
    await press(hass, entity_id(hass, entry, f"alarm_{first}_delete"))
    # Delete the second one from Reconfigure.
    result = await _reconfigure(hass, entry, "pick_alarm")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": second})
    await hass.config_entries.subentries.async_configure(result["flow_id"], {"name": "x", "delete": True})
    await hass.async_block_till_done()
    assert alarms(entry) == []
    assert hass.states.get(entity_id(hass, entry, "deleted_alarms")).state == "2"

    await press(hass, entity_id(hass, entry, "restore_alarm"))
    assert [a["id"] for a in alarms(entry)] == [second]
    await press(hass, entity_id(hass, entry, "restore_alarm"))
    assert sorted(a["id"] for a in alarms(entry)) == sorted([first, second])
    assert hass.states.get(entity_id(hass, entry, f"alarm_{first}_time")).state == "06:30:00"


async def test_deleted_alarms_survive_a_reload(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    await press(hass, entity_id(hass, entry, f"alarm_{alarm_id}_delete"))
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await press(hass, entity_id(hass, entry, "restore_alarm"))
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_time")).state == "06:30:00"


# ----- add an alarm in Reconfigure ------------------------------------------------------


async def _reconfigure(hass, entry, choice: str):
    subentry_id = next(iter(entry.subentries))
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "person"),
        context={"source": config_entries.SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    return await hass.config_entries.subentries.async_configure(result["flow_id"], {"next_step_id": choice})


async def test_add_alarm_in_reconfigure(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "add_alarm")
    assert result["step_id"] == "add_alarm"
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"name": "Work", "time": "06:45:00", "repeat": "custom", "days": ["thu"], "sound": "a3.wav", "enabled": True},
    )
    await hass.async_block_till_done()
    assert result["type"] == "abort"
    [alarm] = alarms(entry)
    assert alarm["name"] == "Work"
    assert alarm["days"] == [3]
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm['id']}_time")).state == "06:45:00"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm['id']}")).state == "on"
    await move(hass, freezer, local(2026, 11, 26, 6, 45))
    assert script_calls[0].data["variables"]["sounds"] == ["a3.wav"]
    assert script_calls[0].data["variables"]["title"] == "Work"


# ----- master switches ----------------------------------------------------------------------


async def test_master_switches(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 4, 0))
    city = add_city(
        hass, "Example City", local(2026, 11, 26, 5, 0).isoformat(), local(2026, 11, 26, 12, 0).isoformat()
    )
    entry = make_entry({"prayer_entry": city.entry_id})
    await setup_entry(hass, entry)
    await call(hass, "switch", "turn_on", entity_id(hass, entry, "fajr"))
    await add_alarm(hass, entry, "06:30:00")
    clock, prayer = entity_id(hass, entry, "clock_alarms"), entity_id(hass, entry, "prayer_alarms")
    assert hass.states.get(clock).state == "on"
    assert hass.states.get(prayer).state == "on"
    assert hass.states.get(entity_id(hass, entry, "next_fajr_alarm")).state != "unknown"

    await call(hass, "switch", "turn_off", prayer)
    assert hass.states.get(entity_id(hass, entry, "next_fajr_alarm")).state == "unknown"
    await call(hass, "switch", "turn_off", clock)
    assert hass.states.get(entity_id(hass, entry, "next_alarm")).state == "unknown"
    await move(hass, freezer, local(2026, 11, 26, 6, 31))  # past Fajr (05:00) and the clock alarm
    assert script_calls == []

    # The single switches kept their own state.
    await call(hass, "switch", "turn_on", clock)
    await call(hass, "switch", "turn_on", prayer)
    assert hass.states.get(entity_id(hass, entry, "fajr")).state == "on"
    assert hass.states.get(entity_id(hass, entry, "next_alarm")).state != "unknown"


# ----- volume per ring device ------------------------------------------------------------


async def test_volume_number_per_ring_device(hass, make_entry, script_calls) -> None:
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside"})
    entry = make_entry(ring_devices=[{"entity": PERSON, "volume": 0.7}, {"entity": "media_player.bedside"}])
    await setup_entry(hass, entry)
    phone = entity_id(hass, entry, "ring_person_alex_volume")
    bedside = entity_id(hass, entry, "ring_media_player_bedside_volume")
    assert hass.states.get(phone).state == "70.0"
    assert hass.states.get(bedside).state == "unknown"

    await call(hass, "number", "set_value", phone, value=40)
    await call(hass, "number", "set_value", bedside, value=55)
    await press(hass, entity_id(hass, entry, "test"))
    volumes = {tuple(c.data["variables"]["ring_devices"]): c.data["variables"].get("volume") for c in script_calls}
    assert volumes == {(PERSON,): 0.4, ("media_player.bedside",): 0.55}

    # A volume saved later in Reconfigure wins over the dashboard value.
    subentry = next(iter(entry.subentries.values()))
    result = await _reconfigure(hass, entry, "devices")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"volume": 0.2})
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {})
    await hass.async_block_till_done()
    assert subentry.subentry_id in entry.subentries
    assert hass.states.get(entity_id(hass, entry, "ring_person_alex_volume")).state == "20.0"


# ----- entity ID renames ------------------------------------------------------------------


async def test_renamed_entities_are_followed(hass, make_entry) -> None:
    registry = er.async_get(hass)
    watch = registry.async_get_or_create("binary_sensor", "test", "watch", suggested_object_id="alex_watch")
    bedside = registry.async_get_or_create("media_player", "test", "bedside", suggested_object_id="bedside")
    hass.states.async_set(bedside.entity_id, "idle", {"friendly_name": "Bedside"})
    entry = make_entry(
        asleep_sensors=[watch.entity_id, FOCUS],
        ring_devices=[{"entity": PERSON}, {"entity": bedside.entity_id, "repeat_seconds": 60}],
    )
    await setup_entry(hass, entry)
    await call(hass, "switch", "turn_off", entity_id(hass, entry, "ring_media_player_bedside"))

    registry.async_update_entity(watch.entity_id, new_entity_id="binary_sensor.alex_wrist")
    registry.async_update_entity(bedside.entity_id, new_entity_id="media_player.bedroom")
    await hass.async_block_till_done()

    data = next(iter(entry.subentries.values())).data
    assert data["asleep_sensors"] == ["binary_sensor.alex_wrist", FOCUS]
    assert strip_ids(data["ring_devices"])[1] == {
        "entity": "media_player.bedroom",
        "repeat_seconds": 60,
        "way": "script",
        "script": "script.wake_up",
    }
    # Dashboard values move with the entity.
    assert hass.states.get(entity_id(hass, entry, "ring_media_player_bedroom")).state == "off"


async def test_rename_while_unloaded_is_followed(hass, make_entry) -> None:
    """The listener once lived in the hub: a rename made between two hubs (a reload) was lost."""
    registry = er.async_get(hass)
    bedside = registry.async_get_or_create("media_player", "test", "bedside", suggested_object_id="bedside")
    hass.states.async_set(bedside.entity_id, "idle", {"friendly_name": "Bedside"})
    entry = make_entry(ring_devices=[{"entity": PERSON}, {"entity": bedside.entity_id}])
    await setup_entry(hass, entry)
    await call(hass, "switch", "turn_off", entity_id(hass, entry, "ring_media_player_bedside"))
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    registry.async_update_entity(bedside.entity_id, new_entity_id="media_player.bedroom")
    await hass.async_block_till_done()
    data = next(iter(entry.subentries.values())).data
    assert strip_ids(data["ring_devices"])[1]["entity"] == "media_player.bedroom"

    await setup_entry(hass, entry)
    assert hass.states.get(entity_id(hass, entry, "ring_media_player_bedroom")).state == "off"


async def test_reconfigure_devices_applies_without_a_restart(hass, make_entry, script_calls) -> None:
    """The devices step once edited the subentry's own dicts, so no reload happened."""
    entry = make_entry()
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "devices")
    await hass.config_entries.subentries.async_configure(result["flow_id"], {"repeat_seconds": 45})
    await hass.async_block_till_done()
    await press(hass, entity_id(hass, entry, "test"))
    assert script_calls[0].data["variables"]["repeat_every"] == 45


async def test_renamed_ring_script_is_followed(hass, make_entry, script_calls) -> None:
    """Version 2 keeps the ringing script on each device (#32); a rename follows it there."""
    registry = er.async_get(hass)
    script = registry.async_get_or_create("script", "script", "alex_ring", suggested_object_id="alex_ring")
    hass.states.async_set(script.entity_id, "off")
    entry = make_entry({"ring_script": script.entity_id})
    await setup_entry(hass, entry)
    registry.async_update_entity(script.entity_id, new_entity_id="script.morning_ring")
    hass.states.async_set("script.morning_ring", "off")
    await hass.async_block_till_done()
    assert next(iter(entry.subentries.values())).data["ring_devices"][0]["script"] == "script.morning_ring"
    await press(hass, entity_id(hass, entry, "test"))
    assert script_calls[0].data["entity_id"] == "script.morning_ring"


async def test_add_and_delete_need_a_loaded_entry(hass, make_entry) -> None:
    entry = make_entry(alarms=[{"id": "abc12345", "name": "Gym", "days": []}])
    await setup_entry(hass, entry)
    menu = await _reconfigure(hass, entry, "pick_alarm")
    menu = await hass.config_entries.subentries.async_configure(menu["flow_id"], {"choice": "abc12345"})
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    result = await hass.config_entries.subentries.async_configure(menu["flow_id"], {"name": "Gym", "delete": True})
    assert result["reason"] == "not_loaded"
    assert [a["id"] for a in alarms(entry)] == ["abc12345"]
    result = await _reconfigure(hass, entry, "add_alarm")
    assert result["reason"] == "not_loaded"


async def test_volume_kept_when_reconfigure_is_left_unsaved(hass, make_entry) -> None:
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside"})
    entry = make_entry(ring_devices=[{"entity": PERSON, "volume": 0.7}, {"entity": "media_player.bedside"}])
    await setup_entry(hass, entry)
    phone = entity_id(hass, entry, "ring_person_alex_volume")
    await call(hass, "number", "set_value", phone, value=40)
    result = await _reconfigure(hass, entry, "devices")
    await hass.config_entries.subentries.async_configure(result["flow_id"], {"volume": 0.2})
    hass.config_entries.subentries.async_abort(result["flow_id"])  # closed at the second device
    await hass.async_block_till_done()
    assert hass.states.get(phone).state == "40.0"
