// The place rule as the view shows it (resolve_trigger in model.py): a counterpart has the same
// label (trimmed, ignoring case) and the same kind. Run: node --test test/ (Node 24 strips the types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { heldBy, missingTwin } from "../src/held.ts";

const trig = (id, label, kind, place) => ({ config: { id, label, kind, place }, name: label, value: null, next: null });
const alarm = (name, trigger, held) => ({ config: { name, when: { kind: "trigger", trigger } }, held });
const fajrA = trig("fa", "Fajr", "entity_time", "pa");
const doorB = trig("db", "fajr ", "event", "pb");
const alex = { name: "Alex", place: "pb", alarms: [alarm("Fajr", "fa", "No Fajr trigger in City B"), alarm("Nap", "fa", null)] };
const sam = { name: "Sam", place: "pa", alarms: [alarm("Fajr", "fa", null)] };

test("a held alarm is named for its label even when the place has that label of another kind", () => {
  assert.deepEqual(heldBy([alex, sam], [fajrA, doorB], "pb", "Fajr"), [{ alarm: "Fajr", person: "Alex" }]);
});

test("an alarm whose counterpart (same label and kind) is in the place is not named", () => {
  const fajrB = trig("fb", " FAJR", "entity_time", "pb");
  assert.deepEqual(heldBy([alex], [fajrA, fajrB], "pb", "Fajr"), []);
});

test("only people in that place count", () => {
  assert.deepEqual(heldBy([alex, sam], [fajrA], "pa", "Fajr"), []);
});

test("+ Add takes the kind the place lacks", () => {
  assert.equal(missingTwin([doorB, fajrA], "pb", "Fajr")?.config.id, "fa");
  assert.equal(missingTwin([fajrA, doorB], "pa", "fajr")?.config.id, "db");
  assert.equal(missingTwin([fajrA], "pa", "Sunrise"), undefined);
});
