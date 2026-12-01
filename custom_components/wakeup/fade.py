"""The sunrise fade of a wake group (#26).

Pure maths first (progress, values per step, clamping, the manual-change test), then
``FadeRun``: one step every 30 seconds with ``async_call_later``, each ``light.turn_on`` with a
transition that reaches the clock's value at the next step, under a Context of Wake-up's own.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HassJob,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import (
    FADE_DEFAULTS,
    GRP_FADE_END_KELVIN,
    GRP_FADE_END_PCT,
    GRP_FADE_MINUTES,
    GRP_FADE_START_KELVIN,
    GRP_FADE_START_PCT,
)

_LOGGER = logging.getLogger(__name__)

STEP_SECONDS = 30
CALL_TIMEOUT = 10  # seconds per light and step
# A light's own report (no Wake-up context: the 5-second context window has passed) still
# belongs to the fade while it lies between the light's value before the step and the value
# sent, widened by these margins (lights round brightness and convert kelvin through mireds).
BRIGHTNESS_MARGIN = 13  # of 255, about 5 %
KELVIN_MARGIN = 250
KELVIN_MIN = 1000
KELVIN_MAX = 20000


# ----- pure maths ---------------------------------------------------------------------------


@dataclass(frozen=True)
class FadeSpec:
    """Start and end of a fade: brightness in percent, colour temperature in kelvin."""

    start_pct: float
    end_pct: float
    start_kelvin: int
    end_kelvin: int

    @classmethod
    def from_group(cls, group: Mapping[str, Any]) -> FadeSpec:
        """The group's fade values; an empty field takes the default of #26."""

        def value(key: str) -> float:
            raw = group.get(key)
            try:
                return float(raw) if raw not in (None, "") else float(FADE_DEFAULTS[key])
            except (TypeError, ValueError):
                return float(FADE_DEFAULTS[key])

        return cls(
            start_pct=min(max(value(GRP_FADE_START_PCT), 1.0), 100.0),
            end_pct=min(max(value(GRP_FADE_END_PCT), 1.0), 100.0),
            start_kelvin=int(min(max(value(GRP_FADE_START_KELVIN), KELVIN_MIN), KELVIN_MAX)),
            end_kelvin=int(min(max(value(GRP_FADE_END_KELVIN), KELVIN_MIN), KELVIN_MAX)),
        )


def fade_minutes(group: Mapping[str, Any], lights_lead: float) -> float:
    """The fade time: the group's own, else the person's lights lead; never below 0."""
    raw = group.get(GRP_FADE_MINUTES)
    try:
        minutes = float(raw) if raw not in (None, "") else float(lights_lead or 0)
    except (TypeError, ValueError):
        minutes = float(lights_lead or 0)
    return max(minutes, 0.0)


def progress(start: datetime, end: datetime, at: datetime) -> float:
    """How far the fade is at ``at``: 0 at the start, 1 at the end (and for a zero fade time)."""
    total = (end - start).total_seconds()
    if total <= 0:
        return 1.0
    return min(max((at - start).total_seconds() / total, 0.0), 1.0)


def lerp(start: float, end: float, p: float) -> float:
    """The value at progress p between start and end."""
    return start + (end - start) * p


def clamp_kelvin(kelvin: float, low: Any, high: Any) -> int:
    """Kelvin within the light's range (a missing bound does not clamp)."""
    value = float(kelvin)
    if isinstance(low, (int, float)) and value < low:
        value = float(low)
    if isinstance(high, (int, float)) and value > high:
        value = float(high)
    return round(value)


@dataclass(frozen=True)
class LightCaps:
    """What a light can do, read from its state attributes."""

    brightness: bool
    kelvin: bool
    min_kelvin: int | None = None
    max_kelvin: int | None = None


def light_caps(attributes: Mapping[str, Any]) -> LightCaps:
    """A light dims unless it is on/off only; it takes kelvin only with the color_temp mode."""
    modes = {str(m) for m in attributes.get("supported_color_modes") or []}
    if not modes:
        return LightCaps(brightness=True, kelvin=False)
    return LightCaps(
        brightness=bool(modes - {"onoff", "unknown"}),
        kelvin="color_temp" in modes,
        min_kelvin=attributes.get("min_color_temp_kelvin"),
        max_kelvin=attributes.get("max_color_temp_kelvin"),
    )


