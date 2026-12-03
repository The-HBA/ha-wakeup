// Countdowns as the view shows them (P6.S4, DESIGN.md "v0.6 screens" 1): the live count, a row's
// when line, the next-alarm chips only while the next alarm is a running countdown, and the
// per-second tick. Run: node --test test/ (Node 24 strips the types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { anyCounting, countdownLine, leftText, lengthText, minutesLeft, nextCountdown, runningEnds, shownEnds } from "../src/countdown.ts";

const NOW = Date.parse("2026-12-02T14:14:18+03:00");
const ENDS = "2026-12-02T14:32:00+03:00";
const countdown = (id, ends) => ({ config: { id, when: { kind: "countdown", minutes: 20 } }, ends });
const clock = (id) => ({ config: { id, when: { kind: "clock", time: "06:00" } }, ends: null });

test("the live count: minutes and seconds, hours when longer, never below zero", () => {
  assert.equal(leftText(ENDS, NOW), "17:42 left");
  assert.equal(leftText(ENDS, NOW + 999), "17:42 left"); // rounds the part second up
  assert.equal(leftText("2026-12-02T15:19:27+03:00", NOW), "1:05:09 left");
  assert.equal(leftText(ENDS, Date.parse(ENDS) + 5000), "0:00 left");
  assert.equal(leftText("not a time", NOW), "");
});

test("a countdown's length in words", () => {
  assert.equal(lengthText(45), "45 min");
  assert.equal(lengthText(90), "1 h 30 min");
  assert.equal(lengthText(120), "2 h");
  assert.equal(lengthText(1), "1 min");
});

test("a row's when line: running says when it rings, off says how to start it", () => {
  assert.equal(countdownLine(20, ENDS, NOW), "Countdown 20 min · rings in 18 min");
  assert.equal(countdownLine(45, null, NOW), "Countdown 45 min · switch on to start");
  assert.equal(countdownLine(120, "2026-12-02T16:00:00+03:00", NOW), "Countdown 2 h · rings in 1 h 46 min");
  assert.equal(minutesLeft(ENDS, Date.parse(ENDS) - 10_000), 1);
  assert.equal(countdownLine(20, ENDS, Date.parse(ENDS) + 1000), "Countdown 20 min · ringing now");
});

test("a row keeps the end while the alarm is on, even after it passed (it rings); off shows none", () => {
  const c = (enabled, ends) => ({ config: { when: { kind: "countdown" } }, enabled, ends });
  assert.equal(shownEnds(c(true, ENDS)), ENDS);
  assert.equal(shownEnds(c(false, ENDS)), null);
  assert.equal(shownEnds(c(true, null)), null);
  assert.equal(shownEnds({ config: { when: { kind: "clock" } }, enabled: true, ends: ENDS }), null);
});

test("running: a countdown with an end still ahead; a past end or another kind is not", () => {
  assert.equal(runningEnds(countdown("c1", ENDS), NOW), ENDS);
  assert.equal(runningEnds(countdown("c1", ENDS), Date.parse(ENDS)), null);
  assert.equal(runningEnds(countdown("c1", null), NOW), null);
  assert.equal(runningEnds({ ...clock("a1"), ends: ENDS }, NOW), null);
});

test("the chips show only while the next alarm is a running countdown", () => {
  const alarms = [clock("a1"), countdown("c1", ENDS), countdown("c2", null)];
  assert.deepEqual(nextCountdown({ alarm_id: "c1" }, alarms, NOW), { alarm: alarms[1], ends: ENDS });
  assert.equal(nextCountdown({ alarm_id: "a1" }, alarms, NOW), null);
  assert.equal(nextCountdown({ alarm_id: "c2" }, alarms, NOW), null);
  assert.equal(nextCountdown(null, alarms, NOW), null);
  assert.equal(nextCountdown({ alarm_id: "gone" }, alarms, NOW), null);
});

test("the view ticks each second only while a countdown runs", () => {
  assert.equal(anyCounting([clock("a1"), countdown("c1", ENDS)], NOW), true);
  assert.equal(anyCounting([clock("a1"), countdown("c2", null)], NOW), false);
  assert.equal(anyCounting([countdown("c1", ENDS)], Date.parse(ENDS) + 1), false);
});
