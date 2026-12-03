"""Actions of an alarm's occurrence (ARCHITECTURE.md "Actions", "One occurrence of an alarm").

Per action kind the service calls, the gate (the alarm and the action switched on, the action
for the person's place (v0.5), ``when`` asleep or always, the alarm entry's own conditions evaluated strictly (#48), once per occurrence),
the frozen condition items (an entity this alarm's action changes is checked once, just before
the action runs), the ramps (light fade and cover ramp, ``fade.py``) with their store records,
resume after a reload or restart, the ``wakeup_action`` event, and running an action now (the
Test button). Kind ``service`` ("Any action", P4.S8): one HA action call, checked on save with
``async_validate_actions_config`` and run by a ``helpers.script.Script`` made for each run. The controller plans the runs and calls ``start``; nothing here can delay or stop
a ring: every call runs in its own task, and every failure is caught and reported.
"""

from __future__ import annotations

import asyncio
import copy
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.components.cover import CoverEntityFeature
from homeassistant.core import Context, HomeAssistant, SupportsResponse, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.script import Script, async_validate_actions_config
from homeassistant.helpers.target import TargetSelection, async_extract_referenced_entity_ids
from homeassistant.util import dt as dt_util

from . import conditions, fade, model
from .const import DOMAIN, EVENT_ACTION, S_ACTION_ON, S_FADE, S_RAMPS

if TYPE_CHECKING:
    from .controller import PersonController

_LOGGER = logging.getLogger(__name__)

CALL_TIMEOUT = 30  # seconds per service call of an action
DONE = "done"
SKIPPED = "skipped"
FAILED = "failed"
NOT_HERE = "not in this place"  # v0.5: the action is only for other places
# Kinds whose calls change their named entities (frozen in the asleep set); a script or a scene
# changes what it likes, which is not known. "Any action" (service): the entities its call names.
CHANGES_ENTITIES = frozenset({"light", "on", "off", "climate", "cover", "press", model.ACTION_SERVICE})


class CallError(Exception):
    """An "Any action" call Home Assistant does not accept (the message says why)."""


def _step(call: dict[str, Any]) -> dict[str, Any]:
    """The stored call as one script step (HA's own action shape)."""
    step: dict[str, Any] = {"action": call["action"]}
    if call.get("target"):
        step["target"] = copy.deepcopy(call["target"])
    if call.get("data"):
        step["data"] = copy.deepcopy(call["data"])
    return step


def _sequence(call: dict[str, Any]) -> list[dict[str, Any]]:
    try:
        sequence = cv.SCRIPT_SCHEMA([_step(call)])
    except Exception as err:  # probatio's or voluptuous's Invalid
        raise CallError(str(err) or type(err).__name__) from err
    if len(sequence) != 1 or cv.determine_script_action(sequence[0]) != cv.SCRIPT_ACTION_CALL_SERVICE:
        raise CallError("exactly one action step; use a script for more")
    return sequence


async def async_validate_call(hass: HomeAssistant, call: dict[str, Any]) -> None:
    """Check a saved "Any action" call with Home Assistant (the shape is model.py's): the action
    exists and does something (not one that only answers data), and HA's action validation
    (``async_validate_actions_config``) accepts it as exactly one action step. Raises CallError."""
    domain, service = call["action"].split(".", 1)
    if not hass.services.has_service(domain, service):
        raise CallError(f"unknown action {call['action']}")
    if hass.services.supports_response(domain, service) == SupportsResponse.ONLY:
        raise CallError(f"{call['action']} only answers with data; use a script for it")
    try:
        sequence = await async_validate_actions_config(hass, _sequence(call))
    except CallError:
        raise
    except Exception as err:
        raise CallError(str(err) or type(err).__name__) from err
    if len(sequence) != 1 or cv.determine_script_action(sequence[0]) != cv.SCRIPT_ACTION_CALL_SERVICE:
        raise CallError("exactly one action step; use a script for more")