def step_data(spec: FadeSpec, p: float, caps: LightCaps) -> dict[str, Any]:
    """The light.turn_on values at progress p for one light (without entity and transition)."""
    data: dict[str, Any] = {}
    if caps.brightness:
        data["brightness_pct"] = min(max(round(lerp(spec.start_pct, spec.end_pct, p)), 1), 100)
    if caps.kelvin:
        kelvin = lerp(spec.start_kelvin, spec.end_kelvin, p)
        data["color_temp_kelvin"] = clamp_kelvin(kelvin, caps.min_kelvin, caps.max_kelvin)
    return data


@dataclass(frozen=True)
class Step:
    """One step: the progress to reach, the transition to reach it, and whether it is the last."""

    p: float
    transition: float
    last: bool


def next_step(start: datetime, end: datetime, now: datetime) -> Step:
    """Aim at the clock's value at the next step, so the lights reach the end values on time."""
    if now >= end:
        return Step(1.0, 0.0, True)
    target = min(now + timedelta(seconds=STEP_SECONDS), end)
    return Step(progress(start, end, target), (target - now).total_seconds(), target >= end)


def pct_to_255(pct: float) -> int:
    """Brightness percent to Home Assistant's 0-255 attribute."""
    return round(float(pct) * 255 / 100)


@dataclass(frozen=True)
class Band:
    """What a light may report while a step is in flight: from its value before to the sent value."""

    brightness: tuple[int, int] | None
    kelvin: tuple[int, int] | None


def band_for(state: State | None, data: Mapping[str, Any]) -> Band:
    """The band of one step, from the light's state before the call and the values sent.

    A value whose before is unknown is not judged: a light turned on from off may start at
    its last colour or its own minimum brightness, and a light in a colour mode has no kelvin.
    Off, a user's change and an automation's change still count during such a step.
    """
    if state is None or state.state != STATE_ON:
        return Band(None, None)
    attributes = state.attributes
    brightness = None
    before = attributes.get("brightness")
    if "brightness_pct" in data and isinstance(before, (int, float)):
        sent = pct_to_255(data["brightness_pct"])
        brightness = (round(min(before, sent)), round(max(before, sent)))
    kelvin = None
    before_k = attributes.get("color_temp_kelvin")
    if "color_temp_kelvin" in data and isinstance(before_k, (int, float)):
        sent_k = int(data["color_temp_kelvin"])
        kelvin = (round(min(before_k, sent_k)), round(max(before_k, sent_k)))
    return Band(brightness, kelvin)


def looks_manual(state: str, attributes: Mapping[str, Any], band: Band | None) -> bool:
    """A report without Wake-up's context: True when it does not fit the step in flight.

    Off always counts as a change by hand; unavailable and unknown never do (the light comes
    back into the fade). Colour reports without a kelvin value are not judged.
    """
    if state == STATE_OFF:
        return True
    if state != STATE_ON or band is None:
        return False
    brightness = attributes.get("brightness")
    if band.brightness and isinstance(brightness, (int, float)):
        low, high = band.brightness
        if not low - BRIGHTNESS_MARGIN <= brightness <= high + BRIGHTNESS_MARGIN:
            return True
    kelvin = attributes.get("color_temp_kelvin")
    if band.kelvin and isinstance(kelvin, (int, float)):
        low, high = band.kelvin
        if not low - KELVIN_MARGIN <= kelvin <= high + KELVIN_MARGIN:
            return True
    return False


# ----- the run ------------------------------------------------------------------------------


