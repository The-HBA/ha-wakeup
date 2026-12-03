// "Skip next" as the view shows it (P6.S6, DESIGN.md "v0.6 cards" 1): which alarm it skips, a once
// alarm or countdown switching off, and the skipped rings listed soonest first. Run: node --test test/.
import assert from "node:assert/strict";
import { test } from "node:test";
import { skipAhead, skipEffect, skippedRings, skipTarget } from "../src/skip.ts";

const NOW = Date.parse("2026-12-02T02:00:00+03:00");
const alarm = (id, kind = "clock", fields = {}) => ({ config: { id, when: { kind } }, repeat: "every_day", ends: null, skipped: null, ...fields });

test("Skip next acts on the next alarm, not on a running countdown, and not without a next alarm", () => {
  const morning = alarm("a1");
  const nap = alarm("c1", "countdown", { repeat: "once", ends: "2026-12-02T02:20:00+03:00" });
  assert.equal(skipTarget({ alarm_id: "a1" }, [morning, nap], NOW), morning);
  assert.equal(skipTarget({ alarm_id: "c1" }, [morning, nap], NOW), null); // its chips instead
  assert.equal(skipTarget(null, [morning], NOW), null);
  assert.equal(skipTarget({ alarm_id: "gone" }, [morning], NOW), null);
  // A countdown whose end has passed (it rings now) is no longer counting: Skip next acts on it.
  const ended = alarm("c2", "countdown", { repeat: "once", ends: "2026-12-02T01:59:00+03:00" });
  assert.equal(skipTarget({ alarm_id: "c2" }, [ended], NOW), ended);
});

test("a once alarm and a countdown switch off; a repeating alarm skips one ring", () => {
  assert.equal(skipEffect(alarm("a1")), "skip");
  assert.equal(skipEffect(alarm("a1", "trigger")), "skip");
  assert.equal(skipEffect(alarm("a3", "clock", { repeat: "once" })), "off");
  assert.equal(skipEffect(alarm("c1", "countdown", { repeat: "once" })), "off");
});

test("the skipped rings, soonest first; none without a skip, with a bad time or once passed", () => {
  const fajr = alarm("a2", "trigger", { skipped: "2026-12-03T04:31:00+03:00" });
  const morning = alarm("a1", "clock", { skipped: "2026-12-02T06:30:00+03:00" });
  const bad = alarm("a4", "clock", { skipped: "soon" });
  assert.deepEqual(
    skippedRings([fajr, alarm("a3"), bad, morning], NOW).map((s) => [s.alarm.config.id, s.at]),
    [["a1", "2026-12-02T06:30:00+03:00"], ["a2", "2026-12-03T04:31:00+03:00"]],
  );
  assert.deepEqual(skippedRings([alarm("a3")], NOW), []);
  // After 06:30 the morning's skip is no longer shown (review 62a, 1).
  const later = Date.parse("2026-12-02T06:30:01+03:00");
  assert.deepEqual(skippedRings([fajr, morning], later).map((s) => s.alarm.config.id), ["a2"]);
  assert.equal(skipAhead("2026-12-02T06:30:00+03:00", NOW), true);
  assert.equal(skipAhead("2026-12-02T06:30:00+03:00", later), false);
  assert.equal(skipAhead(null, NOW), false);
});
