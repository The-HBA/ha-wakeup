"""The Wake-up sounds folder in the local media (#27, #29).

Uploads and deletes go through Home Assistant's own local media endpoints (admin only); Wake-up
lists the folder, renames files, serves downloads with explicit content types (SoundView), and
makes the iPhone copy of a sound with Home Assistant's ffmpeg (v0.3, Q6).
"""

from __future__ import annotations

import asyncio
from asyncio import subprocess
from http import HTTPStatus
import logging
import os
from pathlib import Path
import shutil
from typing import Any
from urllib.parse import quote

from aiohttp import hdrs, web
from homeassistant.components.http import KEY_HASS, HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.util import raise_if_invalid_filename

from . import audio
from .ways import playable

_LOGGER = logging.getLogger(__name__)

FOLDER = "wakeup"
DOWNLOAD_URL = "/api/wakeup/sound"
IPHONE_MAX_SECONDS = 30
IPHONE_SUFFIXES = (".wav", ".caf", ".aiff", ".aif")

# Content types by extension: for downloads (Python's mimetypes may not know .caf) and for the
# view's uploads (Home Assistant's upload accepts only types starting with audio/).
CONTENT_TYPES = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".caf": "audio/x-caf",
    ".aiff": "audio/aiff",
    ".aif": "audio/aiff",
    ".aifc": "audio/aiff",
    ".ogg": "audio/ogg",
    ".oga": "audio/ogg",
    ".opus": "audio/ogg",
    ".flac": "audio/flac",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
}

# Reasons the folder cannot be used; the view shows them (sounds then come from typed names only).
NO_MEDIA_DIR = "no_media_dir"
FOLDER_ERROR = "folder_error"
REASONS = {
    NO_MEDIA_DIR: "Home Assistant has no local media folder, so sounds cannot be uploaded. "
    "Add media_dirs to the configuration, or type the names of sounds the phones already have.",
    FOLDER_ERROR: "The Wake-up media folder could not be created or read. "
    "Check that Home Assistant may write to its media folder.",
}

# Help the view shows per sound (#27): phones cannot receive a sound from a server.
HELP = {
    "iphone": {
        "formats": ["wav", "caf", "aiff"],
        "max_seconds": IPHONE_MAX_SECONDS,
        "steps": [
            "Download the sound on the iPhone with its download link and save it to Files.",
            "Open the Home Assistant Companion app: Settings, Companion App, Notifications, Sounds.",
            "Tap Import custom sound and choose the downloaded file.",
            "Restart the iPhone once, so iOS finds the new sound.",
        ],
        "note": "iPhones play a custom .wav, .caf or .aiff sound shorter than 30 seconds; "
        "a longer sound or another format plays the default sound instead.",
        "rename_note": "The iPhone knows a sound by its file name: after a rename, import it again.",
    },
    "android": "Android phones ring on the alarm stream with the sound chosen on the phone: "
    "Settings, Companion App, Notification channels, alarm_stream, Sound. "
    "The files of this folder play on media players, not on Android phones.",
}


HELP["not_converted"] = (
    "Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy "
    "(a mono .wav of the first 29 seconds, made with Home Assistant's ffmpeg)."
)

# The iPhone copy: Home Assistant's ffmpeg (its FFmpegManager in hass.data, else "ffmpeg").
DATA_FFMPEG = "ffmpeg"  # homeassistant.components.ffmpeg.DATA_FFMPEG, read without importing ha-ffmpeg
IPHONE_COPY_SECONDS = 29
FFMPEG_TIMEOUT = 120  # seconds


class SoundError(Exception):
    """A sound action that cannot be done; code is a websocket error code."""

    def __init__(self, code: str, message: str) -> None:
        """Keep the websocket error code."""
        super().__init__(message)
        self.code = code


def media_dir(hass: HomeAssistant) -> tuple[str, Path] | None:
    """The local media directory: its ID and path; None when Home Assistant has none."""
    dirs = hass.config.media_dirs or {}
    if "local" in dirs:
        return "local", Path(dirs["local"])
    for dir_id, path in dirs.items():
        return dir_id, Path(path)
    return None