def build_script(hass: HomeAssistant, action: dict[str, Any], who: str) -> Script:
    """One run's script for an "Any action" (unloaded after its run). Raises CallError."""
    return Script(
        hass,
        _sequence(action["call"]),
        f"{who}, {action.get('name') or action.get('id')}",
        DOMAIN,
        log_exceptions=False,  # the failure is logged and reported once, here
        logger=_LOGGER,
        running_description=f"the action {action.get('name') or action.get('id')}",
        script_mode="parallel",
    )


@dataclass(frozen=True)
class Run:
    """One run of an action for one occurrence of an alarm."""

    alarm_id: str
    action_id: str
    offset: int  # the alarm entry's offset
    when: str  # asleep or always (the entry's, else by the offset)
    fire: datetime  # T, the alarm's fire time of this occurrence
    at: datetime  # T + offset (an event alarm's runs before T: at T; a countdown's: at its start at the earliest)
    nominal: datetime | None = None  # ``at`` before a countdown's start moved it (a fade's end keeps to it)

    @property
    def key(self) -> str:
        """The run key (store ``planned``, ``fade``, ``ramps``)."""
        return run_key(self.alarm_id, self.action_id)

    @property
    def at_fire(self) -> bool:
        """True for a run at T (offset 0, or before T of an event alarm)."""
        return self.at == self.fire


def run_key(alarm_id: str, action_id: str) -> str:
    """``action:<alarm id>:<action id>``."""
    return f"action:{alarm_id}:{action_id}"


def set_key(alarm_id: str, action_id: str) -> str:
    """``<alarm id>:<action id>``: an alarm entry's compiled conditions in ``ActionRunner.sets``."""
    return f"{alarm_id}:{action_id}"


def split_key(key: str) -> tuple[str, str] | None:
    """(alarm id, action id) of a run key; None when it is not one."""
    parts = key.split(":")
    if len(parts) != 3 or parts[0] != "action" or not parts[1] or not parts[2]:
        return None
    return parts[1], parts[2]


def runs_for(
    effective_actions: list[dict[str, Any]], alarm_id: str, fire: datetime, *, event: bool, start: datetime | None = None
) -> list[Run]:
    """The runs of one occurrence, in the alarm's order (``model.effective_actions``). ``start``:
    a countdown's start; a run before it runs at the start (``max(T + offset, start)``)."""
    runs = []
    for item in effective_actions:
        offset = int(item["offset"])
        nominal = fire + timedelta(minutes=max(offset, 0) if event else offset)
        at = max(nominal, start) if start is not None and start < fire else nominal
        runs.append(Run(alarm_id, item["action"], offset, item["when"], fire, at, nominal))
    return runs


def _has_position(hass: HomeAssistant, cover: str) -> bool:
    state = hass.states.get(cover)
    features = state.attributes.get("supported_features", 0) if state is not None else 0
    return bool(int(features or 0) & CoverEntityFeature.SET_POSITION)


# Colour modes that take a colour (Home Assistant also turns a colour temperature into one).
COLOUR_MODES = frozenset({"hs", "xy", "rgb", "rgbw", "rgbww"})
COLOUR_KEYS = ("color_temp_kelvin", "rgb_color")


def light_takes(hass: HomeAssistant, light: str, *, fading: bool = False) -> frozenset[str] | None:
    """The colour keys a light takes by its ``supported_color_modes``; None: not known (all are sent).
    ``fading``: a fade's values, judged as ``fade.light_caps`` does (kelvin only with color_temp)."""
    state = hass.states.get(light)
    modes = state.attributes.get("supported_color_modes") if state is not None else None
    if not modes:
        return None
    names = {str(m) for m in modes}
    takes = set()
    if "color_temp" in names or (names & COLOUR_MODES and not fading):
        takes.add("color_temp_kelvin")
    if names & COLOUR_MODES:
        takes.add("rgb_color")
    return frozenset(takes)


