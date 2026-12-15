"""The ring loop: one per ring (ARCHITECTURE.md, "The ring loop and its states").

Per target a timer chain (ring, wait, ring again) with ``async_call_later``, so tests drive
it with ``async_fire_time_changed``; a snooze pauses it, the end cuts every target, sends
the final notes and sets media volumes back. Script devices get one call per ring, as v0.1.

Safety rules (review 29a): a loop rings only while it is the controller's loop for the
current ring_id; pause and end are marked at once (synchronously) and every call checks
them, and the cut waits for rounds in flight, so a ring call never lands after its cut;
a device that could not be resolved is tried again every RETRY_SECONDS.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass
import logging
import math
from typing import TYPE_CHECKING, Any

from homeassistant.components import persistent_notification
from homeassistant.core import CALLBACK_TYPE, HassJob, callback
from homeassistant.helpers.event import async_call_later
from homeassistant.util import dt as dt_util

from . import engine, targets as target_lookup, ways
from .const import DEV_ID, DEV_SCRIPT, DEV_WAY

if TYPE_CHECKING:
    from .controller import PersonController

_LOGGER = logging.getLogger(__name__)

CALL_TIMEOUT = 10  # seconds per target and round
RETRY_SECONDS = 30  # a device that could not be resolved is tried again this often
RETRY_TIMER = -1  # timer key of the retry


@dataclass
class DevicePlan:
    """One enabled ring device with what it rings with in this ring."""

    device: dict[str, Any]
    ref: str  # entity or device ID
    sounds: list[str]
    volume: float | None
    repeat: int  # the device's set seconds between rounds (0: the way decides)
    # A phone's Notify again (v0.6.1): the alarm's own choice (None: none) and the person's default,
    # each "sound" (when the sound ends) or seconds.
    notify_own: int | str | None = None
    notify_default: int | str = "sound"


@dataclass
class ScriptRun:
    """Script devices that share one script call."""

    script: str
    keys: list[str]
    labels: list[str]
    run: engine.RingRun


class RingLoop:
    """Rings every target of one ring until it ends."""

    def __init__(self, controller: PersonController, ring_id: str) -> None:
        """Create the loop; async_prepare resolves the devices, async_start sends the first round."""
        self.controller = controller
        self.hass = controller.hass
        self.ring_id = ring_id
        ring = controller.ring
        self._title = ring.name if ring else "Wake-up"
        # Volumes before the ring, kept in the stored ring so a reload or restart restores them.
        self.saved_volumes: dict[str, float] = ring.volumes if ring else {}
        self.targets: list[ways.Target] = []
        self.script_runs: list[ScriptRun] = []
        self._pending: list[DevicePlan] = []  # devices that could not be resolved yet
        # Per row: device (the ring device id), label, way, result ("ok" or the error), rang (at
        # least once). A row is a ring device, or one phone of a device that stands for several.
        self.results: dict[str, dict[str, Any]] = {}
        self._timers: dict[int, CALLBACK_TYPE] = {}
        self._last_sent: dict[int, Any] = {}
        self._seen_playing: dict[int, bool] = {}
        self._active = True
        self._paused = False
        self._ended = False
        self._inflight = 0
        self._idle = asyncio.Event()
        self._idle.set()

    # ----- state -------------------------------------------------------------

    @property
    def targets_ok(self) -> int:
        """Ring devices that rang at least once in this ring (a device with several phones counts once)."""
        return len({r["device"] for r in self.results.values() if r["rang"]})

    @property
    def _current(self) -> bool:
        """True while this loop belongs to the controller's current ring."""
        c = self.controller
        return c.ring_loop is self and c.ring is not None and c.ring.ring_id == self.ring_id

    def _may_ring(self) -> bool:
        return self._active and not self._paused and self._current

    def _ring(self) -> ways.Ring:
        c = self.controller
        ring = c.ring if self._current else None
        return ways.Ring(
            title=self._title,
            person=c.person,
            name=c.name,
            tag=ways.phone_tag(c.subentry_id),
            time=dt_util.now().strftime("%H:%M"),
            snoozes_left=ring.snoozes_left if ring else 0,
            snooze_minutes=ring.snooze_minutes if ring else 0,
            detail=ring.detail if ring else None,
        )

    def _row(self, index: int) -> str:
        """The result row of a target: its ring device, or one phone of a device with several."""
        target = self.targets[index]
        if sum(1 for t in self.targets if t.key == target.key) == 1:
            return target.key
        return f"{target.key}/{target.service or target.entity or index}"

    def _record(self, key: str, label: str, way: str, error: str | None, row: str | None = None) -> None:
        """One result: per phone row when ``row`` differs from the ring device ``key``, else for
        the device. A device row and its phone rows replace each other; "rang" stays true once
        any of them rang."""
        row = row or key
        old = [k for k, r in self.results.items() if r["device"] == key and (k == row or (row == key) != (k == key))]
        rang = error is None or any(self.results[k]["rang"] for k in old)
        for k in old:
            self.results.pop(k)
        self.results[row] = {"device": key, "label": label, "way": way, "result": error or "ok", "rang": rang}

    @callback
    def _publish(self) -> None:
        """Copy the results to the controller (ring_targets sensor, store)."""
        c = self.controller
        if not self._current:
            return
        c.ring_results = {k: dict(v) for k, v in self.results.items()}
        if c.ring is not None and c.ring.targets_ok != self.targets_ok:
            c.ring.targets_ok = self.targets_ok
            c.ring_changed()
        else:
            c.notify_listeners()

    def _minutes_left(self) -> int:
        """Minutes left for a script started now (0: indefinite)."""
        ring = self.controller.ring
        if ring is None or ring.deadline is None:
            return 0
        left = (ring.deadline - dt_util.now()).total_seconds()
        return max(math.ceil(left / 60), 1)

    # ----- resolve -------------------------------------------------------------

    async def async_prepare(self, plans: list[DevicePlan]) -> None:
        """Resolve every enabled device to targets; failures are recorded and tried again later."""
        targets, runs = await self._resolve(plans)
        self.targets.extend(targets)
        self.script_runs.extend(runs)

    async def _resolve(self, plans: list[DevicePlan]) -> tuple[list[ways.Target], list[ScriptRun]]:
        c = self.controller
        found_targets: list[ways.Target] = []
        by_script: dict[str, list[tuple[DevicePlan, str, str]]] = {}
        for plan in plans:
            device = plan.device
            key = device.get(DEV_ID) or plan.ref
            label, way = plan.ref, device.get(DEV_WAY) or ""
            try:
                label = target_lookup.device_label(self.hass, device)
                way = way or target_lookup.default_way_for(self.hass, device)
                if way == ways.WAY_SCRIPT:
                    script = device.get(DEV_SCRIPT) or (plan.ref if plan.ref.startswith("script.") else "")
                    if not script or self.hass.states.get(script) is None:
                        raise target_lookup.TargetError(f"{script or 'no script'} does not exist")
                    by_script.setdefault(script, []).append((plan, key, label))
                    continue
                found = await target_lookup.async_resolve(
                    self.hass,
                    device,
                    person=c.person,
                    subentry_id=c.subentry_id,
                    sounds=plan.sounds,
                    volume=plan.volume,
                    repeat=plan.repeat,
                    hub_tts_engine=c.hub.tts_engine,
                    notify_own=plan.notify_own,
                    notify_default=plan.notify_default,
                    sound_seconds=c.hub.sound_seconds,
                )
            except Exception as err:  # every failure is recorded; the other devices go on
                if not isinstance(err, target_lookup.TargetError):
                    _LOGGER.exception("%s: could not prepare ring device %s", c.name, label)
                self._record(key, label, way, str(err) or type(err).__name__)
                self._pending.append(plan)
                continue
            for target in found:
                target.key = key
                found_targets.append(target)
        runs = []
        for script, items in by_script.items():
            # A script sets its own volume: only the device's (v0.1's variable), never an alarm's (P5.S3).
            rows = [(plan.ref, plan.sounds, c.device_volume(plan.ref), plan.repeat or None) for plan, _k, _l in items]
            for run in engine.group_runs(rows):
                members = [(k, label) for plan, k, label in items if plan.ref in run.devices]
                runs.append(ScriptRun(script, [k for k, _ in members], [label for _, label in members], run))
        return found_targets, runs

    # ----- start ---------------------------------------------------------------

    async def async_start(self, duration: int) -> None:
        """The first round: script calls once, every other target rings."""
        jobs = [self._script(run, duration) for run in self.script_runs]
        jobs += [self._round(index, ways.ROUND_START) for index in range(len(self.targets))]
        if jobs:
            await asyncio.gather(*jobs)
        if not self._may_ring():
            return
        self._publish()
        self._check_nothing_rang()
        self._schedule_retry()

    async def _script(self, run: ScriptRun, duration: int) -> None:
        if not self._may_ring():
            return
        variables = self.controller.script_variables(run.run, duration)
        error = await self._call_all(
            [("script", "turn_on", {"entity_id": run.script, "variables": variables})], self._may_ring
        )
        for key, label in zip(run.keys, run.labels, strict=True):
            self._record(key, label, ways.WAY_SCRIPT, error)

    @callback
    def _check_nothing_rang(self) -> None:
        c = self.controller
        notification_id = f"wakeup_nothing_rang_{c.subentry_id}"
        if self.targets_ok:
            persistent_notification.async_dismiss(self.hass, notification_id)
            return
        lines = [f"- {r['label']} ({r['way']}): {r['result']}" for r in self.results.values()]
        message = f"Nothing could ring for {c.name}'s {self._title} alarm:\n" + "\n".join(lines)
        _LOGGER.error(message)
        persistent_notification.async_create(self.hass, message, title="Wake-up", notification_id=notification_id)

    @callback
    def _schedule_retry(self) -> None:
        if self._pending and self._may_ring():
            self._later(RETRY_TIMER, RETRY_SECONDS, self._retry)

    @callback
    def _retry(self, _index: int) -> None:
        self.controller.hub.entry.async_create_task(self.hass, self._async_retry(), "wakeup ring retry")

    async def _async_retry(self) -> None:
        """Resolve the devices that failed before; new targets ring at once."""
        if not self._may_ring():
            return
        plans, self._pending = self._pending, []
        targets, runs = await self._resolve(plans)
        if not self._may_ring():
            self._pending = list(plans)  # all of them again, once (failed ones were re-added)
            return
        first = len(self.targets)
        self.targets.extend(targets)
        self.script_runs.extend(runs)
        minutes = self._minutes_left()
        jobs = [self._script(run, minutes) for run in runs]
        jobs += [self._round(index, ways.ROUND_START) for index in range(first, len(self.targets))]
        if jobs:
            await asyncio.gather(*jobs)
        self._publish()
        if self._may_ring():
            self._check_nothing_rang()
            self._schedule_retry()

    # ----- rounds --------------------------------------------------------------

    async def _call_all(self, calls: list[ways.Call], guard: Callable[[], bool] | None = None) -> str | None:
        """Run calls in order within CALL_TIMEOUT; the error text, or None when all worked.

        With a guard, each call is sent only while the guard holds (a ring call never goes out
        after the ring was paused or ended).
        """
        try:
            async with asyncio.timeout(CALL_TIMEOUT):
                for domain, service, data in calls:
                    if guard is not None and not guard():
                        return None
                    await self.hass.services.async_call(domain, service, data, blocking=True)
        except TimeoutError:
            return f"no answer within {CALL_TIMEOUT} s"
        except Exception as err:  # every failure is reported per device
            return str(err) or type(err).__name__
        return None

    def _save_volume(self, target: ways.Target) -> None:
        if target.way not in (ways.WAY_MEDIA, ways.WAY_TTS, ways.WAY_ALEXA) or target.volume is None:
            return
        if not target.options.get("volume_ok", target.way != ways.WAY_ALEXA):
            return
        if not target.entity or target.entity in self.saved_volumes:
            return
        state = self.hass.states.get(target.entity)
        level = state.attributes.get("volume_level") if state else None
        if isinstance(level, (int, float)):
            self.saved_volumes[target.entity] = float(level)
            self.controller.ring_changed()  # stored with the ring

    async def _round(self, index: int, kind: str) -> None:
        if not self._may_ring():
            return
        self._inflight += 1
        self._idle.clear()
        try:
            target = self.targets[index]
            self._save_volume(target)
            error = await self._call_all(ways.ring_calls(target, self._ring(), kind), self._may_ring)
            if not self._may_ring():
                return
            if error:
                _LOGGER.warning("%s: %s could not ring: %s", self.controller.name, target.label, error)
            self._record(target.key, target.label, target.way, error, self._row(index))
            self._last_sent[index] = dt_util.utcnow()
            self._seen_playing[index] = False
            if kind != ways.ROUND_START:
                self._publish()
            self._schedule(index)
        finally:
            self._inflight -= 1
            if self._inflight == 0:
                self._idle.set()

    @callback
    def _schedule(self, index: int) -> None:
        if not self._may_ring():
            return
        target = self.targets[index]
        if target.repeat > 0:
            self._later(index, target.repeat, self._repeat)
        elif target.way in ways.CHECK_SECONDS:
            self._later(index, ways.CHECK_SECONDS[target.way], self._check)

    @callback
    def _later(self, index: int, seconds: float, action: Callable[[int], None]) -> None:
        if old := self._timers.pop(index, None):
            old()

        @callback
        def _fire(_now: Any) -> None:
            self._timers.pop(index, None)
            if self._may_ring():
                action(index)

        self._timers[index] = async_call_later(self.hass, seconds, HassJob(_fire, cancel_on_shutdown=True))

    @callback
    def _repeat(self, index: int) -> None:
        self.controller.hub.entry.async_create_task(
            self.hass, self._round(index, ways.ROUND_REPEAT), "wakeup ring round"
        )

    @callback
    def _check(self, index: int) -> None:
        """Media: ring again once it stopped playing; siren: once it turned off."""
        target = self.targets[index]
        state = self.hass.states.get(target.entity or "")
        value = state.state if state else None
        again = False
        if target.way == ways.WAY_SIREN:
            again = value == "off"
        elif value == "playing":
            self._seen_playing[index] = True
        else:
            waited = (dt_util.utcnow() - self._last_sent.get(index, dt_util.utcnow())).total_seconds()
            again = self._seen_playing.get(index, False) or waited >= ways.MEDIA_NEVER_PLAYED_SECONDS
        if again:
            self._repeat(index)
        else:
            self._schedule(index)

    @callback
    def _cancel_timers(self) -> None:
        for unsub in self._timers.values():
            unsub()
        self._timers.clear()

    async def _wait_idle(self) -> None:
        """Wait for rounds in flight (each is guarded, so at most one call each)."""
        try:
            async with asyncio.timeout(CALL_TIMEOUT + 1):
                await self._idle.wait()
        except TimeoutError:
            pass

    # ----- snooze, end -----------------------------------------------------------

    @callback
    def pause(self) -> None:
        """Snooze pressed: no ring call goes out from now on (synchronous)."""
        self._paused = True
        self._cancel_timers()

    async def async_snooze(self, until: str, left: int) -> None:
        """After pause(): cut every target, phones get the snooze note."""
        await self._wait_idle()
        if not (self._active and self._paused):
            return
        ring = self._ring()
        await asyncio.gather(*(self._call_all(ways.snooze_calls(t, ring, until, left)) for t in self.targets))

    async def async_resume(self) -> None:
        """The snooze ended: a new round (Android opens the view again); failed devices are retried."""
        if not self._active:
            return
        self._paused = False
        await asyncio.gather(*(self._round(i, ways.ROUND_SNOOZE_END) for i in range(len(self.targets))))
        if self._pending:
            await self._async_retry()

    @callback
    def mark_ended(self) -> None:
        """The ring ended: nothing rings from now on (synchronous)."""
        self._active = False
        self._cancel_timers()

    async def async_end(self, reason: str, minutes: int) -> None:
        """Cut every target, send the final notes, set media volumes back."""
        if self._ended:
            return
        self._ended = True
        self.mark_ended()
        await self._wait_idle()
        ring = self._ring()
        await asyncio.gather(*(self._call_all(ways.end_calls(t, ring, reason, minutes)) for t in self.targets))
        await asyncio.gather(
            *(
                self._call_all([("media_player", "volume_set", {"entity_id": entity, "volume_level": level})])
                for entity, level in self.saved_volumes.items()
            )
        )

    @callback
    def async_cancel(self) -> None:
        """Unload: stop the timers, no calls (the stored ring starts again after the reload)."""
        self.mark_ended()
