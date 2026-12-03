"""Fixtures for Wake-up tests. Every name here is made up."""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path
from typing import Any

from homeassistant.components.frontend import DATA_EXTRA_JS_URL_ES5, DATA_EXTRA_MODULE_URL, UrlManager
from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON

pytest_plugins = "pytest_homeassistant_custom_component"

PERSON = "person.alex"
FOCUS = "binary_sensor.alex_focus"
BED = "binary_sensor.alex_bed"
SOUNDS = ["a1.wav", "a2.wav", "a3.wav"]
TZ = "Europe/Istanbul"


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: Any) -> None:
    """Load custom_components/."""


@pytest.fixture(autouse=True)
def frontend_stand_in(hass: HomeAssistant) -> None:
    """Mark frontend and panel_custom as set up: the real frontend needs the home-assistant-frontend
    package, which the test requirements leave out. Wake-up only adds a module URL and a panel."""
    hass.data[DATA_EXTRA_MODULE_URL] = UrlManager(lambda *_args: None, [])
    hass.data[DATA_EXTRA_JS_URL_ES5] = UrlManager(lambda *_args: None, [])
    hass.config.components.update({"frontend", "panel_custom"})


@pytest.fixture(autouse=True)
def media_folder(hass: HomeAssistant, tmp_path: Path) -> Path:
    """The local media folder of each test (Wake-up creates its sounds folder in it at setup)."""
    media = tmp_path / "media"
    hass.config.media_dirs = {"local": str(media)}
    return media


@pytest.fixture
async def base_states(hass: HomeAssistant) -> None:
    """A home with one person who is home and asleep, and the two scripts."""
    await hass.config.async_set_time_zone(TZ)
    hass.states.async_set(PERSON, "home", {"friendly_name": "Alex"})
    hass.states.async_set(FOCUS, "on", {"friendly_name": "Alex Focus"})
    hass.states.async_set(BED, "unavailable", {"friendly_name": "Alex bed"})
    hass.states.async_set("script.wake_up", "off")
    hass.states.async_set("script.wake_lights", "off")
    hass.states.async_set("switch.bedroom_ac", "on", {"friendly_name": "Bedroom AC"})


def person_data(**overrides: Any) -> dict[str, Any]:
    """Subentry data for Alex."""
    data: dict[str, Any] = {
        "person": PERSON,
        "asleep_sensors": [FOCUS, BED],
        "asleep_mode": "any",
        "ring_devices": [{"entity": PERSON}],
        "ringing_flag": None,
        "snooze_timer": None,
        "wake_groups": [],
        "alarms": [],
    }
    data.update(overrides)
    return data


@pytest.fixture
def make_entry(hass: HomeAssistant) -> Callable[..., MockConfigEntry]:
    """Create (not set up) a hub entry with Alex as a person."""

    def _make(options: dict[str, Any] | None = None, **person: Any) -> MockConfigEntry:
        entry = MockConfigEntry(
            domain=DOMAIN,
            title="Wake-up",
            data={},
            options={
                "sounds": list(SOUNDS),
                "prayer_entry": None,
                "home_zone": "zone.home",
                "ring_script": "script.wake_up",
                "wake_script": "script.wake_lights",
                **(options or {}),
            },
            subentries_data=[
                ConfigSubentryData(
                    data=person_data(**person),
                    subentry_type=SUBENTRY_PERSON,
                    title="Alex",
                    unique_id=PERSON,
                )
            ],
        )
        entry.add_to_hass(hass)
        return entry

    return _make


async def setup_entry(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Set the entry up and wait."""
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


@pytest.fixture
def script_calls(hass: HomeAssistant) -> list[ServiceCall]:
    """Record script.turn_on calls instead of running scripts."""
    return async_mock_service(hass, "script", "turn_on")


def add_city(hass: HomeAssistant, title: str, fajr: str, dhuhr: str) -> MockConfigEntry:
    """A fake Islamic Prayer Times entry with its Fajr and Dhuhr sensors."""
    city = MockConfigEntry(domain="islamic_prayer_times", title=title, data={})
    city.add_to_hass(hass)
    registry = er.async_get(hass)
    slug = title.lower().replace(" ", "_")
    for key, value in (("Fajr", fajr), ("Dhuhr", dhuhr)):
        reg = registry.async_get_or_create(
            "sensor",
            "islamic_prayer_times",
            f"{city.entry_id}-{key}",
            config_entry=city,
            suggested_object_id=f"{slug}_{key.lower()}_prayer",
        )
        hass.states.async_set(reg.entity_id, value, {"device_class": "timestamp"})
    return city


def strip_ids(devices: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Ring devices without their random IDs, for comparing shapes."""
    return [{k: v for k, v in d.items() if k != "id"} for d in devices]


def entity_id(hass: HomeAssistant, entry: MockConfigEntry, key: str) -> str:
    """The entity ID of one of Alex's entities, by its key."""
    subentry_id = next(iter(entry.subentries))
    registry = er.async_get(hass)
    for domain in ("binary_sensor", "sensor", "button", "number", "select", "switch", "time"):
        if found := registry.async_get_entity_id(domain, DOMAIN, f"{subentry_id}-{key}"):
            return found
    raise KeyError(key)


# ----- version 3 entries (v0.3 shapes) -----

SCRIPT_DEVICE = {"id": "ringscript", "entity": PERSON, "way": "script", "script": "script.wake_up"}


def v3_person(**overrides: Any) -> dict[str, Any]:
    """Version 3 subentry data for Alex: a script ring device, the focus sensor as the asleep set."""
    data: dict[str, Any] = {
        "person": PERSON,
        "ring_devices": [dict(SCRIPT_DEVICE)],
        "ringing_flag": None,
        "snooze_timer": None,
        "conditions": {"condition": "or", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]},
        "actions": [],
        "alarms": [],
    }
    data.update(overrides)
    return data


