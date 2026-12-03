"""Any action (P4.S8, ARCHITECTURE.md "Any action"): one Home Assistant action call as an action kind.

Validated with HA's own action validation (one ``action`` step, no templates, a known action), run
by ``helpers.script.Script`` under Wake-up's Context, the entities it changes frozen from its
target, and never able to stop a ring. Names are made up."""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

from homeassistant.core import Context, HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import area_registry as ar, entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events

from custom_components.wakeup import actions as action_runs, model
from custom_components.wakeup.snapshot import call_summary

from .conftest import make_v4_entry
from .test_actions import act, action, controller, record, results
from .test_alarms import local, move
from .test_occurrence import AC, BED, night_entry, ringing
from .test_websocket import error, loaded, ok, sub_id, subentry_data, ws

pytestmark = pytest.mark.usefixtures("base_states")

LAMP = "light.bedside_lamp"
SPEAKER = "media_player.bedroom_speaker"


def any_action(action_id: str, name: str, call: Any) -> dict[str, Any]:
    """A library action of kind service: its call in HA's action shape."""
    return {"id": action_id, "name": name, "kind": "service", "entities": [], "areas": [], "call": call}


AC_OFF = any_action("acsvc001", "AC off", {"action": "climate.set_hvac_mode", "target": {"entity_id": [AC]}, "data": {"hvac_mode": "off"}})


# ----- validation -------------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("call", "words"),
    [
        ({"action": "tts.speak", "data": {"message": "Good morning {{ states('sensor.alex_name') }}"}}, "templates"),
        ({"action": "tts.speak", "target": {"entity_id": "{{ 'media_player.x' }}"}}, "templates"),
        ({"action": "tts.speak", "data": {"message": "{% if true %}hi{% endif %}"}}, "templates"),
        ([{"action": "light.turn_on"}, {"action": "light.turn_off"}], "exactly one action step"),
        ([], "exactly one action step"),
        ({"action": "light.turn_on", "delay": 5}, "only one action call"),
        ({"delay": {"seconds": 5}}, "only one action call"),
        ({"action": "light turn on"}, "bad action"),
        ({"action": "light.turn_on", "target": {"zone": ["x"]}}, "unknown key"),
        ({"action": "light.turn_on", "target": {"entity_id": ["not an entity"]}}, "bad entity ID"),
        ("light.turn_on", "must be an object"),
    ],
)
def test_the_model_refuses_templates_more_steps_and_other_shapes(call: Any, words: str) -> None:
    with pytest.raises(model.ModelError, match=words):
        model.validate_action(any_action("svc00001", "Speak", call))


def test_the_model_keeps_one_call_and_names_no_entities() -> None:
    checked = model.validate_action(
        any_action("svc00001", "Speak", [{"action": "tts.speak", "target": {"entity_id": "tts.cloud"}, "data": {"message": "Good morning", "cache": True}}])
    )
    assert checked["call"] == {"action": "tts.speak", "target": {"entity_id": ["tts.cloud"]}, "data": {"message": "Good morning", "cache": True}}
    assert checked["entities"] == [] and checked["areas"] == []
    assert model.validate_action(any_action("svc00002", "Vacuum", {"action": "vacuum.start"}))["call"] == {"action": "vacuum.start", "target": {}, "data": {}}
    with pytest.raises(model.ModelError, match="names its targets in its call"):
        model.validate_action({**any_action("svc00003", "x", {"action": "vacuum.start"}), "entities": [LAMP]})
    assert model.call_entities({"target": {"entity_id": [AC]}, "data": {"entity_id": SPEAKER}}) == [AC, SPEAKER]


