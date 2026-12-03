"""The sounds folder (#27, #29): setup, list, downloads, upload and delete, rename, ring-time look."""

from __future__ import annotations

import asyncio
from http import HTTPStatus
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import aiohttp
from homeassistant.components.http.auth import async_sign_path
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
import pytest

from custom_components.wakeup.const import DOMAIN

from .conftest import PERSON, SOUNDS, entity_id, setup_entry
from .test_alarms import add_alarm, local, move, press
from .test_audio import make_caf_pcm, make_wav, mp3_cbr
from .test_config_flow import _reconfigure
from .test_review import ring_calls

pytestmark = pytest.mark.usefixtures("base_states")


def sounds_dir(media: Path) -> Path:
    path = media / "wakeup"
    path.mkdir(parents=True, exist_ok=True)
    return path


def has_entity(hass: HomeAssistant, entry, key: str) -> bool:
    try:
        entity_id(hass, entry, key)
    except KeyError:
        return False
    return True


async def ws(client, **msg):
    await client.send_json_auto_id(msg)
    return await client.receive_json()


async def clients_before_the_clock_moves(hass: HomeAssistant, hass_ws_client):
    """A websocket client made before a frozen clock moves (its token must be valid when it
    connects); Wake-up's views are registered first, as the web server's routes freeze then."""
    assert await async_setup_component(hass, DOMAIN, {})
    return await hass_ws_client(hass)


async def select(hass: HomeAssistant, entity: str, option: str) -> None:
    await hass.services.async_call("select", "select_option", {"entity_id": entity, "option": option}, blocking=True)


# ----- the folder ---------------------------------------------------------------------------


async def test_setup_creates_the_folder(hass, make_entry, media_folder) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    assert (media_folder / "wakeup").is_dir()
    assert entry.runtime_data.media_reason is None
    assert entry.runtime_data.sounds == SOUNDS


async def test_sound_list_is_folder_files_then_typed_names(hass, make_entry, media_folder) -> None:
    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 1)
    (folder / "a1.wav").write_bytes(b"x")  # also typed: listed once
    (folder / ".hidden.wav").write_bytes(b"x")
    (folder / "sub").mkdir()
    entry = make_entry()
    await setup_entry(hass, entry)
    hub = entry.runtime_data
    assert hub.sounds == ["a1.wav", "bell.caf", "a2.wav", "a3.wav"]
    assert hub.typed_sounds == SOUNDS
    assert has_entity(hass, entry, "sound_bell_caf")
    alarm_id = await add_alarm(hass, entry)
    state = hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_sound"))
    assert state.attributes["options"] == ["random", "a1.wav", "bell.caf", "a2.wav", "a3.wav"]