class FadeRun:
    """One wake group's fade: steps, the manual-change exit, stop.

    ``on_leave(light)`` is called when a light leaves the fade (so the owner can store it);
    ``on_done()`` when the fade reached its end or no light is left. ``stop()`` ends it quietly
    (ring stopped, unload); the lights stay as they are.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        *,
        name: str,
        lights: list[str],
        spec: FadeSpec,
        start: datetime,
        end: datetime,
        left: list[str] | None = None,
        on_leave: Callable[[str], None] | None = None,
        on_done: Callable[[], None] | None = None,
    ) -> None:
        """Prepare the run; nothing is sent until async_begin."""
        self.hass = hass
        self.entry = entry
        self.name = name
        self.spec = spec
        self.start = start
        self.end = end
        self.left: list[str] = list(left or [])
        self.lights: list[str] = [light for light in dict.fromkeys(lights) if light not in self.left]
        self.context = Context()
        self.done = False
        self.steps = 0
        self._bands: dict[str, Band] = {}
        self._on_leave = on_leave
        self._on_done = on_done
        self._timer: CALLBACK_TYPE | None = None
        self._unsub_state: CALLBACK_TYPE | None = None

    async def async_begin(self) -> None:
        """Watch the lights for changes by hand, then send the first step."""
        if not self.lights:
            self._finish()
            return
        self._unsub_state = async_track_state_change_event(self.hass, self.lights, self._state_changed)
        await self.async_step()

    async def async_step(self) -> None:
        """Send every light its value for the next step, then plan the one after."""
        self._timer = None
        if self.done:
            return
        step = next_step(self.start, self.end, dt_util.now())
        calls = []
        for light in list(self.lights):
            state = self.hass.states.get(light)
            if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
                self._bands.pop(light, None)  # its values when it comes back are not judged
                continue  # tried again at the next step
            data = step_data(self.spec, step.p, light_caps(state.attributes))
            self._bands[light] = band_for(state, data)
            data["entity_id"] = light
            if step.transition >= 1:
                data["transition"] = round(step.transition)
            calls.append(self._call(light, data))
        self.steps += 1
        if calls:
            await asyncio.gather(*calls)
        if self.done:
            return
        if step.last:
            _LOGGER.debug("%s: sunrise fade reached its end", self.name)
            self._finish()
            return
        self._timer = async_call_later(self.hass, STEP_SECONDS, HassJob(self._tick, cancel_on_shutdown=True))

    @callback
    def _tick(self, _now: datetime) -> None:
        self._timer = None
        if not self.done:
            self.entry.async_create_task(self.hass, self.async_step(), "wakeup fade step")

    async def _call(self, light: str, data: dict[str, Any]) -> None:
        if self.done or light not in self.lights:
            return
        try:
            async with asyncio.timeout(CALL_TIMEOUT):
                await self.hass.services.async_call("light", "turn_on", data, blocking=True, context=self.context)
        except TimeoutError:
            _LOGGER.warning("%s: %s gave no answer within %s s during the fade", self.name, light, CALL_TIMEOUT)
        except Exception as err:  # one light must not stop the others
            _LOGGER.warning("%s: fade step for %s failed: %s", self.name, light, err)

    @callback
    def _state_changed(self, event: Event[EventStateChangedData]) -> None:
        light = event.data["entity_id"]
        if self.done or light not in self.lights:
            return
        new = event.data["new_state"]
        if new is None:
            self._leave(light, "was removed")
            return
        context = new.context
        if self.context.id in (context.id, context.parent_id):
            return  # Wake-up's own step
        if new.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return
        if new.state == STATE_OFF:
            self._leave(light, "was turned off")
        elif context.user_id or context.parent_id:
            self._leave(light, "was changed by a user or an automation")
        elif looks_manual(new.state, new.attributes, self._bands.get(light)):
            self._leave(light, "was changed on the light")

    @callback
    def _leave(self, light: str, why: str) -> None:
        _LOGGER.info("%s: %s %s, so it leaves the sunrise fade", self.name, light, why)
        self.lights.remove(light)
        self.left.append(light)
        self._bands.pop(light, None)
        if self._on_leave is not None:
            self._on_leave(light)
        if not self.lights:
            self._finish()

    @callback
    def _finish(self) -> None:
        if self.done:
            return
        self.stop()
        if self._on_done is not None:
            self._on_done()

    @callback
    def stop(self) -> None:
        """End the fade now; the lights stay as they are."""
        self.done = True
        if self._timer is not None:
            self._timer()
            self._timer = None
        if self._unsub_state is not None:
            self._unsub_state()
            self._unsub_state = None
