/**
 * The place rule as the view shows it (RULES.md 16; resolve_trigger in model.py): a trigger's
 * counterpart in a place has the same label (trimmed, ignoring case) and the same kind.
 * Pure (type imports only), so test/held.test.mjs runs it in Node without a build.
 */
import type { Person, TriggerView } from "./types";

export function labelKey(label: string | null | undefined): string {
  return (label ?? "").trim().toLowerCase();
}

/** Whether `place` has a trigger with this label and kind. */
function hasCounterpart(list: TriggerView[], place: string, label: string, kind: string): boolean {
  const key = labelKey(label);
  return list.some((t) => t.config.place === place && t.config.kind === kind && labelKey(t.config.label) === key);
}

/** The held alarms of the people in `place` whose trigger is `label` with no counterpart there. */
export function heldBy(people: Person[], list: TriggerView[], place: string, label: string): { alarm: string; person: string }[] {
  const key = labelKey(label);
  return people.flatMap((p) =>
    p.place !== place
      ? []
      : p.alarms
          .filter((a) => {
            const when = a.config.when;
            if (!a.held || when.kind !== "trigger") return false;
            const chosen = list.find((t) => t.config.id === when.trigger)?.config;
            return !!chosen && labelKey(chosen.label) === key && !hasCounterpart(list, place, chosen.label, chosen.kind);
          })
          .map((a) => ({ alarm: a.config.name || "Alarm", person: p.name })),
  );
}

/** A placed trigger elsewhere named `label` whose kind `place` lacks: "+ Add" copies its kind. */
export function missingTwin(list: TriggerView[], place: string, label: string): TriggerView | undefined {
  const key = labelKey(label);
  return list.find(
    (t) => t.config.place && t.config.place !== place && labelKey(t.config.label) === key && !hasCounterpart(list, place, t.config.label, t.config.kind),
  );
}