async def test_device_pools_in_reconfigure_offer_folder_files(hass, make_entry, media_folder) -> None:
    make_caf_pcm(sounds_dir(media_folder) / "bell.caf", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    result = await _reconfigure(hass, entry, "devices")
    field = next(v for k, v in result["data_schema"].schema.items() if k == "sounds")
    assert field.config["options"] == ["bell.caf", *SOUNDS]


async def test_no_media_dir_means_typed_names_only(hass, make_entry, hass_ws_client) -> None:
    hass.config.media_dirs = {}
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    answer = await ws(client, type="wakeup/sounds/list")
    assert answer["success"]
    result = answer["result"]
    assert result["media_ok"] is False
    assert result["reason"] == "no_media_dir"
    assert "no local media folder" in result["reason_text"]
    assert result["folder_id"] is None
    assert result["files"] == []
    assert result["typed"] == SOUNDS
    assert result["sounds"] == SOUNDS
    assert result["help"]["android"].startswith("Android phones ring on the alarm stream")
    answer = await ws(client, type="wakeup/sounds/rename", name="a1.wav", new_name="b1")
    assert answer["error"]["code"] == "not_found"


async def test_a_folder_that_cannot_be_made_is_reported_and_retried(hass, make_entry, media_folder, hass_ws_client) -> None:
    media_folder.parent.mkdir(parents=True, exist_ok=True)
    media_folder.write_bytes(b"not a folder")
    entry = make_entry()
    await setup_entry(hass, entry)
    assert entry.runtime_data.media_reason == "folder_error"
    assert entry.runtime_data.sounds == SOUNDS
    client = await hass_ws_client(hass)
    result = (await ws(client, type="wakeup/sounds/list"))["result"]
    assert (result["media_ok"], result["reason"]) == (False, "folder_error")
    media_folder.unlink()
    result = (await ws(client, type="wakeup/sounds/list"))["result"]
    assert result["media_ok"] is True
    assert (media_folder / "wakeup").is_dir()


async def test_list_without_a_loaded_hub(hass, hass_ws_client) -> None:
    assert await async_setup_component(hass, DOMAIN, {})
    client = await hass_ws_client(hass)
    answer = await ws(client, type="wakeup/sounds/list")
    assert answer["error"]["code"] == "not_found"
    answer = await ws(client, type="wakeup/sounds/rename", name="a.wav", new_name="b")
    assert answer["error"]["code"] == "not_found"


# ----- list and downloads -----------------------------------------------------------------


async def test_list_gives_lengths_help_and_signed_downloads(
    hass, make_entry, media_folder, hass_ws_client, hass_client_no_auth
) -> None:
    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 3)
    make_wav(folder / "long rooster.wav", 31)
    (folder / "birds.mp3").write_bytes(mp3_cbr(5))
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    result = (await ws(client, type="wakeup/sounds/list"))["result"]
    assert result["media_ok"] is True
    assert result["folder_id"] == "media-source://media_source/local/wakeup"
    files = {f["name"]: f for f in result["files"]}
    assert list(files) == ["bell.caf", "birds.mp3", "long rooster.wav"]
    bell, birds, rooster = files["bell.caf"], files["birds.mp3"], files["long rooster.wav"]
    assert (bell["seconds"], bell["iphone_ok"], bell["playable"]) == (3.0, True, False)
    assert bell["type"] == "audio/x-caf"
    assert bell["media_id"] == "media-source://media_source/local/wakeup/bell.caf"
    assert (birds["seconds"], birds["iphone_ok"], birds["playable"]) == (5.0, False, True)
    # No 30-second limit (L17: iPhone critical alerts play long sounds): nothing marks a long sound.
    assert (rooster["seconds"], rooster["iphone_ok"]) == (31.0, True)
    assert "too_long" not in rooster
    assert rooster["size"] == (folder / "long rooster.wav").stat().st_size
    assert result["typed"] == SOUNDS
    assert result["types"][".caf"] == "audio/x-caf"
    assert "iphone_max_seconds" not in result and "max_seconds" not in result["help"]["iphone"]
    assert "30" not in result["help"]["iphone"]["note"]
    assert "Import custom sound" in " ".join(result["help"]["iphone"]["steps"])
    assert result["help"]["iphone"]["formats"] == ["wav", "caf", "aiff"]

    http = await hass_client_no_auth()
    response = await http.get(bell["url"])
    assert response.status == HTTPStatus.OK
    assert response.headers["Content-Type"] == "audio/x-caf"
    assert response.headers["Content-Disposition"] == "attachment; filename*=UTF-8''bell.caf"
    assert await response.read() == (folder / "bell.caf").read_bytes()
    response = await http.get(rooster["url"])
    assert response.status == HTTPStatus.OK
    assert response.headers["Content-Type"] == "audio/wav"
    # Without a signature, or a signature for another file, nothing is served.
    assert (await http.get("/api/wakeup/sound/bell.caf")).status == HTTPStatus.UNAUTHORIZED
    assert (await http.get(bell["url"].replace("bell.caf", "birds.mp3"))).status == HTTPStatus.UNAUTHORIZED