async def make_v3_entry(
    hass: HomeAssistant,
    *,
    triggers: list[dict[str, Any]] | None = None,
    store: dict[str, Any] | None = None,
    options: dict[str, Any] | None = None,
    **person: Any,
) -> MockConfigEntry:
    """A version 3 hub entry with Alex (not set up); ``store`` is Alex's store values, written first."""
    from custom_components.wakeup.store import SettingsStore

    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=3,
        minor_version=1,
        options={"sounds": list(SOUNDS), "home_zone": "zone.home", "panel": False, "tts_engine": None, "triggers": list(triggers or []), **(options or {})},
        subentries_data=[ConfigSubentryData(data=v3_person(**person), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id=PERSON)],
    )
    entry.add_to_hass(hass)
    if store is not None:
        settings = SettingsStore(hass, entry.entry_id)
        settings.data = {"people": {next(iter(entry.subentries)): store}}
        await settings.async_flush()
    return entry


# ----- version 4 entries (v0.4 shapes: places, action entries, the condition library) -----

FOCUS_SET = {
    "id": "asleep",
    "name": "Asleep",
    "condition": "or",
    "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}],
}


def v4_person(**overrides: Any) -> dict[str, Any]:
    """Version 4 subentry data for Alex: a script ring device, the focus set as the default set."""
    data: dict[str, Any] = {
        "person": PERSON,
        "ring_devices": [dict(SCRIPT_DEVICE)],
        "ringing_flag": None,
        "snooze_timer": None,
        "condition_sets": [dict(FOCUS_SET)],
        "default_set": "asleep",
        "actions": [],
        "alarms": [],
    }
    data.update(overrides)
    return data


async def make_v4_entry(
    hass: HomeAssistant,
    *,
    places: list[dict[str, Any]] | None = None,
    triggers: list[dict[str, Any]] | None = None,
    store: dict[str, Any] | None = None,
    options: dict[str, Any] | None = None,
    **person: Any,
) -> MockConfigEntry:
    """A version 4 hub entry with Alex (not set up); ``store`` is Alex's store values, written first."""
    from custom_components.wakeup.store import SettingsStore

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
            "places": list(places or []),
            "triggers": list(triggers or []),
            **(options or {}),
        },
        subentries_data=[
            ConfigSubentryData(
                data=v4_person(**person), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id=PERSON
            )
        ],
    )
    entry.add_to_hass(hass)
    if store is not None:
        settings = SettingsStore(hass, entry.entry_id)
        settings.data = {"people": {next(iter(entry.subentries)): store}}
        await settings.async_flush()
    return entry


# ----- version 5 entries (v0.5 shapes: asleep per place, default conditions, action places) -----

ASLEEP_FOCUS = {
    "condition": "or",
    "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}],
    "places": {},
}


def v5_person(**overrides: Any) -> dict[str, Any]:
    """Version 5 subentry data for Alex: a script ring device, asleep by the focus sensor everywhere."""
    import copy

    data: dict[str, Any] = {
        "person": PERSON,
        "ring_devices": [dict(SCRIPT_DEVICE)],
        "ringing_flag": None,
        "snooze_timer": None,
        "asleep": copy.deepcopy(ASLEEP_FOCUS),
        "condition_sets": [],
        "default_conditions": [],
        "actions": [],
        "alarms": [],
    }
    data.update(overrides)
    return data


async def make_v5_entry(
    hass: HomeAssistant,
    *,
    places: list[dict[str, Any]] | None = None,
    triggers: list[dict[str, Any]] | None = None,
    store: dict[str, Any] | None = None,
    options: dict[str, Any] | None = None,
    **person: Any,
) -> MockConfigEntry:
    """A version 5 hub entry with Alex (not set up); ``store`` is Alex's store values, written first."""
    from custom_components.wakeup.store import SettingsStore

    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=5,
        minor_version=1,
        options={
            "sounds": list(SOUNDS),
            "home_zone": "zone.home",
            "panel": False,
            "tts_engine": None,
            "places": list(places or []),
            "triggers": list(triggers or []),
            **(options or {}),
        },
        subentries_data=[
            ConfigSubentryData(
                data=v5_person(**person), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id=PERSON
            )
        ],
    )
    entry.add_to_hass(hass)
    if store is not None:
        settings = SettingsStore(hass, entry.entry_id)
        settings.data = {"people": {next(iter(entry.subentries)): store}}
        await settings.async_flush()
    return entry
