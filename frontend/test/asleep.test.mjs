// Asleep and places as the view shows them (P5.S6): an alarm's extra conditions, the words of an
// entry's asleep row (#68: the alarm's whole check), and actions grouped by their places
// (model.action_here). Run: node --test test/ (Node 24 strips the types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { entryGate, extraKind, groupsByPlaces, hasExtras, runsHere, sectionsByPlace } from "../src/asleep.ts";

const sets = [
  { config: { id: "home", name: "At home", conditions: [{ condition: "zone" }] } },
  { config: { id: "empty", name: "Nothing", conditions: [] } },
];
const places = [
  { id: "pa", name: "City A" },
  { id: "pb", name: "City B" },
];

test("an alarm's extra conditions: null is the default, {none} none, {set} a set, else its own", () => {
  assert.equal(extraKind(null), "default");
  assert.equal(extraKind({ none: true }), "none");
  assert.equal(extraKind({ set: "home" }), "set");
  assert.equal(extraKind({ condition: "and", conditions: [] }), "own");
});

test("extras count only when a set holds an item", () => {
  assert.equal(hasExtras(null, ["home"], sets), true);
  assert.equal(hasExtras(null, ["empty"], sets), false);
  assert.equal(hasExtras(null, [], sets), false);
  assert.equal(hasExtras({ none: true }, ["home"], sets), false);
  assert.equal(hasExtras({ set: "home" }, [], sets), true);
  assert.equal(hasExtras({ set: "gone" }, [], sets), false);
  assert.equal(hasExtras({ condition: "or", conditions: [{ condition: "time" }] }, [], sets), true);
});

test("the entry's asleep row says what the alarm's whole check is", () => {
  assert.deepEqual(entryGate("Alex", true, false), { label: "Alex is asleep", detail: null, always: false });
  assert.equal(entryGate("Alex", true, true).detail, "and this alarm's conditions hold, as for its ring");
  assert.equal(entryGate("Alex", false, true).label, "This alarm's conditions hold");
  assert.equal(entryGate("Alex", false, false).always, true);
});

test("after the alarm, the box also asks that the alarm rang (actions.py: not rung)", () => {
  assert.equal(entryGate("Alex", true, false, true).label, "Alex is asleep and the alarm rang");
  assert.equal(entryGate("Alex", false, true, true).label, "This alarm's conditions hold and the alarm rang");
  const rang = entryGate("Alex", false, false, true);
  assert.equal(rang.label, "The alarm rang");
  assert.equal(rang.always, false);
});

const acts = [
  { name: "Lights on", places: ["pa"] },
  { name: "Turn AC off", places: null },
  { name: "Open shades", places: ["pb", "pa"] },
  { name: "Old place", places: ["gone"] },
];

test("the Actions tab: a section per place, the person's first, an action in two places in both, then Every place", () => {
  const sections = sectionsByPlace(acts, (a) => a.places, places, "pb");
  assert.deepEqual(
    sections.map((s) => [s.place, s.title, s.items.map((a) => a.name)]),
    [
      ["pb", "City B", ["Open shades"]],
      ["pa", "City A", ["Lights on", "Open shades"]],
      [null, "Every place", ["Turn AC off", "Old place"]],
    ],
  );
});

test("the editor: entries with the same places together, the person's place first, Every place last", () => {
  const groups = groupsByPlaces(acts, (a) => a.places, places, "pb");
  assert.deepEqual(
    groups.map((g) => [g.title, g.items.map((a) => a.name)]),
    [
      ["In City A and City B", ["Open shades"]],
      ["In City A", ["Lights on"]],
      ["Every place", ["Turn AC off", "Old place"]],
    ],
  );
  assert.deepEqual(
    groupsByPlaces([acts[1]], (a) => a.places, places, null).map((g) => g.title),
    ["Every place"],
  );
});

test("an action runs where the person is, everywhere without a place, as model.action_here", () => {
  assert.equal(runsHere(["pa"], "pa"), true);
  assert.equal(runsHere(["pa"], "pb"), false);
  assert.equal(runsHere(null, "pb"), true);
  assert.equal(runsHere(["pa"], null), true);
});
