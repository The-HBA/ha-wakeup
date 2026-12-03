/**
 * Pure view logic for asleep and places (v0.5, P5.S6; Node tests in test/asleep.test.mjs): which
 * extra conditions an alarm has, the words of an entry's "Only when" asleep row, and grouping
 * actions by their places (the Actions tab's sections, the editor's groups).
 */
import type { AlarmConditionsForm } from "./types";

export type ExtraKind = "default" | "none" | "set" | "own";

/** null is the person's default conditions; `{none: true}` none at all; `{set}` a library set; else its own. */
export function extraKind(form: AlarmConditionsForm): ExtraKind {
  if (form === null) return "default";
  if ("none" in form) return "none";
  if ("set" in form) return "set";
  return "own";
}

/** A library set as the logic needs it. */
export interface SetLike {
  config: { id: string; name: string; conditions: unknown[] };
}

/** True when the alarm's extra conditions hold any item (the defaults' sets, a set, its own). */
export function hasExtras(form: AlarmConditionsForm, defaults: string[], sets: SetLike[]): boolean {
  const items = (id: string): number => sets.find((s) => s.config.id === id)?.config.conditions.length ?? 0;
  switch (extraKind(form)) {
    case "default":
      return defaults.some((id) => items(id) > 0);
    case "none":
      return false;
    case "set":
      return items((form as { set: string }).set) > 0;
    default:
      return ((form as { conditions: unknown[] }).conditions ?? []).length > 0;
  }
}

/**
 * The first row of an entry's "Only when" (#68: an entry's `when: asleep` is the alarm's whole
 * check: asleep where the alarm asks for it, and its extra conditions; after the alarm (`after`)
 * the alarm must also have rung, actions.py "not rung"). `always`: the box changes nothing.
 */
export function entryGate(
  person: string,
  ringAsleep: boolean,
  extras: boolean,
  after = false,
): { label: string; detail: string | null; always: boolean } {
  const rang = after ? " and the alarm rang" : "";
  if (ringAsleep) {
    return { label: `${person} is asleep${rang}`, detail: extras ? "and this alarm's conditions hold, as for its ring" : null, always: false };
  }
  if (extras) return { label: `This alarm's conditions hold${rang}`, detail: "as for its ring (it does not ask for asleep)", always: false };
  if (after) return { label: "The alarm rang", detail: "This alarm rings awake or asleep; unticked, it runs even when the alarm does not ring.", always: false };
  return { label: "Only when the alarm would ring", detail: "This alarm rings awake or asleep, so this is always true.", always: true };
}

export interface PlaceLike {
  id: string;
  name: string;
}

export interface PlaceGroup<T> {
  /** The place's id, or null for "Every place". */
  place: string | null;
  title: string;
  items: T[];
}

/** The places in the order shown: the person's place first, then the home's order. */
function ordered(places: PlaceLike[], here: string | null): PlaceLike[] {
  return [...places].sort((a, b) => Number(b.id === here) - Number(a.id === here));
}

/**
 * The Actions tab's sections: one per place (the person's first) with the actions that run there,
 * then "Every place" (places null, or only places the home no longer has). An action in two
 * places is in both sections.
 */
export function sectionsByPlace<T>(items: T[], placesOf: (item: T) => string[] | null | undefined, places: PlaceLike[], here: string | null): PlaceGroup<T>[] {
  const known = new Set(places.map((p) => p.id));
  const mine = (item: T): string[] => (placesOf(item) ?? []).filter((id) => known.has(id));
  return [
    ...ordered(places, here).map((p) => ({ place: p.id, title: p.name, items: items.filter((i) => mine(i).includes(p.id)) })),
    { place: null, title: "Every place", items: items.filter((i) => !mine(i).length) },
  ];
}

/**
 * The editor's groups: entries with the same places together ("In City A", "In City A and City B",
 * "Every place"); groups holding the person's place first, "Every place" last; empty groups left out.
 */
export function groupsByPlaces<T>(items: T[], placesOf: (item: T) => string[] | null | undefined, places: PlaceLike[], here: string | null): PlaceGroup<T>[] {
  const order = places.map((p) => p.id);
  const known = (item: T): string[] => (placesOf(item) ?? []).filter((id) => order.includes(id)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const groups = new Map<string, PlaceGroup<T>>();
  for (const item of items) {
    const ids = known(item);
    const key = ids.join(",");
    let group = groups.get(key);
    if (!group) {
      const names = ids.map((id) => places.find((p) => p.id === id)?.name ?? id);
      const title = !ids.length ? "Every place" : `In ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`}`;
      group = { place: ids[0] ?? null, title, items: [] };
      groups.set(key, group);
    }
    group.items.push(item);
  }
  const rank = (key: string): number => {
    if (!key) return order.length + 1;
    const ids = key.split(",");
    return here && ids.includes(here) ? -1 : order.indexOf(ids[0]);
  };
  return [...groups.entries()].sort(([a], [b]) => rank(a) - rank(b)).map(([, g]) => g);
}

/** True when an action with these places runs where the person is (no place: every action runs). */
export function runsHere(places: string[] | null | undefined, here: string | null): boolean {
  return !places || !places.length || !here || places.includes(here);
}
