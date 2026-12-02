"""``wakeup/entity/states``: the values the state condition offers (ARCHITECTURE.md "Real states")."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.components.recorder.common import async_wait_recording_done

from custom_components.wakeup import entity_states

from .conftest import make_v4_entry, setup_entry

pytestmark = pytest.mark.usefixtures("base_states")


@pytest.fixture
def mock_recorder_before_hass(async_test_recorder: Any) -> None:
    """The recorder's database before ``hass`` (the autouse fixtures make ``hass`` early)."""


async def states(hass: HomeAssistant, hass_ws_client, entity: str, *, read_only_token: str | None = None) -> dict[str, Any]:
    entry = await make_v4_entry(hass)
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass, read_only_token) if read_only_token else await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "wakeup/entity/states", "entity_id": entity})
    answer = await client.receive_json()
    assert answer["success"], answer
    return answer["result"]


async def test_lists_and_fixed_states_without_the_recorder(hass: HomeAssistant, hass_ws_client, hass_read_only_access_token) -> None:
    hass.states.async_set("input_select.mode", "Work", {"options": ["Work", "Holiday", "Sick"]})
    hass.states.async_set("climate.bedroom", "cool", {"hvac_modes": ["off", "cool", "heat", "auto"]})
    hass.states.async_set("binary_sensor.bed", "unavailable")
    hass.states.async_set("zone.office", "0", {"friendly_name": "Office"})
    # Any user may ask (the setup flow and the condition form of a non-admin).
    result = await states(hass, hass_ws_client, "input_select.mode", read_only_token=hass_read_only_access_token)
    assert result == {"states": ["Work", "Holiday", "Sick"], "recorded": False}
    assert entity_states.fixed_states(hass, hass.states.get("climate.bedroom")) == ["cool", "off", "heat", "auto"]
    # Never unknown or unavailable: the fixed on/off states instead.
    assert entity_states.fixed_states(hass, hass.states.get("binary_sensor.bed")) == ["on", "off"]
    person = entity_states.fixed_states(hass, hass.states.get("person.alex"))
    assert person[:2] == ["home", "not_home"] and "Office" in person


async def test_unknown_entity_is_not_found(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await make_v4_entry(hass)
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "wakeup/entity/states", "entity_id": "sensor.nowhere"})
    answer = await client.receive_json()
    assert answer["error"]["code"] == "not_found"
    await client.send_json_auto_id({"type": "wakeup/entity/states", "entity_id": "not an entity"})
    assert (await client.receive_json())["error"]["code"] == "invalid_format"


async def test_the_recorder_adds_past_states(recorder_mock, hass: HomeAssistant, hass_ws_client) -> None:
    sensor = "sensor.washer_phase"
    for value in ("idle", "washing", "unknown", "rinsing", "unavailable", "spinning"):
        hass.states.async_set(sensor, value)
        await hass.async_block_till_done()
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await async_wait_recording_done(hass)
    result = await states(hass, hass_ws_client, sensor)
    assert result["recorded"] is True
    assert result["states"][0] == "spinning"  # the current state first
    assert set(result["states"]) == {"idle", "washing", "rinsing", "spinning"}


async def test_at_most_fifty_states(recorder_mock, hass: HomeAssistant) -> None:
    sensor = "sensor.counter"
    for value in range(60):
        hass.states.async_set(sensor, str(value))
        await hass.async_block_till_done()
    await async_wait_recording_done(hass)
    found, recorded = await entity_states.async_states(hass, sensor)
    assert recorded is True and len(found) == entity_states.MAX_STATES == 50
    assert found[0] == "59"
