"""The view's files (ARCHITECTURE.md, "The view"): static path, card module URL, sidebar panel.

The bundle ``frontend/wakeup.js`` defines ``wakeup-card``, ``wakeup-panel`` and the small cards. It is loaded on
every frontend page with ``add_extra_js_url`` (storage and YAML dashboards alike, #30); its URL
carries the integration version so a new release is not served from the browser's cache.
"""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback

from .const import NAME

_LOGGER = logging.getLogger(__name__)

STATIC_URL = "/wakeup_static"
FOLDER = Path(__file__).parent / "frontend"
BUNDLE = "wakeup.js"
PANEL_URL = "wakeup"
PANEL_COMPONENT = "wakeup-panel"
PANEL_ICON = "mdi:alarm"


def module_url(version: str) -> str:
    """The bundle's URL, with the version against stale caches."""
    return f"{STATIC_URL}/{BUNDLE}?v={version}"


async def async_setup_static(hass: HomeAssistant, version: str) -> None:
    """Serve the folder and load the card's module on every page (once per run).

    A missing bundle file fails nothing: the browser just gets a 404 for the module.
    """
    await hass.http.async_register_static_paths([StaticPathConfig(STATIC_URL, str(FOLDER), True)])
    frontend.add_extra_js_url(hass, module_url(version))


async def async_add_panel(hass: HomeAssistant, version: str) -> None:
    """Show the sidebar panel "Wake-up" (entry setup, when the hub option is on).

    A panel kept from before a reload, with the same bundle, stays as it is: removing it and
    adding it again let an open view's Home Assistant frontend build the panel while it was gone,
    and the page stayed blank (found in P4.S6's real-HA check).
    """
    url = module_url(version)
    current = hass.data.get(frontend.DATA_PANELS, {}).get(PANEL_URL)
    if current is not None and (current.config or {}).get("_panel_custom", {}).get("module_url") == url:
        return
    async_remove_panel(hass)  # a panel left from an earlier setup would refuse the new one
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title=NAME,
        sidebar_icon=PANEL_ICON,
        module_url=url,
        embed_iframe=False,
        require_admin=False,
    )


@callback
def async_remove_panel(hass: HomeAssistant) -> None:
    """Remove the sidebar panel (the panel option off, the entry disabled or removed), if shown."""
    frontend.async_remove_panel(hass, PANEL_URL, warn_if_unknown=False)