def _light_calls(
    hass: HomeAssistant,
    action: dict[str, Any],
    data: dict[str, Any],
    lights: list[str] | None,
    dropped: list[tuple[str, str]] | None,
    fading: bool = False,
) -> list[tuple[str, str, dict[str, Any]]]:
    """``light.turn_on`` with ``data``. With a colour, each light gets only what its modes take
    (one call per kind of light); ``dropped`` collects (light, key) left out."""
    entities = list(action.get("entities") or [])
    colour = [k for k in COLOUR_KEYS if k in data]
    if not colour:
        targets: dict[str, Any] = {}
        if entities:
            targets["entity_id"] = entities
        if action.get("areas"):
            targets["area_id"] = list(action["areas"])
        return [("light", "turn_on", {**targets, **data})]
    groups: dict[tuple[str, ...], list[str]] = {}
    for light in entities if lights is None else lights:
        takes = light_takes(hass, light, fading=fading)
        left = tuple(k for k in colour if takes is not None and k not in takes)
        if dropped is not None:
            dropped.extend((light, k) for k in left)
        groups.setdefault(left, []).append(light)
    return [
        ("light", "turn_on", {"entity_id": group, **{k: v for k, v in data.items() if k not in left}})
        for left, group in groups.items()
    ]


def service_calls(
    hass: HomeAssistant,
    action: dict[str, Any],
    *,
    now: bool = False,
    lights: list[str] | None = None,
    dropped: list[tuple[str, str]] | None = None,
) -> list[tuple[str, str, dict[str, Any]]]:
    """The service calls of an action at once (no ramp). ``now`` (the Test button): a light fade
    sends its end values and a cover ramp goes straight to its position. ``lights``: a light
    action's lights with those of its areas, judged one by one when a colour is sent."""
    kind = action.get("kind")
    entities = list(action.get("entities") or [])
    if kind == "light":
        data: dict[str, Any] = {}
        fading = action.get("fade")
        if fading and now:
            spec = fade.FadeSpec.from_fade(fading)
            data.update(brightness_pct=round(spec.end_pct), color_temp_kelvin=spec.end_kelvin)
        else:
            if action.get("brightness_pct") is not None:
                data["brightness_pct"] = action["brightness_pct"]
            for key in ("color_temp_kelvin", "transition"):
                if action.get(key):
                    data[key] = action[key]
            if action.get("rgb_color") is not None and not data.get("color_temp_kelvin"):
                data["rgb_color"] = list(action["rgb_color"])
        return _light_calls(hass, action, data, lights, dropped, fading=bool(fading and now))
    if kind in ("on", "off"):
        return [("homeassistant", f"turn_{kind}", {"entity_id": entities})]
    if kind == "climate":
        calls = [("climate", "set_hvac_mode", {"entity_id": entities, "hvac_mode": action.get("hvac_mode")})]
        if action.get("temperature") is not None:
            calls.append(("climate", "set_temperature", {"entity_id": entities, "temperature": action["temperature"]}))
        return calls
    if kind == "cover":
        position = int(action.get("position", 100))
        with_position = [c for c in entities if _has_position(hass, c)]
        others = [c for c in entities if c not in with_position]
        calls = []
        if with_position:
            calls.append(("cover", "set_cover_position", {"entity_id": with_position, "position": position}))
        if others:
            calls.append(("cover", "open_cover" if position >= 50 else "close_cover", {"entity_id": others}))
        return calls
    if kind == "press":
        calls = []
        for domain in ("button", "input_button"):
            if chosen := [e for e in entities if e.split(".", 1)[0] == domain]:
                calls.append((domain, "press", {"entity_id": chosen}))
        return calls
    if kind == "script":
        calls = []
        for script in entities:
            data = {"entity_id": script}
            if action.get("variables"):
                data["variables"] = dict(action["variables"])
            calls.append(("script", "turn_on", data))
        return calls
    if kind == "scene":
        return [("scene", "turn_on", {"entity_id": entities})]
    return []