async def test_actions_set_checks_each_new_or_changed_call_with_home_assistant(hass, hass_ws_client) -> None:
    record(hass, [], "tts", "speak")
    hass.services.async_register("weather", "get_forecasts", lambda call: {}, supports_response=SupportsResponse.ONLY)
    entry = await make_v4_entry(hass)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)

    def speak(call: Any) -> dict[str, Any]:
        return {"name": "Good morning", "kind": "service", "entities": [], "areas": [], "call": call}

    good = {"action": "tts.speak", "target": {"entity_id": ["tts.cloud"]}, "data": {"media_player_entity_id": SPEAKER, "message": "Good morning"}}
    for bad in (
        {"action": "tts.shout", "data": {"message": "x"}},  # unknown action
        {"action": "weather.get_forecasts", "target": {"entity_id": ["weather.home"]}},  # answers data only
        {"action": "tts.speak", "data": {"message": "{{ now() }}"}},  # a template
        [good, good],  # two steps
    ):
        assert await error(client, type="wakeup/actions/set", person=sid, actions=[speak(bad)]) == "invalid_format"
    message = await ws(client, type="wakeup/actions/set", person=sid, actions=[speak({"action": "tts.shout"})])
    assert "unknown action tts.shout" in message["error"]["message"]
    assert await ok(client, type="wakeup/actions/set", person=sid, actions=[speak(good)]) == {}
    await hass.async_block_till_done()
    (saved,) = subentry_data(entry)["actions"]
    assert saved["kind"] == "service" and saved["call"] == good
    # The action's integration goes away: the stored call is not checked again, so the rest of the
    # library can still be saved (its run reports the failure).
    hass.services.async_remove("tts", "speak")
    lamp = {"name": "Lamp", "kind": "on", "entities": [LAMP], "areas": []}
    assert await ok(client, type="wakeup/actions/set", person=sid, actions=[saved, lamp]) == {}
    changed = {**saved, "call": {**good, "data": {"message": "Wake up"}}}
    assert await error(client, type="wakeup/actions/set", person=sid, actions=[changed, lamp]) == "invalid_format"


# ----- runs ---------------------------------------------------------------------------------------


async def night_with(hass: HomeAssistant, actions: list[dict[str, Any]]):
    """The night alarm of test_occurrence (00:07, rings on the Echo) with these actions at the alarm."""
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")
    sub = next(iter(entry.subentries.values()))
    data = dict(sub.data)
    data["actions"] = actions
    data["alarms"] = [{**data["alarms"][0], "actions": [act(a["id"]) for a in actions]}]
    hass.config_entries.async_update_subentry(entry, sub, data=data)
    await hass.async_block_till_done()
    return entry


async def test_a_run_calls_the_action_with_its_target_and_data_under_wake_up_s_context(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    hvac = record(hass, order, "climate", "set_hvac_mode")
    record(hass, order, "media_player", "play_media")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with(hass, [AC_OFF])
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    assert order == [("climate.set_hvac_mode", [AC]), ("media_player.play_media", "media_player.echo_show")]
    assert dict(hvac[0].data) == {"entity_id": [AC], "hvac_mode": "off"}
    assert hvac[0].context.user_id is None and hvac[0].context.id != Context().id
    assert results(events) == [("night", "acsvc001", "done")]
    assert controller(entry).action_runner.last["acsvc001"]["result"] == "done"
    # Frozen from the target: the "AC is not off" item was checked before AC off ran.
    occurrence = controller(entry).settings["occurrence"]["night"]
    assert occurrence["frozen"] == {AC: True}
    hass.states.async_set(AC, "off")
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 27, 0, 9))
    assert ringing(hass, entry)


@pytest.mark.parametrize("how", ["raises", "unknown", "cannot build"])
async def test_a_failing_call_never_stops_the_ring_or_the_other_actions(hass, freezer, how: str) -> None:
    order: list[tuple[str, Any]] = []
    if how == "raises":
        record(hass, order, "climate", "set_hvac_mode", fail=True)
    record(hass, order, "homeassistant", "turn_on")
    record(hass, order, "media_player", "play_media")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with(hass, [AC_OFF, action("lamp0001", "Bedside lamp", "on", [LAMP])])
    broken = patch.object(action_runs, "build_script", side_effect=action_runs.CallError("bad step"))
    if how == "cannot build":
        broken.start()
    try:
        await move(hass, freezer, local(2026, 11, 27, 0, 7))
    finally:
        if how == "cannot build":
            broken.stop()
    assert ringing(hass, entry)
    assert ("media_player.play_media", "media_player.echo_show") in order
    assert ("homeassistant.turn_on", [LAMP]) in order
    assert sorted(results(events)) == [("night", "acsvc001", "failed"), ("night", "lamp0001", "done")]
    reason = next(e.data["reason"] for e in events if e.data["action"] == "acsvc001")
    assert {"raises": "did not answer", "unknown": "climate.set_hvac_mode", "cannot build": "bad step"}[how] in reason
    assert controller(entry).action_runner.last["acsvc001"]["result"] == "failed"
    # Handled once: a reload does not run it again.
    assert "acsvc001" in controller(entry).settings["occurrence"]["night"]["done"]