async def test_download_links_survive_odd_names(hass, make_entry, media_folder, hass_ws_client, hass_client_no_auth) -> None:
    folder = sounds_dir(media_folder)
    names = ["a#b.wav", "100%.wav", "why?.wav", "ödül.wav"]
    for name in names:
        make_wav(folder / name, 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    files = (await ws(client, type="wakeup/sounds/list"))["result"]["files"]
    http = await hass_client_no_auth()
    for info in files:
        response = await http.get(info["url"])
        assert response.status == HTTPStatus.OK, info["name"]
        assert await response.read() == (folder / info["name"]).read_bytes()
    assert sorted(f["name"] for f in files) == sorted(names)


async def test_download_view_refuses_what_is_not_a_folder_file(hass, make_entry, media_folder, hass_client) -> None:
    folder = sounds_dir(media_folder)
    (media_folder / "secret.wav").write_bytes(b"x")
    (folder / ".hidden.wav").write_bytes(b"x")
    entry = make_entry()
    await setup_entry(hass, entry)
    http = await hass_client()
    for path in ("gone.wav", ".hidden.wav", "..%2Fsecret.wav", "%2E%2E"):
        status = (await http.get(f"/api/wakeup/sound/{path}")).status
        assert status in (HTTPStatus.NOT_FOUND, HTTPStatus.BAD_REQUEST), path
    make_wav(folder / "a.wav", 1)
    assert (await http.get("/api/wakeup/sound/a.wav")).status == HTTPStatus.OK
    hass.config.media_dirs = {}
    assert (await http.get("/api/wakeup/sound/a.wav")).status == HTTPStatus.NOT_FOUND


async def test_download_signature_expires_after_an_hour(hass, make_entry, media_folder, hass_client_no_auth, hass_access_token) -> None:
    make_wav(sounds_dir(media_folder) / "a.wav", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    token = hass.auth.async_validate_access_token(hass_access_token)
    from datetime import timedelta

    url = async_sign_path(hass, "/api/wakeup/sound/a.wav", timedelta(seconds=-1), refresh_token_id=token.id)
    http = await hass_client_no_auth()
    assert (await http.get(url)).status == HTTPStatus.UNAUTHORIZED


# ----- upload and delete through Home Assistant's local media (#29) --------------------------


async def test_upload_and_delete_through_home_assistant_media(
    hass, make_entry, media_folder, hass_ws_client, hass_client, script_calls, freezer
) -> None:
    assert await async_setup_component(hass, "media_source", {})
    client, http = await clients_before_the_clock_moves(hass, hass_ws_client), await hass_client()
    entry = make_entry()
    await setup_entry(hass, entry)
    folder_id = (await ws(client, type="wakeup/sounds/list"))["result"]["folder_id"]

    form = aiohttp.FormData()
    form.add_field("media_content_id", folder_id)
    caf = make_caf_pcm(media_folder.parent / "bell.caf", 2).read_bytes()
    form.add_field("file", caf, filename="bell.caf", content_type="audio/x-caf")
    response = await http.post("/api/media_source/local_source/upload", data=form)
    assert response.status == HTTPStatus.OK
    assert (await response.json())["media_content_id"] == f"{folder_id}/bell.caf"
    assert (media_folder / "wakeup" / "bell.caf").read_bytes() == caf
    assert not has_entity(hass, entry, "sound_bell_caf")

    # The view lists the folder after an upload: the hub sees the file and reloads for its switch.
    result = (await ws(client, type="wakeup/sounds/list"))["result"]
    await hass.async_block_till_done()
    assert [f["name"] for f in result["files"]] == ["bell.caf"]
    assert result["sounds"] == ["bell.caf", *SOUNDS]
    assert has_entity(hass, entry, "sound_bell_caf")
    freezer.move_to(local(2026, 11, 26, 6, 0))  # the HTTP client's token is checked per request: uploads first
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    sound_select = entity_id(hass, entry, f"alarm_{alarm_id}_sound")
    await select(hass, sound_select, "bell.caf")

    answer = await ws(client, type="media_source/local_source/remove", media_content_id=result["files"][0]["media_id"])
    assert answer["success"]
    assert not (media_folder / "wakeup" / "bell.caf").exists()
    await ws(client, type="wakeup/sounds/list")
    await hass.async_block_till_done()
    assert not has_entity(hass, entry, "sound_bell_caf")
    assert hass.states.get(sound_select).state == "random"  # a deleted sound counts as random
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert ring_calls(script_calls)[-1].data["variables"]["sounds"] == SOUNDS


async def test_deleted_file_counts_as_random_at_ring_time(hass, make_entry, media_folder, script_calls, freezer) -> None:
    """Deleted another way (the media browser, a share): the ring looks at the folder again."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    make_caf_pcm(sounds_dir(media_folder) / "bell.caf", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    await select(hass, entity_id(hass, entry, f"alarm_{alarm_id}_sound"), "bell.caf")
    (media_folder / "wakeup" / "bell.caf").unlink()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert ring_calls(script_calls)[-1].data["variables"]["sounds"] == SOUNDS


async def test_a_slow_folder_does_not_delay_the_ring(hass, make_entry, media_folder, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    make_caf_pcm(sounds_dir(media_folder) / "bell.caf", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    await select(hass, entity_id(hass, entry, f"alarm_{alarm_id}_sound"), "bell.caf")

    async def never(_hass):
        await asyncio.Event().wait()

    with (
        patch("custom_components.wakeup.controller.SOUNDS_REFRESH_TIMEOUT", 0),
        patch("custom_components.wakeup.sounds.async_read_folder", never),
    ):
        await move(hass, freezer, local(2026, 11, 26, 6, 30))
        for _ in range(5):  # the timeout fires on the next loop turns
            await asyncio.sleep(0)
            await hass.async_block_till_done()
    assert ring_calls(script_calls)[-1].data["variables"]["sounds"] == ["bell.caf"]  # the last list


async def test_a_read_error_keeps_the_last_list(hass, make_entry, media_folder, hass_ws_client, script_calls, freezer) -> None:
    """A network share's hiccup must not drop the sound switches or turn a chosen sound random."""
    client = await clients_before_the_clock_moves(hass, hass_ws_client)
    freezer.move_to(local(2026, 11, 26, 6, 0))
    make_caf_pcm(sounds_dir(media_folder) / "bell.caf", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    await select(hass, entity_id(hass, entry, f"alarm_{alarm_id}_sound"), "bell.caf")

    def broken(_path):
        raise OSError("share gone")

    with patch("custom_components.wakeup.sounds._list", broken), patch("custom_components.wakeup.sounds._infos", broken):
        result = (await ws(client, type="wakeup/sounds/list"))["result"]
        await hass.async_block_till_done()
        assert (result["media_ok"], result["reason"], result["files"]) == (False, "folder_error", [])
        assert result["sounds"] == ["bell.caf", *SOUNDS]
        assert has_entity(hass, entry, "sound_bell_caf")
        await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert ring_calls(script_calls)[-1].data["variables"]["sounds"] == ["bell.caf"]
    assert entry.runtime_data.media_reason is None


async def test_a_reload_while_an_alarm_fires_is_caught_up(hass, make_entry, media_folder, script_calls, freezer) -> None:
    """The fire looks at the folder before it is recorded: a reload in that moment loses nothing."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    real = __import__("custom_components.wakeup.sounds", fromlist=["x"]).async_read_folder
    reloaded = []

    async def reload_first(the_hass):
        if not reloaded:
            reloaded.append(True)
            await the_hass.config_entries.async_reload(entry.entry_id)
        return await real(the_hass)

    with patch("custom_components.wakeup.sounds.async_read_folder", reload_first):
        await move(hass, freezer, local(2026, 11, 26, 6, 30))
        await hass.async_block_till_done()
    assert reloaded
    assert len(ring_calls(script_calls)) == 1  # rung once, by the new controller's catch-up
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"


async def test_catch_up_and_test_rings_do_not_wait_for_the_folder(hass, make_entry, script_calls, freezer) -> None:
    """Only a scheduled fire looks at the folder, before it is recorded; a ring that is already
    recorded (catch-up) or a test ring has no await before its ring exists (review 31a)."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    with patch("custom_components.wakeup.hub.WakeupHub.async_refresh_sounds") as refresh:
        await press(hass, entity_id(hass, entry, "test"))
    refresh.assert_not_called()
    assert len(ring_calls(script_calls)) == 1


async def test_no_reload_while_an_alarm_fires(hass, make_entry, media_folder, hass_ws_client) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    controller = next(iter(entry.runtime_data.controllers.values()))
    controller.firing = True
    make_wav(media_folder / "wakeup" / "new.wav", 1)
    await ws(client, type="wakeup/sounds/list")
    await hass.async_block_till_done()
    assert not has_entity(hass, entry, "sound_new_wav")
    answer = await ws(client, type="wakeup/sounds/rename", name="new.wav", new_name="other")
    assert answer["error"]["code"] == "not_allowed"
    controller.firing = False
    await ws(client, type="wakeup/sounds/list")
    await hass.async_block_till_done()
    assert has_entity(hass, entry, "sound_new_wav")


async def test_no_reload_while_ringing(hass, make_entry, media_folder, hass_ws_client, script_calls, freezer) -> None:
    client = await clients_before_the_clock_moves(hass, hass_ws_client)
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    make_wav(media_folder / "wakeup" / "new.wav", 1)
    result = (await ws(client, type="wakeup/sounds/list"))["result"]
    await hass.async_block_till_done()
    assert "new.wav" in result["sounds"]
    assert not has_entity(hass, entry, "sound_new_wav")  # no reload: it would ring again
    assert len(ring_calls(script_calls)) == 1
    await press(hass, entity_id(hass, entry, "stop"))
    await ws(client, type="wakeup/sounds/list")
    await hass.async_block_till_done()
    assert has_entity(hass, entry, "sound_new_wav")


# ----- rename -------------------------------------------------------------------------------


async def test_rename_moves_every_reference(hass, make_entry, media_folder, hass_ws_client) -> None:
    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 1)
    entry = make_entry(ring_devices=[{"entity": PERSON, "sounds": ["bell.caf", "a1.wav"]}])
    await setup_entry(hass, entry)
    sid = next(iter(entry.subentries))
    hub = entry.runtime_data
    await select(hass, entity_id(hass, entry, "ring_person_alex_sound"), "bell.caf")
    kept = await add_alarm(hass, entry)
    await select(hass, entity_id(hass, entry, f"alarm_{kept}_sound"), "bell.caf")
    deleted = await add_alarm(hass, entry)
    await select(hass, entity_id(hass, entry, f"alarm_{deleted}_sound"), "bell.caf")
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "sound_bell_caf")}, blocking=True
    )
    await press(hass, entity_id(hass, entry, f"alarm_{deleted}_delete"))
    await hass.async_block_till_done()

    client = await hass_ws_client(hass)
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="Morning bell")
    assert answer["result"] == {"name": "Morning bell.caf"}  # the extension stays
    await hass.async_block_till_done()
    assert sorted(p.name for p in folder.iterdir()) == ["Morning bell.caf"]
    assert entry.subentries[sid].data["ring_devices"][0]["sounds"] == ["Morning bell.caf", "a1.wav"]
    hub = entry.runtime_data  # reloaded
    person = hub.store.person(sid)
    assert person["ring_sound"] == {PERSON: "Morning bell.caf"}
    assert person["sound_on"] == {"Morning bell.caf": False}
    assert person["deleted_alarms"][-1]["values"]["sound"] == "Morning bell.caf"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{kept}_sound")).state == "Morning bell.caf"
    assert hass.states.get(entity_id(hass, entry, "ring_person_alex_sound")).state == "Morning bell.caf"
    assert hass.states.get(entity_id(hass, entry, "sound_morning_bell_caf")).state == "off"
    assert not has_entity(hass, entry, "sound_bell_caf")


