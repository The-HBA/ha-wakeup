// The phone notification options as the view shows them (ways.py: notify_text, phone_repeat,
// phone_actions; engine.resolve_sounds). Run: npm test (Node 24 strips the types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { autoRepeat, fill, notifySummary, previewButtons, repeatSounds, withDefaults } from "../src/notify.ts";

const fields = { alarm: "Work", time: "06:00", person: "Alex", minutes: "30" };

test("fill keeps an unknown field as typed, as the back end does", () => {
  assert.equal(fill("Wake up, {person}, it is {time}. {oops}", fields), "Wake up, Alex, it is 06:00. {oops}");
  assert.equal(fill("{alarm}: no response after {minutes} min", fields), "Work: no response after 30 min");
});

test("defaults fill every missing option", () => {
  const n = withDefaults({ critical: false, title: null, buttons: ["stop"] });
  assert.equal(n.critical, false);
  assert.equal(n.title, "{alarm}");
  assert.equal(n.message, "Wake up, it is {time}");
  assert.deepEqual(n.buttons, ["stop"]);
  assert.equal(n.final_note, true);
  assert.equal(n.timeout_text, "No response after {minutes} min");
  assert.deepEqual(withDefaults(null).buttons, ["snooze", "stop"]);
});

test("the repeat follows the longest sound it may play, at least 30 s (Q18)", () => {
  assert.equal(autoRepeat([]), 30);
  assert.equal(autoRepeat([null, 12]), 30);
  assert.equal(autoRepeat([28, 43.2, null]), 44);
  assert.equal(autoRepeat([270]), 270);
});

test("the sounds a device may play follow engine.resolve_sounds", () => {
  assert.deepEqual(repeatSounds("Birds.wav", ["x.wav"], ["y.wav"], ["z.wav"]), ["Birds.wav"]);
  assert.deepEqual(repeatSounds("random", ["x.wav"], ["y.wav"], ["z.wav"]), ["x.wav"]);
  assert.deepEqual(repeatSounds("random", [], ["y.wav", "w.wav"], ["z.wav"]), ["y.wav", "w.wav"]);
  assert.deepEqual(repeatSounds("random", [], [], ["z.wav"]), ["z.wav"]);
});

test("buttons: Snooze only while snoozes are left", () => {
  assert.deepEqual(previewButtons(["snooze", "stop"], 5, true), ["Snooze 5 min", "Stop"]);
  assert.deepEqual(previewButtons(["snooze", "stop"], 5, false), ["Stop"]);
  assert.deepEqual(previewButtons([], 5, true), []);
});

test("the summary line names the level, the buttons and the repeat", () => {
  assert.equal(notifySummary(withDefaults(null), "every 43 s"), "Critical alert · Snooze and Stop · every 43 s");
  assert.equal(notifySummary(withDefaults({ critical: false, buttons: [], final_note: false }), "every 30 s"),
    "Not critical · No buttons · every 30 s · No final note");
});