class ActionRunner:
    """One person's action runs and ramps (``controller.action_runner``)."""

    def __init__(self, controller: PersonController) -> None:
        """Nothing runs until the controller starts a run."""
        self.c = controller
        self.hass = controller.hass
        # Each alarm entry's own conditions, by set key ``<alarm id>:<action id>``.
        self.sets: dict[str, conditions.CompiledSet] = {}
        self.ramps: dict[str, fade.FadeRun | fade.CoverRamp] = {}  # by run key
        self._dropped_logged: set[tuple[str, str]] = set()  # (light, key) logged once (#67)
        self.last: dict[str, dict[str, Any]] = {}  # by action id: {at, alarm, result, reason}
        self._stopped = False

    async def async_prepare(self) -> None:
        """Compile each alarm entry's own conditions, resolved from the library (once per reload)."""
        names = {a.get("id"): a.get("name") or a.get("id") for a in self.c.actions}
        for alarm in self.c.alarms:
            for item in model.effective_actions(alarm, {"actions": self.c.actions, **self.c.library}):
                if item["conditions"] is not None:
                    self.sets[set_key(alarm["id"], item["action"])] = await conditions.async_compile(
                        self.hass,
                        item["conditions"],
                        where=f"the conditions of {names.get(item['action'])} in the alarm {alarm.get('name') or alarm['id']}",
                    )

    @callback
    def async_stop(self) -> None:
        """Unload: every ramp stops where it is; its record stays for the resume."""
        self._stopped = True
        for run in self.ramps.values():
            run.stop()
        self.ramps.clear()

    # ----- lookups ---------------------------------------------------------------------

    def action(self, action_id: str) -> dict[str, Any] | None:
        """One action of the person's library."""
        return next((a for a in self.c.actions if a.get("id") == action_id), None)

    def area_lights(self, areas: list[str]) -> list[str]:
        """The lights of some areas as they are now."""
        if not areas:
            return []
        selected = async_extract_referenced_entity_ids(self.hass, TargetSelection({"area_id": list(areas)}))
        return sorted(e for e in selected.indirectly_referenced if e.startswith("light."))

    def lights(self, action: dict[str, Any]) -> list[str]:
        """A light action's lights, with the lights of its areas."""
        return list(dict.fromkeys([*(action.get("entities") or []), *self.area_lights(action.get("areas") or [])]))

    def controlled(self, action: dict[str, Any], script: Script | None = None) -> set[str]:
        """The entities an action changes (frozen in the alarm's asleep set before it runs).
        "Any action": its script's ``referenced_entities``, with the entities of the areas,
        devices, floors and labels of its target that are in the action's own domain (light.turn_on
        on an area: its lights; never the bed sensor in that room)."""
        if action.get("kind") not in CHANGES_ENTITIES:
            return set()
        if action.get("kind") == "light":
            return set(self.lights(action))
        if action.get("kind") == model.ACTION_SERVICE:
            return self.call_controlled(action, script)
        return set(action.get("entities") or [])

    def call_controlled(self, action: dict[str, Any], script: Script | None) -> set[str]:
        call = action.get("call") or {}
        found = set(script.referenced_entities) if script is not None else set(model.call_entities(call))
        target = {k: v for k, v in (call.get("target") or {}).items() if k != "entity_id"}
        if target:
            domain = str(call.get("action", "")).split(".", 1)[0]
            selected = async_extract_referenced_entity_ids(self.hass, TargetSelection(target))
            found |= {e for e in selected.indirectly_referenced if e.split(".", 1)[0] == domain}
        return found

    # ----- the gate and a run ---------------------------------------------------------------

    def gate(self, run: Run, action: dict[str, Any] | None, occurrence: dict[str, Any], asleep: bool | None) -> str | None:
        """Why the run is skipped (None: it runs). ``asleep``: the alarm's check at T, if made."""
        if run.action_id in (occurrence.get("done") or []):
            return "already done"
        if action is None:
            return "deleted"
        if not self.c.runs_allowed(run.alarm_id, occurrence):
            return "alarm off"
        if self.c.map_value(S_ACTION_ON, run.action_id, True) is False:
            return "action off"
        if not model.action_here(action, self.c.current_place):
            return NOT_HERE
        if run.when == model.ACTION_ASLEEP:
            if asleep is None:
                asleep = self.c.alarm_asleep(run.alarm_id)[0]
            if not asleep:
                return "not asleep"
            if run.offset > 0 and not occurrence.get("rang"):
                return "not rung"
        compiled = self.sets.get(set_key(run.alarm_id, run.action_id))
        if compiled is not None and not compiled.evaluate_strict(self.hass):
            return "conditions"
        return None

    @callback
    def start(self, run: Run, *, asleep: bool | None = None, occurrence: dict[str, Any] | None = None) -> bool:
        """Gate the run, mark it done for its occurrence, freeze what it changes, then run it in
        its own task. Returns True when it runs. Never raises: the ring comes next."""
        if self._stopped:
            return False
        try:
            return self._start(run, asleep, occurrence)
        except Exception as err:
            _LOGGER.exception("%s: the action %s of %s could not start", self.c.name, run.action_id, run.alarm_id)
            try:
                self._report(run.alarm_id, run.action_id, FAILED, f"could not start: {err or type(err).__name__}")
            except Exception:
                _LOGGER.exception("%s: could not report the action %s", self.c.name, run.action_id)
            return False

    def _start(self, run: Run, asleep: bool | None, occurrence: dict[str, Any] | None) -> bool:
        if occurrence is None:
            occurrence = self.c.occurrence_for(run.alarm_id, run.fire)
        action = self.action(run.action_id)
        reason = self.gate(run, action, occurrence, asleep)
        if reason == "already done":
            return False
        occurrence.setdefault("done", []).append(run.action_id)  # before it runs: a reload never runs it twice
        if reason is not None or action is None:
            self.c.hub.store.async_save()
            _LOGGER.debug("%s: %s of %s skipped: %s", self.c.name, run.action_id, run.alarm_id, reason)
            self._report(run.alarm_id, run.action_id, SKIPPED, reason)
            return False
        script = None
        if action.get("kind") == model.ACTION_SERVICE:
            try:
                script = build_script(self.hass, action, self.c.name)
            except CallError as err:
                self.c.hub.store.async_save()
                _LOGGER.error("%s: the action %s cannot run: %s", self.c.name, action.get("name"), err)
                self._report(run.alarm_id, run.action_id, FAILED, str(err))
                return False
        try:
            if controlled := self.controlled(action, script):
                kept = self.c.alarm_set(run.alarm_id).freeze(self.hass, controlled)
                frozen = occurrence.setdefault("frozen", {})
                for key, value in kept.items():
                    frozen.setdefault(key, value)  # the first action that changes it decides
        except Exception:
            if script is not None:
                self.hass.async_create_task(script.async_unload())
            raise
        self.c.hub.store.async_save()
        self.c.hub.entry.async_create_task(self.hass, self._async_perform(run, action, script), f"wakeup action {run.action_id}")
        return True

    @callback
    def skip(self, run: Run, occurrence: dict[str, Any], reason: str) -> None:
        """Mark a run handled without running it (a run missed too long ago)."""
        if run.action_id in (occurrence.get("done") or []):
            return
        occurrence.setdefault("done", []).append(run.action_id)
        self.c.hub.store.async_save()
        self._report(run.alarm_id, run.action_id, SKIPPED, reason)

    async def _async_perform(self, run: Run, action: dict[str, Any], script: Script | None = None) -> None:
        try:
            result, reason = await self._async_calls(action, run, script)
        except Exception as err:  # never let an action reach the ring
            _LOGGER.exception("%s: the action %s failed", self.c.name, action.get("name"))
            result, reason = FAILED, str(err) or type(err).__name__
        self._report(run.alarm_id, run.action_id, result, reason)

    async def _async_calls(self, action: dict[str, Any], run: Run | None, script: Script | None = None) -> tuple[str, str | None]:
        kind = action.get("kind")
        if kind == model.ACTION_SERVICE:
            return await self._async_run_script(action, script)
        if run is not None and kind == "light" and action.get("fade"):
            await self._async_start_fade(action, run)
            return DONE, None
        dropped: list[tuple[str, str]] = []
        lights = self.lights(action) if kind == "light" else None
        calls = service_calls(self.hass, action, now=run is None, lights=lights, dropped=dropped)
        self._log_dropped(action, dropped)
        if run is not None and kind == "cover" and int(action.get("ramp_minutes") or 0) > 0:
            ramped = [c for c in action.get("entities") or [] if _has_position(self.hass, c)]
            if ramped:
                await self._async_start_cover_ramp(action, run, ramped)
            calls = [call for call in calls if call[1] != "set_cover_position"]
        if kind == "script":
            missing = [e for e in action.get("entities") or [] if self.hass.states.get(e) is None]
            if missing:
                _LOGGER.error("%s: the script %s of the action %s does not exist", self.c.name, ", ".join(missing), action.get("name"))
                calls = [call for call in calls if call[2]["entity_id"] not in missing]
                if not calls:
                    return FAILED, f"{', '.join(missing)} does not exist"
        context = Context()
        errors = []
        for domain, service, data in calls:
            try:
                async with asyncio.timeout(CALL_TIMEOUT):
                    await self.hass.services.async_call(domain, service, data, blocking=True, context=context)
            except Exception as err:  # one call must not cost the others
                _LOGGER.warning("%s: the action %s: %s.%s failed: %s", self.c.name, action.get("name"), domain, service, err)
                errors.append(f"{domain}.{service}: {err or type(err).__name__}")
        return (FAILED, "; ".join(errors)) if errors else (DONE, None)

    def _log_dropped(self, action: dict[str, Any], dropped: list[tuple[str, str]]) -> None:
        """A colour a light cannot take: logged once per light and kind while Home Assistant runs."""
        for light, key in dropped:
            if (light, key) in self._dropped_logged:
                continue
            self._dropped_logged.add((light, key))
            what = "colour temperature" if key == "color_temp_kelvin" else "colour"
            _LOGGER.warning("%s: %s takes no %s; the action %s sends it the rest", self.c.name, light, what, action.get("name"))

    async def _async_run_script(self, action: dict[str, Any], script: Script | None) -> tuple[str, str | None]:
        """Run an "Any action" under Wake-up's own Context; a failure is reported, never raised."""
        name = (action.get("call") or {}).get("action")
        try:
            if script is None:
                script = build_script(self.hass, action, self.c.name)
        except CallError as err:
            _LOGGER.error("%s: the action %s cannot run: %s", self.c.name, action.get("name"), err)
            return FAILED, str(err)
        try:
            async with asyncio.timeout(CALL_TIMEOUT):
                await script.async_run(context=Context())
        except Exception as err:
            _LOGGER.warning("%s: the action %s: %s failed: %s", self.c.name, action.get("name"), name, err)
            return FAILED, f"{name}: {err or type(err).__name__}"
        finally:
            await script.async_unload()
        return DONE, None

    @callback
    def _report(self, alarm_id: str | None, action_id: str, result: str, reason: str | None) -> None:
        self.last[action_id] = {"at": dt_util.now().isoformat(), "alarm": alarm_id, "result": result, "reason": reason}
        self.hass.bus.async_fire(
            EVENT_ACTION, {"person": self.c.person, "alarm": alarm_id, "action": action_id, "result": result, "reason": reason}
        )
        self.c.notify_listeners()

    async def async_test(self, action_id: str) -> str:
        """Run an action now, without the gate (the Test button). A ramp goes straight to its end."""
        action = self.action(action_id)
        if action is None:
            return FAILED
        try:
            result, reason = await self._async_calls(action, None)
        except Exception as err:
            result, reason = FAILED, str(err) or type(err).__name__
        self._report(None, action_id, result, reason)
        return result

    # ----- ramps -------------------------------------------------------------------------------

    def _records(self, key: str) -> dict[str, dict[str, Any]]:
        records = self.c.settings.get(key)
        if not isinstance(records, dict):
            records = self.c.settings[key] = {}
        return records

    @callback
    def _newer_wins(self, run: Run) -> None:
        """Two alarms never ramp the same action at once: the older ramp stops where it is."""
        for key in [k for k in (*self._records(S_FADE), *self._records(S_RAMPS)) if k != run.key]:
            if (split_key(key) or ("", ""))[1] == run.action_id:
                self.drop(key)

    async def _async_start_fade(self, action: dict[str, Any], run: Run) -> None:
        self._newer_wins(run)
        start = run.at
        # A run a countdown's start moved keeps its end: the fade lasts the time left.
        end = max(start, (run.nominal or start) + timedelta(minutes=model.fade_minutes(action["fade"], run.offset)))
        record = {"start": start.isoformat(), "end": end.isoformat(), "fire": run.fire.isoformat(), "lights": self.lights(action), "left": []}
        self._records(S_FADE)[run.key] = record
        self.c.hub.store.async_save()
        await self._async_begin(run.key, action, record)

    async def _async_start_cover_ramp(self, action: dict[str, Any], run: Run, covers: list[str]) -> None:
        self._newer_wins(run)
        origin = {}
        for cover in covers:
            state = self.hass.states.get(cover)
            position = state.attributes.get("current_position") if state is not None else None
            if not isinstance(position, (int, float)):
                position = 100 if state is not None and state.state == "open" else 0
            origin[cover] = position
        start = run.at
        end = max(start, (run.nominal or start) + timedelta(minutes=int(action.get("ramp_minutes") or 0)))
        record = {
            "kind": "cover",
            "entities": covers,
            "from": origin,
            "to": int(action.get("position", 100)),
            "start": start.isoformat(),
            "end": end.isoformat(),
            "fire": run.fire.isoformat(),
            "left": [],
        }
        self._records(S_RAMPS)[run.key] = record
        self.c.hub.store.async_save()
        await self._async_begin(run.key, action, record)

    async def _async_begin(self, key: str, action: dict[str, Any], record: dict[str, Any]) -> None:
        if old := self.ramps.pop(key, None):
            old.stop()
        start = dt_util.parse_datetime(str(record.get("start")))
        end = dt_util.parse_datetime(str(record.get("end")))
        if start is None or end is None or self._stopped:
            if not self._stopped:
                self.drop(key)
            return
        run: fade.FadeRun | fade.CoverRamp

        @callback
        def _leave(_entity: str) -> None:
            if self.ramps.get(key) is run:
                record["left"] = list(run.left)
                self.c.hub.store.async_save()

        @callback
        def _done() -> None:
            if self.ramps.get(key) is run:
                self.drop(key)

        name = f"{self.c.name}, {action.get('name') or action.get('id')}"
        if record.get("kind") == "cover":
            run = fade.CoverRamp(
                self.hass,
                self.c.hub.entry,
                name=name,
                covers=list(record.get("entities") or []),
                origin={str(k): float(v) for k, v in (record.get("from") or {}).items()},
                target=int(record.get("to", 100)),
                start=start,
                end=end,
                left=list(record.get("left") or []),
                on_leave=_leave,
                on_done=_done,
            )
        else:
            run = fade.FadeRun(
                self.hass,
                self.c.hub.entry,
                name=name,
                lights=list(record.get("lights") or []),
                spec=fade.FadeSpec.from_fade(action.get("fade") or {}),
                start=start,
                end=end,
                left=list(record.get("left") or []),
                on_leave=_leave,
                on_done=_done,
            )
        self.ramps[key] = run
        self.c.hub.async_view_changed()
        await run.async_begin()

    @callback
    def drop(self, key: str) -> None:
        """Stop a ramp where it is and forget it."""
        if run := self.ramps.pop(key, None):
            run.stop()
        found = False
        for records in (self._records(S_FADE), self._records(S_RAMPS)):
            found = records.pop(key, None) is not None or found
        if found:
            self.c.hub.store.async_save()
            self.c.hub.async_view_changed()

    @callback
    def drop_alarm(self, alarm_id: str) -> None:
        """The alarm's next ring was skipped: its started ramps (a fade toward that ring) stop where they are."""
        for records in (self._records(S_FADE), self._records(S_RAMPS)):
            for key in list(records):
                parts = split_key(key)
                if parts is not None and parts[0] == alarm_id:
                    self.drop(key)
        for key in [k for k in self.ramps if (parts := split_key(k)) is not None and parts[0] == alarm_id]:
            self.drop(key)

    @callback
    def stop_for_ring(self, alarm_id: str | None, until: datetime) -> None:
        """The alarm's real ring ended: its ramps of this or an earlier occurrence stop (#37)."""
        try:
            for records in (self._records(S_FADE), self._records(S_RAMPS)):
                for key, record in list(records.items()):
                    parts = split_key(key)
                    fire = dt_util.parse_datetime(str(record.get("fire"))) if isinstance(record, dict) else None
                    if parts is not None and parts[0] == alarm_id and (fire is None or fire <= until):
                        _LOGGER.debug("%s: the ramp %s stops with the ring", self.c.name, key)
                        self.drop(key)
        except Exception:
            _LOGGER.exception("%s: could not stop the ramps", self.c.name)

    @callback
    def prune(self) -> None:
        """Ramps of an alarm switched off or deleted, or of an action deleted, stop where they are."""
        for records in (self._records(S_FADE), self._records(S_RAMPS)):
            for key in list(records):
                parts = split_key(key)
                occurrence = self.c.occurrence(parts[0]) if parts else None
                if parts is None or self.action(parts[1]) is None or not self.c.runs_allowed(parts[0], occurrence):
                    self.drop(key)

    def _usable(self, key: str, record: Any, now: datetime) -> dict[str, Any] | None:
        parts = split_key(key)
        if parts is None or not isinstance(record, dict):
            return None
        action = self.action(parts[1])
        end = dt_util.parse_datetime(str(record.get("end")))
        if action is None or end is None or now >= end:
            return None
        if record.get("kind") == "cover":
            ok = action.get("kind") == "cover" and int(action.get("ramp_minutes") or 0) > 0
        else:
            ok = action.get("kind") == "light" and bool(action.get("fade"))
        if not ok or not self.c.runs_allowed(parts[0], self.c.occurrence(parts[0])):
            return None
        return action

    async def async_resume(self) -> None:
        """After a reload or restart: each stored ramp goes on at the clock's progress."""
        now = dt_util.now()
        for records in (self._records(S_FADE), self._records(S_RAMPS)):
            for key, record in list(records.items()):
                if self._stopped:
                    return
                action = self._usable(key, record, now)
                if action is None:
                    self.drop(key)  # done, changed or deleted meanwhile
                    continue
                if key in self.ramps:
                    continue
                _LOGGER.info("%s: the ramp %s goes on after a reload or restart", self.c.name, key)
                # Its own task: a slow light must not delay a catch-up ring that follows.
                self.c.hub.entry.async_create_task(self.hass, self._async_resume_one(key, action, record), "wakeup ramp resume")

    async def _async_resume_one(self, key: str, action: dict[str, Any], record: dict[str, Any]) -> None:
        if self._stopped or key in self.ramps:
            return
        try:
            await self._async_begin(key, action, record)
        except Exception:
            _LOGGER.exception("%s: the ramp %s could not go on", self.c.name, key)