async def test_rename_waits_for_the_ring_to_end(hass, make_entry, media_folder, hass_ws_client, script_calls, freezer) -> None:
    """A ring's devices were prepared with the old name (a media player's URL): no rename then."""
    client = await clients_before_the_clock_moves(hass, hass_ws_client)
    freezer.move_to(local(2026, 11, 26, 6, 0))
    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="gong")
    assert answer["error"]["code"] == "not_allowed"
    assert (folder / "bell.caf").is_file()
    await press(hass, entity_id(hass, entry, "snooze"))
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="gong")
    assert answer["error"]["code"] == "not_allowed"  # snoozed is still a ring
    await press(hass, entity_id(hass, entry, "stop"))
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="gong")
    assert answer["result"] == {"name": "gong.caf"}


async def test_rename_undone_when_an_alarm_fires_meanwhile(hass, make_entry, media_folder, hass_ws_client) -> None:
    """The file rename awaits: an alarm that fires then must not be hit by the rename's reload."""
    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 1)
    entry = make_entry(ring_devices=[{"entity": PERSON, "sounds": ["bell.caf"]}])
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    controller = next(iter(entry.runtime_data.controllers.values()))
    real = __import__("custom_components.wakeup.sounds", fromlist=["x"]).async_rename

    async def fire_meanwhile(the_hass, old, new):
        controller.firing = True
        return await real(the_hass, old, new)

    with patch("custom_components.wakeup.sounds.async_rename", fire_meanwhile):
        answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="gong")
    assert answer["error"]["code"] == "not_allowed"
    await hass.async_block_till_done()
    assert sorted(p.name for p in folder.iterdir()) == ["bell.caf"]
    assert next(iter(entry.subentries.values())).data["ring_devices"][0]["sounds"] == ["bell.caf"]
    assert entry.runtime_data.controllers[controller.subentry_id] is controller  # no reload