def folder(hass: HomeAssistant) -> Path | None:
    """The sounds folder's path (it may not exist yet)."""
    found = media_dir(hass)
    return found[1] / FOLDER if found else None


def folder_id(hass: HomeAssistant) -> str | None:
    """The media-source ID of the folder: the target of Home Assistant's upload."""
    found = media_dir(hass)
    return f"media-source://media_source/{found[0]}/{FOLDER}" if found else None


def media_id(hass: HomeAssistant, name: str) -> str | None:
    """The media-source ID of a sound in the folder (Home Assistant's remove takes it)."""
    base = folder_id(hass)
    return f"{base}/{name}" if base else None


def content_type(name: str) -> str:
    """The content type of a sound file, by its extension."""
    return CONTENT_TYPES.get(Path(name).suffix.lower(), "application/octet-stream")


def valid_name(name: Any) -> bool:
    """A plain file name: no folders, not hidden, safe for Home Assistant's media paths."""
    if not isinstance(name, str) or not name.strip() or name != name.strip() or len(name) > 200:
        return False
    if name.startswith(".") or "/" in name or "\\" in name or name in (".", ".."):
        return False
    try:
        raise_if_invalid_filename(name)
    except ValueError:
        return False
    return True


def _ensure(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


async def async_ensure_folder(hass: HomeAssistant) -> str | None:
    """Create the folder if needed; the reason it cannot be used, or None."""
    path = folder(hass)
    if path is None:
        return NO_MEDIA_DIR
    try:
        await hass.async_add_executor_job(_ensure, path)
    except OSError as err:
        _LOGGER.warning("Wake-up sounds folder %s cannot be created: %s", path, err)
        return FOLDER_ERROR
    return None


def _list(path: Path) -> list[str]:
    if not path.is_dir():
        return []
    return sorted(
        (p.name for p in path.iterdir() if p.is_file() and not p.name.startswith(".")),
        key=lambda n: (n.casefold(), n),
    )


async def async_read_folder(hass: HomeAssistant) -> list[str] | None:
    """File names in the sounds folder; None when it cannot be read (keep the last list then)."""
    path = folder(hass)
    if path is None:
        return []
    try:
        return await hass.async_add_executor_job(_list, path)
    except OSError as err:
        _LOGGER.warning("Wake-up sounds folder %s cannot be read: %s", path, err)
        return None


async def async_folder_files(hass: HomeAssistant) -> list[str]:
    """File names in the sounds folder (none when it cannot be read)."""
    return await async_read_folder(hass) or []


async def async_playable_files(hass: HomeAssistant) -> list[str]:
    """Files in the sounds folder any media player can play."""
    return [name for name in await async_folder_files(hass) if playable(name)]


def file_info(path: Path) -> dict[str, Any]:
    """What the view shows about one sound file (the download URL is added by the caller)."""
    seconds = audio.seconds(path)
    name = path.name
    return {
        "name": name,
        "size": path.stat().st_size,
        "seconds": seconds,
        "type": content_type(name),
        "playable": playable(name),
        "iphone_ok": name.lower().endswith(IPHONE_SUFFIXES),
        "too_long": seconds is not None and seconds > IPHONE_MAX_SECONDS,
        "media_id": None,
    }


def _infos(path: Path) -> list[dict[str, Any]]:
    infos = []
    for name in _list(path):
        try:
            infos.append(file_info(path / name))
        except OSError:
            continue  # removed meanwhile
    return infos


async def async_file_infos(hass: HomeAssistant) -> list[dict[str, Any]] | None:
    """Every sound file with its size, length, type and what can play it; None on a read error."""
    path = folder(hass)
    if path is None:
        return []
    try:
        infos = await hass.async_add_executor_job(_infos, path)
    except OSError as err:
        _LOGGER.warning("Wake-up sounds folder %s cannot be read: %s", path, err)
        return None
    for info in infos:
        info["media_id"] = media_id(hass, info["name"])
    return infos


def new_file_name(old: str, new: str) -> str:
    """The new name with the old extension (added when left out); SoundError when not allowed."""
    if not valid_name(new) or any(c in new for c in "#?"):
        # # and ? break the URL a media player is given (Home Assistant signs it decoded).
        raise SoundError("invalid_format", f"{new!r} is not a valid file name (no # or ?)")
    old_suffix, new_suffix = Path(old).suffix, Path(new).suffix
    if new_suffix.lower() not in CONTENT_TYPES and new_suffix.lower() != old_suffix.lower():
        new_suffix = ""  # "Morning v1.2": a dot in the name, not an extension
        new = f"{new}{old_suffix}"
    elif new_suffix.lower() != old_suffix.lower():
        raise SoundError("invalid_format", f"the extension must stay {old_suffix or 'none'}")
    if not valid_name(new) or new.startswith("."):
        raise SoundError("invalid_format", f"{new!r} is not a valid file name")
    return new


def _rename(path: Path, old: str, new: str) -> None:
    source, target = path / old, path / new
    if not source.is_file():
        raise SoundError("not_found", f"no sound {old!r} in the Wake-up media folder")
    if target.exists() and not (old.casefold() == new.casefold() and source.samefile(target)):
        raise SoundError("invalid_format", f"a sound named {new!r} already exists")
    source.rename(target)


async def async_rename(hass: HomeAssistant, old: str, new: str) -> str:
    """Rename a file of the folder; returns the new name (with the extension)."""
    path = folder(hass)
    if path is None:
        raise SoundError("not_found", REASONS[NO_MEDIA_DIR])
    if not valid_name(old):
        raise SoundError("not_found", f"no sound {old!r} in the Wake-up media folder")
    new = new_file_name(old, new)
    if new == old:
        return new
    try:
        await hass.async_add_executor_job(_rename, path, old, new)
    except OSError as err:
        raise SoundError("unknown_error", f"could not rename {old!r}: {err}") from err
    return new


def download_path(name: str) -> str:
    """The path of SoundView for one sound (signed by the caller)."""
    return f"{DOWNLOAD_URL}/{quote(name)}"


def encode_signed(url: str) -> str:
    """A signed path with its path encoded again: async_sign_path returns it decoded, so a name
    with # ? or % would break in a browser. The signature covers the decoded path, so it holds."""
    path, sep, query = url.rpartition("?")  # the signature is the last query part
    if not sep:
        path = query
        query = ""
    return f"{quote(path)}{sep}{query}"


async def async_sound_url(hass: HomeAssistant, name: str, entity_id: str) -> str:
    """A URL a media player can fetch: resolved by media_source when loaded, then signed."""
    from homeassistant.components.media_player.browse_media import (
        async_process_play_media_url,
    )

    found = media_dir(hass)
    if found is None:
        raise ValueError("Home Assistant has no local media folder")
    url = f"/media/{found[0]}/{FOLDER}/{quote(name)}"
    if "media_source" in hass.config.components:
        from homeassistant.components import media_source

        resolved = await media_source.async_resolve_media(hass, media_id(hass, name), entity_id)
        url = resolved.url
    return async_process_play_media_url(hass, url)


def _find(base: Path, name: str) -> Path | None:
    path = base / name
    return path if path.parent == base and path.is_file() else None


def ffmpeg_binary(hass: HomeAssistant) -> str:
    """The ffmpeg Home Assistant is set up with (its ffmpeg integration's binary), else "ffmpeg"."""
    binary = getattr(hass.data.get(DATA_FFMPEG), "binary", None)
    return binary if isinstance(binary, str) and binary else "ffmpeg"


def _ffmpeg_path(binary: str) -> str | None:
    if os.sep in binary:
        return binary if os.path.isfile(binary) and os.access(binary, os.X_OK) else None
    return shutil.which(binary)


async def async_ffmpeg_ok(hass: HomeAssistant) -> bool:
    """True when the ffmpeg binary can be found (the list answer's ``ffmpeg_ok``)."""
    return await hass.async_add_executor_job(_ffmpeg_path, ffmpeg_binary(hass)) is not None


def iphone_copy_name(name: str) -> str:
    """"Rooster.mp3" -> "Rooster iPhone.wav"."""
    return f"{Path(name).stem} iPhone.wav"


def _remove(path: Path) -> None:
    path.unlink(missing_ok=True)


def _place_copy(temp: Path, target: Path) -> bool:
    """Move the finished copy to its name; False (and no file) when that name appeared meanwhile."""
    if not temp.is_file():
        return False
    if target.exists():
        temp.unlink(missing_ok=True)
        raise SoundError("not_allowed", f"a sound named {target.name!r} already exists")
    temp.rename(target)
    return True


async def async_iphone_copy(hass: HomeAssistant, name: str) -> str:
    """Write "<stem> iPhone.wav" beside a sound: its first 29 s, mono, 48 kHz, 16-bit PCM (what an
    iPhone plays as a notification sound). Returns the copy's name; SoundError codes ``not_found``,
    ``not_allowed`` (the copy exists), ``unavailable`` (no ffmpeg) or ``unknown_error``."""
    base = folder(hass)
    if base is None:
        raise SoundError("not_found", REASONS[NO_MEDIA_DIR])
    source = await hass.async_add_executor_job(_find, base, name) if valid_name(name) else None
    if source is None:
        raise SoundError("not_found", f"no sound {name!r} in the Wake-up media folder")
    new = iphone_copy_name(source.name)
    if not valid_name(new):
        raise SoundError("invalid_format", f"{new!r} would be too long a name: rename {name!r} first")
    target = base / new
    if await hass.async_add_executor_job(target.exists):
        raise SoundError("not_allowed", f"a sound named {new!r} already exists")
    binary = await hass.async_add_executor_job(_ffmpeg_path, ffmpeg_binary(hass))
    if binary is None:
        raise SoundError(
            "unavailable",
            "Home Assistant's ffmpeg was not found: convert the sound on a computer to a .wav, .caf or .aiff shorter than 30 seconds",
        )
    temp = base / f".{new}.part"  # hidden: not listed while it is written
    process = await asyncio.create_subprocess_exec(
        binary, "-hide_banner", "-loglevel", "error", "-nostdin", "-y",
        "-i", str(source), "-t", str(IPHONE_COPY_SECONDS), "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le",
        "-f", "wav", str(temp),
        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
    )  # fmt: skip
    try:
        async with asyncio.timeout(FFMPEG_TIMEOUT):
            _, stderr = await process.communicate()
    except TimeoutError:
        raise SoundError("unknown_error", f"ffmpeg did not finish {name!r} in {FFMPEG_TIMEOUT} s") from None
    finally:
        if process.returncode is None:  # a timeout, or a cancel (shutdown): stop ffmpeg, drop its file
            process.kill()
            await asyncio.shield(process.wait())
            await asyncio.shield(hass.async_add_executor_job(_remove, temp))
    text = stderr.decode(errors="replace").strip()[-300:]
    if process.returncode != 0 or not await hass.async_add_executor_job(_place_copy, temp, target):
        await hass.async_add_executor_job(_remove, temp)
        raise SoundError("unknown_error", f"ffmpeg could not convert {name!r}: {text or 'no output'}")
    return new


class SoundView(HomeAssistantView):
    """Downloads of the folder's sounds with explicit content types (the iPhone import help).

    Reached with a signed path from ``wakeup/sounds/list`` (valid one hour), so a phone's
    browser can save the file without a login header.
    """

    url = DOWNLOAD_URL + "/{name}"
    name = "api:wakeup:sound"
    requires_auth = True

    async def get(self, request: web.Request, name: str) -> web.StreamResponse:
        """Send one sound file as a download."""
        hass = request.app[KEY_HASS]
        base = folder(hass)
        if base is None or not valid_name(name):
            return web.Response(status=HTTPStatus.NOT_FOUND)
        found = await hass.async_add_executor_job(_find, base, name)
        if found is None:
            return web.Response(status=HTTPStatus.NOT_FOUND)
        return web.FileResponse(
            found,
            headers={
                hdrs.CONTENT_TYPE: content_type(name),
                hdrs.CONTENT_DISPOSITION: f"attachment; filename*=UTF-8''{quote(name)}",
                hdrs.CACHE_CONTROL: "no-cache",
            },
        )
