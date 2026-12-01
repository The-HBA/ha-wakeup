"""The ``wakeup/`` websocket commands the view uses (ARCHITECTURE.md, "Websocket commands").

P2.S7 adds the sounds commands; uploads and deletes use Home Assistant's own local media
endpoints (#29), so the view calls ``wakeup/sounds/list`` afterwards to refresh the hub.
"""

from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.components import websocket_api
from homeassistant.components.http.auth import async_sign_path
from homeassistant.core import HomeAssistant, callback
import voluptuous as vol

from . import sounds as sound_files
from .const import DOMAIN

if TYPE_CHECKING:
    from .hub import WakeupHub

DOWNLOAD_VALID = timedelta(hours=1)


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands (once per Home Assistant run)."""
    websocket_api.async_register_command(hass, ws_sounds_list)
    websocket_api.async_register_command(hass, ws_sounds_rename)


def _hub(hass: HomeAssistant) -> WakeupHub | None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0].runtime_data if entries else None


def _no_hub(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Wake-up is not set up or not loaded")


@websocket_api.websocket_command({vol.Required("type"): "wakeup/sounds/list"})
@websocket_api.async_response
async def ws_sounds_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The folder's files with signed download links, the typed names, and the help to show."""
    hub = _hub(hass)
    if hub is None:
        _no_hub(connection, msg)
        return
    files = await sound_files.async_file_infos(hass)
    if files is not None:
        await hub.async_refresh_sounds([f["name"] for f in files])
    for info in files or []:
        info["url"] = sound_files.encode_signed(
            async_sign_path(
                hass,
                sound_files.download_path(info["name"]),
                DOWNLOAD_VALID,
                refresh_token_id=connection.refresh_token_id,
            )
        )
    # A read error is shown for this answer only; the hub keeps its last list.
    reason = hub.media_reason or (sound_files.FOLDER_ERROR if files is None else None)
    connection.send_result(
        msg["id"],
        {
            "media_ok": reason is None,
            "reason": reason,
            "reason_text": sound_files.REASONS.get(reason) if reason else None,
            "folder_id": sound_files.folder_id(hass) if reason is None else None,
            "files": files if reason is None and files is not None else [],
            "typed": hub.typed_sounds,
            "sounds": hub.sounds,
            "types": dict(sound_files.CONTENT_TYPES),
            "iphone_max_seconds": sound_files.IPHONE_MAX_SECONDS,
            "help": sound_files.HELP,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/sounds/rename",
        vol.Required("name"): str,
        vol.Required("new_name"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sounds_rename(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Rename a sound file and every reference to it (#29); answers the new name."""
    hub = _hub(hass)
    if hub is None:
        _no_hub(connection, msg)
        return
    if hub.media_reason is not None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, sound_files.REASONS[hub.media_reason])
        return
    try:
        new = await hub.async_rename_sound(msg["name"], msg["new_name"])
    except sound_files.SoundError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"name": new})
