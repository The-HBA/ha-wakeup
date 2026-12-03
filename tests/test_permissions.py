"""Who sees what (RULES.md 18, #54; ARCHITECTURE.md "Who sees what"): every command for an admin,
the own user, another user and a ``see_everyone`` user."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.auth.const import GROUP_ID_USER
from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import CLIENT_ID, MockConfigEntry

from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON

from .conftest import FOCUS, PERSON, SCRIPT_DEVICE, SOUNDS, setup_entry, v4_person

pytestmark = pytest.mark.usefixtures("base_states")

SAM = "person.sam"
NEW = "person.robin"
LAMP = "light.bedside_lamp"
LAMP_ACTION = {"id": "lamp0001", "name": "Lamp", "kind": "on", "entities": [LAMP], "areas": []}
FOCUS_SET = {"id": "asleep", "name": "Asleep", "condition": "or", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]}
# v0.5 (P5.S5): the v0.4 default set became Asleep at setup, so checks send the set itself.
FOCUS_ONLY = {"condition": "or", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]}
ASLEEP = {**FOCUS_ONLY, "places": {}}
CITY_A = {"id": "citya001", "name": "City A"}
FAJR = {"id": "fajra001", "label": "Fajr", "place": "citya001", "kind": "entity_time", "entity": "sensor.city_a_fajr", "attribute": None}
ROLES = ("admin", "own", "other", "viewer")


@dataclass
class Home:
    """The entry, the subentry ids of Alex and Sam, and one client and user id per role."""

    entry: MockConfigEntry
    alex: str
    sam: str
    clients: dict[str, Any]
    users: dict[str, str]


async def _user(hass: HomeAssistant, name: str) -> tuple[str, str]:
    """A user who is not an admin: (access token, user id)."""
    user = await hass.auth.async_create_user(name, group_ids=[GROUP_ID_USER])
    refresh = await hass.auth.async_create_refresh_token(user, CLIENT_ID)
    return hass.auth.async_create_access_token(refresh), user.id


@pytest.fixture
async def home(hass: HomeAssistant, hass_ws_client, hass_admin_user) -> Home:
    """Alex (linked to the "own" user) and Sam (linked to nobody); the viewer is in see_everyone."""
    hass.states.async_set(LAMP, "off", {"friendly_name": "Bedside lamp"})
    hass.states.async_set(SAM, "home", {"friendly_name": "Sam"})
    hass.states.async_set(NEW, "home", {"friendly_name": "Robin"})
    own, own_id = await _user(hass, "Own")
    other, other_id = await _user(hass, "Other")
    viewer, viewer_id = await _user(hass, "Viewer")
    hass.states.async_set(PERSON, "home", {"friendly_name": "Alex", "user_id": own_id})
    people = [
        ConfigSubentryData(
            data=v4_person(person=who, actions=[dict(LAMP_ACTION)], condition_sets=[dict(FOCUS_SET)]),
            subentry_type=SUBENTRY_PERSON,
            title=title,
            unique_id=who,
        )
        for who, title in ((PERSON, "Alex"), (SAM, "Sam"))
    ]
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=4,
        minor_version=1,
        options={
            "sounds": list(SOUNDS),
            "home_zone": "zone.home",
            "panel": False,
            "tts_engine": None,
            "places": [dict(CITY_A)],
            "triggers": [dict(FAJR)],
            "see_everyone": [viewer_id],
        },
        subentries_data=people,
    )
    entry.add_to_hass(hass)
    await setup_entry(hass, entry)  # before the clients (L7)
    by_person = {s.unique_id: sid for sid, s in entry.subentries.items()}
    return Home(
        entry,
        by_person[PERSON],
        by_person[SAM],
        {"admin": await hass_ws_client(hass), **{role: await hass_ws_client(hass, token) for role, token in (("own", own), ("other", other), ("viewer", viewer))}},
        {"admin": hass_admin_user.id, "own": own_id, "other": other_id, "viewer": viewer_id},
    )


async def ws(client, **msg) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    while (message := await client.receive_json())["type"] == "event":
        pass
    return message


async def new_alarm(home: Home, name: str) -> str:
    answer = await ws(home.clients["admin"], type="wakeup/alarm/add", person=home.alex, alarm={"name": name, "when": {"kind": "clock", "time": "06:00"}})
    assert answer["success"], answer
    return answer["result"]["alarm"]


async def trashed_alarm(home: Home, name: str) -> str:
    alarm = await new_alarm(home, name)
    assert (await ws(home.clients["admin"], type="wakeup/alarm/delete", person=home.alex, alarm=alarm))["success"]
    return alarm


type Make = Callable[[Home, str], Awaitable[dict[str, Any]]]


async def _fixed(msg: dict[str, Any]) -> dict[str, Any]:
    return msg


def fixed(**msg: Any) -> Make:
    return lambda home, role: _fixed(dict(msg))


def on_alex(**msg: Any) -> Make:
    return lambda home, role: _fixed({**msg, "person": home.alex})


async def _alarm_update(home: Home, role: str) -> dict[str, Any]:
    return {"type": "wakeup/alarm/update", "person": home.alex, "alarm": await new_alarm(home, f"U {role}"), "changes": {"enabled": False}}


async def _alarm_delete(home: Home, role: str) -> dict[str, Any]:
    return {"type": "wakeup/alarm/delete", "person": home.alex, "alarm": await new_alarm(home, f"D {role}")}


async def _alarm_restore(home: Home, role: str) -> dict[str, Any]:
    return {"type": "wakeup/alarm/restore", "person": home.alex, "alarm": await trashed_alarm(home, f"R {role}")}


async def _places_add(home: Home, role: str) -> dict[str, Any]:
    return {"type": "wakeup/places/add", "name": f"Town {role}"}


async def _triggers_add(home: Home, role: str) -> dict[str, Any]:
    trigger = {"label": f"Dawn {role}", "place": None, "kind": "entity_time", "entity": "sensor.dawn", "attribute": None}
    return {"type": "wakeup/triggers/add", "trigger": trigger}


async def _see_everyone(home: Home, role: str) -> dict[str, Any]:
    return {"type": "wakeup/hub/update", "changes": {"see_everyone": [home.users["viewer"]]}}


CHANGE = {"admin": True, "own": True, "other": False, "viewer": False}
SEE = {"admin": True, "own": True, "other": False, "viewer": True}
ADMIN = {"admin": True, "own": False, "other": False, "viewer": False}
ANY = dict.fromkeys(ROLES, True)

# command -> (how to make its message for a role, who may)
MATRIX: dict[str, tuple[Make, dict[str, bool]]] = {
    "alarm/add": (on_alex(type="wakeup/alarm/add", alarm={"name": "New", "when": {"kind": "clock", "time": "06:30"}}), CHANGE),
    "alarm/update": (_alarm_update, CHANGE),
    "alarm/delete": (_alarm_delete, CHANGE),
    "alarm/restore": (_alarm_restore, CHANGE),
    "person/update": (on_alex(type="wakeup/person/update", changes={"snooze_minutes": 7}), CHANGE),
    "devices/set": (on_alex(type="wakeup/devices/set", devices=[dict(SCRIPT_DEVICE)]), CHANGE),
    "ring/stop": (on_alex(type="wakeup/ring/stop"), SEE),
    "ring/snooze": (on_alex(type="wakeup/ring/snooze"), SEE),
    "condition_sets/set": (on_alex(type="wakeup/condition_sets/set", sets=[dict(FOCUS_SET)], default_conditions=["asleep"]), CHANGE),
    "asleep/set": (on_alex(type="wakeup/asleep/set", asleep=ASLEEP), CHANGE),  # v0.5 (P5.S5)
    "conditions/check": (on_alex(type="wakeup/conditions/check", conditions=FOCUS_ONLY), SEE),
    "actions/set": (on_alex(type="wakeup/actions/set", actions=[dict(LAMP_ACTION)]), CHANGE),
    "action/test": (on_alex(type="wakeup/action/test", action="lamp0001"), CHANGE),
    "person/remove": (on_alex(type="wakeup/person/remove"), ADMIN),  # Sam: see the test
    "places/set": (fixed(type="wakeup/places/set", places=[dict(CITY_A)]), ADMIN),
    "places/add": (_places_add, ANY),
    "triggers/add": (_triggers_add, ANY),
    "triggers/set": (fixed(type="wakeup/triggers/set", triggers=[dict(FAJR)]), ADMIN),
    "trigger/preview": (fixed(type="wakeup/trigger/preview", trigger=dict(FAJR)), ANY),
    "setup/set": (fixed(type="wakeup/setup/set", state="skipped"), ANY),
    "hub/update": (_see_everyone, ADMIN),
    "entity/states": (fixed(type="wakeup/entity/states", entity_id=LAMP), ANY),
    "targets": (fixed(type="wakeup/targets"), ANY),
}


@pytest.mark.parametrize("command", list(MATRIX))
async def test_each_command_for_each_role(hass: HomeAssistant, home: Home, command: str) -> None:
    """Refused roles get ``unauthorized`` and change nothing; allowed roles succeed."""
    make, allowed = MATRIX[command]
    for role in ("other", "viewer", "own", "admin"):  # the refusals first: nothing may have changed for them
        msg = await make(home, role)
        if command == "person/remove":
            msg["person"] = home.sam
        answer = await ws(home.clients[role], **msg)
        if allowed[role]:
            assert answer["success"], (role, answer)
        else:
            assert not answer["success"] and answer["error"]["code"] == "unauthorized", (role, answer)
        await hass.async_block_till_done()
        if command == "person/remove" and answer["success"]:
            break


async def test_ring_test_own_person_only(hass: HomeAssistant, home: Home) -> None:
    for role in ("other", "viewer"):
        answer = await ws(home.clients[role], type="wakeup/ring/test", person=home.alex)
        assert answer["error"]["code"] == "unauthorized", role
    for role in ("own", "admin"):
        answer = await ws(home.clients[role], type="wakeup/ring/test", person=home.alex)
        assert answer["success"], (role, answer)
        assert (await ws(home.clients["admin"], type="wakeup/ring/stop", person=home.alex))["success"]
        await hass.async_block_till_done()


async def test_the_own_user_cannot_change_another_person(hass: HomeAssistant, home: Home) -> None:
    own = home.clients["own"]
    for msg in (
        {"type": "wakeup/alarm/add", "alarm": {"name": "Sneaky", "when": {"kind": "clock", "time": "06:00"}}},
        {"type": "wakeup/person/update", "changes": {"snooze_minutes": 9}},
        {"type": "wakeup/actions/set", "actions": []},
        {"type": "wakeup/condition_sets/set", "sets": [dict(FOCUS_SET)], "default_conditions": ["asleep"]},
        {"type": "wakeup/asleep/set", "asleep": ASLEEP},
        {"type": "wakeup/ring/stop"},
        {"type": "wakeup/ring/snooze"},
        {"type": "wakeup/conditions/check", "conditions": FOCUS_ONLY},
    ):
        answer = await ws(own, **msg, person=home.sam)
        assert answer["error"]["code"] == "unauthorized", msg
    # The viewer may stop and snooze Sam (a shared screen), never change him.
    assert (await ws(home.clients["viewer"], type="wakeup/ring/stop", person=home.sam))["success"]
    answer = await ws(home.clients["viewer"], type="wakeup/person/update", person=home.sam, changes={"snooze_minutes": 9})
    assert answer["error"]["code"] == "unauthorized"


async def _snapshot(client) -> dict[str, Any]:
    assert (await ws(client, type="wakeup/subscribe"))["success"]
    return (await client.receive_json())["event"]


async def test_the_snapshot_per_user(hass: HomeAssistant, home: Home) -> None:
    seen = {role: await _snapshot(home.clients[role]) for role in ROLES}
    names = {role: [p["name"] for p in snap["people"]] for role, snap in seen.items()}
    assert names == {"admin": ["Alex", "Sam"], "own": ["Alex"], "other": [], "viewer": ["Alex", "Sam"]}
    assert seen["own"]["me"] == {"person": home.alex, "setup": None, "see_everyone": False}
    assert seen["viewer"]["me"] == {"person": None, "setup": None, "see_everyone": True}
    assert seen["admin"]["me"]["see_everyone"] is True
    # Only admins see the see_everyone list; a place lists only the people the user sees.
    assert seen["admin"]["hub"]["see_everyone"] == [home.users["viewer"]]
    assert seen["own"]["hub"]["see_everyone"] == [] and seen["viewer"]["hub"]["see_everyone"] == []
    assert seen["other"]["hub"]["triggers"][0]["used_by"] == []


async def test_setup_state_is_per_user(hass: HomeAssistant, home: Home) -> None:
    own, other = home.clients["own"], home.clients["other"]
    assert (await ws(own, type="wakeup/setup/set", state="done"))["success"]
    assert (await ws(other, type="wakeup/setup/set", state="skipped"))["success"]
    assert (await _snapshot(own))["me"]["setup"] == "done"
    assert (await _snapshot(other))["me"]["setup"] == "skipped"
    assert (await ws(own, type="wakeup/setup/set", state=None))["success"]  # Run the setup again
    assert (await _snapshot(home.clients["own"]))["me"]["setup"] is None
    answer = await ws(own, type="wakeup/setup/set", state="maybe")
    assert answer["error"]["code"] == "invalid_format"
    assert home.entry.runtime_data.store.setup_state(home.users["other"]) == "skipped"


async def test_person_add_for_a_user(hass: HomeAssistant, home: Home) -> None:
    other = home.clients["other"]
    # No person linked to this user: an admin has to make one first.
    answer = await ws(other, type="wakeup/person/add")
    assert answer["error"]["code"] == "not_found" and "admin" in answer["error"]["message"]
    hass.states.async_set(NEW, "home", {"friendly_name": "Robin", "user_id": home.users["other"]})
    # Not someone else's person ...
    answer = await ws(other, type="wakeup/person/add", entity=SAM)
    assert answer["error"]["code"] == "unauthorized"
    # ... but their own, with or without naming it.
    answer = await ws(other, type="wakeup/person/add")
    assert answer["success"], answer
    await hass.async_block_till_done()
    added = home.entry.subentries[answer["result"]["person"]]
    assert added.unique_id == NEW
    snap = await _snapshot(other)
    assert [p["name"] for p in snap["people"]] == ["Robin"] and snap["me"]["person"] == added.subentry_id
    # An admin adds anyone, and must name the person.
    admin = home.clients["admin"]
    assert (await ws(admin, type="wakeup/person/add"))["error"]["code"] == "invalid_format"
    hass.states.async_set("person.kim", "home", {"friendly_name": "Kim"})
    assert (await ws(admin, type="wakeup/person/add", entity="person.kim"))["success"]


async def test_see_everyone_only_takes_known_users(hass: HomeAssistant, home: Home) -> None:
    admin = home.clients["admin"]
    answer = await ws(admin, type="wakeup/hub/update", changes={"see_everyone": ["nobody0"]})
    assert answer["error"]["code"] == "invalid_format"
    assert (await ws(admin, type="wakeup/hub/update", changes={"see_everyone": []}))["success"]
    await hass.async_block_till_done()
    assert home.entry.options["see_everyone"] == []
    assert [p["name"] for p in (await _snapshot(home.clients["viewer"]))["people"]] == []


async def test_other_people_stay_out_of_trigger_and_place_views(hass: HomeAssistant, home: Home) -> None:
    """A user who does not see Sam gets neither Sam's alarm in a TriggerView nor Sam's name in a PlaceView."""
    admin = home.clients["admin"]
    fajr = {"name": "Sam Fajr", "when": {"kind": "trigger", "trigger": FAJR["id"], "offset": 0}}
    assert (await ws(admin, type="wakeup/alarm/add", person=home.sam, alarm=fajr))["success"]
    await hass.async_block_till_done()
    assert (await ws(admin, type="wakeup/person/update", person=home.sam, changes={"place": CITY_A["id"]}))["success"]
    for role, sees_sam in (("admin", True), ("viewer", True), ("own", False), ("other", False)):
        snap = await _snapshot(home.clients[role])
        used_by = [u["name"] for u in snap["hub"]["triggers"][0]["used_by"]]
        people = snap["hub"]["places"][0]["people"]
        assert (used_by, people) == ((["Sam Fajr"], ["Sam"]) if sees_sam else ([], [])), role


async def test_sound_and_appearance_commands_for_each_role(hass: HomeAssistant, home: Home) -> None:
    """Kept from v0.3: sounds/list for any user; rename, the iPhone copy and the home's colours for admins."""
    for role in ROLES:
        client = home.clients[role]
        assert (await ws(client, type="wakeup/sounds/list"))["success"], role
        assert (await ws(client, type="wakeup/appearance/set", scope="me", accent="theme", mode="dark"))["success"], role
        home_look = await ws(client, type="wakeup/appearance/set", scope="home", accent="theme", mode="dark")
        rename = await ws(client, type="wakeup/sounds/rename", name="a1.wav", new_name="b1.wav")
        copy = await ws(client, type="wakeup/sounds/iphone_copy", name="a1.wav")
        if role == "admin":
            assert home_look["success"], home_look
            # Past the permission check (no media folder in this test: another refusal).
            assert rename["error"]["code"] != "unauthorized" and copy["error"]["code"] != "unauthorized"
        else:
            for answer in (home_look, rename, copy):
                assert answer["error"]["code"] == "unauthorized", (role, answer)