async def test_rename_refusals(hass, make_entry, media_folder, hass_ws_client, hass_read_only_access_token) -> None:
    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 1)
    make_caf_pcm(folder / "gong.caf", 1)
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    cases = {
        ("bell.caf", "gong"): "invalid_format",  # exists
        ("bell.caf", "bell.mp3"): "invalid_format",  # another extension
        ("bell.caf", "../bell"): "invalid_format",
        ("bell.caf", ".bell"): "invalid_format",
        ("bell.caf", "  "): "invalid_format",
        ("bell.caf", "bell#2"): "invalid_format",  # breaks a media player's URL
        ("bell.caf", "why?"): "invalid_format",
        ("gone.caf", "x"): "not_found",
        ("../bell.caf", "x"): "not_found",
        ("a1.wav", "b1"): "not_found",  # a typed name has no file
    }
    for (name, new_name), code in cases.items():
        answer = await ws(client, type="wakeup/sounds/rename", name=name, new_name=new_name)
        assert answer["error"]["code"] == code, (name, new_name)
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="bell.caf")
    assert answer["result"] == {"name": "bell.caf"}
    answer = await ws(client, type="wakeup/sounds/rename", name="gong.caf", new_name="Gong v1.2")
    assert answer["result"] == {"name": "Gong v1.2.caf"}  # a dot in the name is not an extension
    await hass.async_block_till_done()  # the reload for the changed sound list
    answer = await ws(client, type="wakeup/sounds/rename", name="Gong v1.2.caf", new_name="gong.caf")
    assert answer["result"] == {"name": "gong.caf"}
    await hass.async_block_till_done()
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="Bell.CAF")
    assert answer["result"] == {"name": "Bell.CAF"}  # case only
    await hass.async_block_till_done()
    assert sorted(p.name for p in folder.iterdir()) == ["Bell.CAF", "gong.caf"]
    reader = await hass_ws_client(hass, hass_read_only_access_token)
    answer = await ws(reader, type="wakeup/sounds/rename", name="gong.caf", new_name="x")
    assert answer["error"]["code"] == "unauthorized"
    assert (await ws(reader, type="wakeup/sounds/list"))["success"]  # listing is for everyone
    assert er.async_get(hass)  # registry still fine


