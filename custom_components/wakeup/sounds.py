"""The Wake-up sounds folder in the local media (#27). P2.S7 adds upload, rename and downloads."""

from __future__ import annotations

from pathlib import Path
from urllib.parse import quote

from homeassistant.core import HomeAssistant

from .ways import playable

FOLDER = "wakeup"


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


def _list(path: Path) -> list[str]:
    if not path.is_dir():
        return []
    return sorted(p.name for p in path.iterdir() if p.is_file() and not p.name.startswith("."))


async def async_folder_files(hass: HomeAssistant) -> list[str]:
    """File names in the sounds folder."""
    path = folder(hass)
    if path is None:
        return []
    return await hass.async_add_executor_job(_list, path)


async def async_playable_files(hass: HomeAssistant) -> list[str]:
    """Files in the sounds folder any media player can play."""
    return [name for name in await async_folder_files(hass) if playable(name)]


def media_id(hass: HomeAssistant, name: str) -> str | None:
    """The media-source ID of a sound in the folder."""
    found = media_dir(hass)
    return f"media-source://media_source/{found[0]}/{FOLDER}/{name}" if found else None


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