async def test_freezing_follows_the_target_and_only_the_action_s_own_domain_in_an_area(hass, freezer) -> None:
    bedroom = ar.async_get(hass).async_create("Bedroom")
    registry = er.async_get(hass)
    for entity in (AC, BED):
        domain, object_id = entity.split(".")
        made = registry.async_get_or_create(domain, "demo", object_id, suggested_object_id=object_id)
        assert made.entity_id == entity
        registry.async_update_entity(entity, area_id=bedroom.id)
    by_area = any_action("acsvc002", "Bedroom AC off", {"action": "climate.set_hvac_mode", "target": {"area_id": [bedroom.id]}, "data": {"hvac_mode": "off"}})
    hvac = record(hass, [], "climate", "set_hvac_mode")
    record(hass, [], "media_player", "play_media")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with(hass, [by_area])
    runner = controller(entry).action_runner
    assert runner.controlled(by_area) == {AC}  # the bed sensor in the same room is never frozen
    script = action_runs.build_script(hass, AC_OFF, "Alex")
    assert runner.controlled(AC_OFF, script) == set(script.referenced_entities) == {AC}
    await script.async_unload()
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    assert dict(hvac[0].data) == {"area_id": [bedroom.id], "hvac_mode": "off"}
    assert controller(entry).settings["occurrence"]["night"]["frozen"] == {AC: True}
    # The bed still decides live.
    hass.states.async_set(BED, "off")
    await hass.async_block_till_done()
    assert not ringing(hass, entry)


async def test_the_test_button_runs_the_call_now_and_reports(hass, freezer) -> None:
    calls: list[ServiceCall] = record(hass, [], "climate", "set_hvac_mode")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 12, 0))
    entry = await night_with(hass, [AC_OFF])
    runner = controller(entry).action_runner
    assert await runner.async_test("acsvc001") == "done"
    assert dict(calls[0].data) == {"entity_id": [AC], "hvac_mode": "off"}
    assert results(events) == [(None, "acsvc001", "done")]

    async def broken(call: ServiceCall) -> None:
        raise HomeAssistantError("no answer")

    hass.services.async_register("climate", "set_hvac_mode", broken)
    assert await runner.async_test("acsvc001") == "failed"
    assert "no answer" in events[-1].data["reason"]


async def test_the_summary_names_the_action_and_its_targets(hass) -> None:
    hass.states.async_set(SPEAKER, "idle", {"friendly_name": "Bedroom speaker"})
    assert call_summary(hass, {"action": "media_player.media_pause", "target": {"entity_id": [SPEAKER]}}) == "media_player.media_pause on Bedroom speaker"
    assert call_summary(hass, {"action": "vacuum.start", "target": {}, "data": {}}) == "vacuum.start"
    area = ar.async_get(hass).async_create("Kitchen")
    assert call_summary(hass, {"action": "light.turn_on", "target": {"area_id": [area.id], "device_id": ["d1"]}}) == "light.turn_on on Kitchen, 1 more target"


async def test_only_admins_write_calls_since_they_run_without_a_user(hass, hass_ws_client) -> None:
    # Wake-up's Context has no user, so HA's admin-only actions (homeassistant.stop) would pass:
    # a user who may change their own person still cannot add or change an Any action (#61).
    from .test_permissions import _user

    record(hass, [], "tts", "speak")
    token, user_id = await _user(hass, "Own")
    hass.states.async_set("person.alex", "home", {"friendly_name": "Alex", "user_id": user_id})
    entry = await make_v4_entry(hass)
    admin, own = await loaded(hass, entry, token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    stop = {"name": "Stop", "kind": "service", "entities": [], "areas": [], "call": {"action": "homeassistant.stop"}}
    assert await error(own, type="wakeup/actions/set", person=sid, actions=[stop]) == "unauthorized"
    speak = {"name": "Speak", "kind": "service", "entities": [], "areas": [], "call": {"action": "tts.speak", "data": {"message": "Hi"}}}
    assert await error(own, type="wakeup/actions/set", person=sid, actions=[speak]) == "unauthorized"
    assert await ok(admin, type="wakeup/actions/set", person=sid, actions=[speak]) == {}
    await hass.async_block_till_done()
    (saved,) = subentry_data(entry)["actions"]
    # The user may keep the admin's call (renamed, beside an entity action), test it, but not change it.
    lamp = {"name": "Lamp", "kind": "on", "entities": [LAMP], "areas": []}
    assert await ok(own, type="wakeup/actions/set", person=sid, actions=[{**saved, "name": "Morning"}, lamp]) == {}
    await hass.async_block_till_done()
    assert await ok(own, type="wakeup/action/test", person=sid, action=saved["id"]) == {"result": "done"}
    changed = {**saved, "call": {**saved["call"], "action": "homeassistant.stop"}}
    assert await error(own, type="wakeup/actions/set", person=sid, actions=[changed]) == "unauthorized"