# ----- the iPhone copy (v0.3, Q6) ---------------------------------------------------------------

FAKE_FFMPEG = """#!/bin/sh
# A stand-in for ffmpeg: records its arguments and writes a small file at the last one.
echo "$@" >> "{log}"
[ "$1" = "-version" ] && {{ echo "ffmpeg version 6.1"; exit 0; }}
{fail}
for last; do :; done
printf 'RIFFfakeWAVE' > "$last"
"""


def fake_ffmpeg(hass: HomeAssistant, tmp_path: Path, *, fail: bool = False) -> Path:
    """Point Home Assistant's ffmpeg manager at a fake binary; returns its argument log."""
    log = tmp_path / "ffmpeg-args.txt"
    script = tmp_path / "ffmpeg"
    # A failing run writes part of its output first, as a real ffmpeg can.
    failing = 'for last; do :; done; printf RIFF > "$last"; echo "Invalid data found" >&2; exit 1'
    script.write_text(FAKE_FFMPEG.format(log=log, fail=failing if fail else ""))
    script.chmod(0o755)
    hass.data["ffmpeg"] = SimpleNamespace(binary=str(script))  # FFmpegManager's binary, as ffmpeg's setup stores it
    return log


async def test_iphone_copy_with_ffmpeg(hass, make_entry, media_folder, tmp_path, hass_ws_client, hass_read_only_access_token) -> None:
    folder = sounds_dir(media_folder)
    (folder / "Long song.mp3").write_bytes(mp3_cbr(40))
    log = fake_ffmpeg(hass, tmp_path)
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    reader = await hass_ws_client(hass, hass_read_only_access_token)
    listed = (await ws(client, type="wakeup/sounds/list"))["result"]
    assert listed["ffmpeg_ok"] is True
    assert "not_converted" in listed["help"] and "iPhone copy" in listed["help"]["not_converted"]

    assert (await ws(reader, type="wakeup/sounds/iphone_copy", name="Long song.mp3"))["error"]["code"] == "unauthorized"
    answer = await ws(client, type="wakeup/sounds/iphone_copy", name="Long song.mp3")
    assert answer["result"] == {"name": "Long song iPhone.wav"}
    assert (folder / "Long song iPhone.wav").read_bytes() == b"RIFFfakeWAVE"
    args = log.read_text().splitlines()[-1]
    # Converted at full length (L17): mono .wav, never cut.
    assert f"-i {folder / 'Long song.mp3'} -ac 1 -ar 48000 -c:a pcm_s16le" in args
    assert " -t " not in args
    assert "29" not in listed["help"]["not_converted"]
    await hass.async_block_till_done()
    assert "Long song iPhone.wav" in entry.runtime_data.sounds  # the list was read again
    # A second copy would overwrite the first: refused. A missing file: not found.
    assert (await ws(client, type="wakeup/sounds/iphone_copy", name="Long song.mp3"))["error"]["code"] == "not_allowed"
    assert (await ws(client, type="wakeup/sounds/iphone_copy", name="nope.mp3"))["error"]["code"] == "not_found"
    assert (await ws(client, type="wakeup/sounds/iphone_copy", name="../x.mp3"))["error"]["code"] == "not_found"


async def test_iphone_copy_that_ffmpeg_refuses_leaves_no_file(hass, make_entry, media_folder, tmp_path, hass_ws_client) -> None:
    folder = sounds_dir(media_folder)
    (folder / "broken.mp3").write_bytes(b"not a sound")
    fake_ffmpeg(hass, tmp_path, fail=True)
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    answer = await ws(client, type="wakeup/sounds/iphone_copy", name="broken.mp3")
    assert answer["error"]["code"] == "unknown_error" and "Invalid data" in answer["error"]["message"]
    assert sorted(p.name for p in folder.iterdir()) == ["broken.mp3"]  # the partial output is gone too
    long_name = "x" * 192 + ".mp3"
    (folder / long_name).write_bytes(b"x")
    answer = await ws(client, type="wakeup/sounds/iphone_copy", name=long_name)
    assert answer["error"]["code"] == "invalid_format"  # the copy's name would be too long


async def test_iphone_copy_without_ffmpeg(hass, make_entry, media_folder, tmp_path, hass_ws_client) -> None:
    folder = sounds_dir(media_folder)
    (folder / "song.mp3").write_bytes(mp3_cbr(5))
    hass.data["ffmpeg"] = SimpleNamespace(binary=str(tmp_path / "no-such-ffmpeg"))
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    assert (await ws(client, type="wakeup/sounds/list"))["result"]["ffmpeg_ok"] is False
    assert (await ws(client, type="wakeup/sounds/iphone_copy", name="song.mp3"))["error"]["code"] == "unavailable"
    assert sorted(p.name for p in folder.iterdir()) == ["song.mp3"]


async def test_iphone_copy_waits_for_the_ring_to_end(hass, make_entry, media_folder, tmp_path, hass_ws_client) -> None:
    folder = sounds_dir(media_folder)
    (folder / "song.mp3").write_bytes(mp3_cbr(5))
    fake_ffmpeg(hass, tmp_path)
    entry = make_entry()
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    await press(hass, entity_id(hass, entry, "test"))
    assert (await ws(client, type="wakeup/sounds/iphone_copy", name="song.mp3"))["error"]["code"] == "not_allowed"
    await press(hass, entity_id(hass, entry, "stop"))
    assert (await ws(client, type="wakeup/sounds/iphone_copy", name="song.mp3"))["result"] == {"name": "song iPhone.wav"}


async def test_rename_follows_an_alarms_own_device_sound(hass, media_folder, hass_ws_client) -> None:
    from .conftest import make_v3_entry
    from .test_occurrence import alarm

    folder = sounds_dir(media_folder)
    make_caf_pcm(folder / "bell.caf", 1)
    own = alarm("work0001", "Work", {"kind": "clock", "time": "06:00"}, devices=[{"device": "ringscript", "sound": "bell.caf", "volume": None}])
    entry = await make_v3_entry(hass, alarms=[own])
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    answer = await ws(client, type="wakeup/sounds/rename", name="bell.caf", new_name="gong")
    assert answer["result"] == {"name": "gong.caf"}
    await hass.async_block_till_done()
    (stored,) = next(iter(entry.subentries.values())).data["alarms"]
    assert stored["devices"] == [{"device": "ringscript", "sound": "gong.caf", "volume": None}]
