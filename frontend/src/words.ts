/** Lookups and words shared by the screens: triggers, actions and alarms in plain words. */
import type { WakeupApp } from "./app";
import type { ActionConfig, ActionKind, AlarmView, Person, PlaceView, TriggerConfig, TriggerView } from "./types";
import type { IconName } from "./icons";
import { entityName } from "./entity-picker";
import { minutesText, offsetText, plural } from "./format";

export function triggers(app: WakeupApp): TriggerView[] {
  return app.snapshot?.hub.triggers ?? [];
}

export function triggerById(app: WakeupApp, id: string | null | undefined): TriggerView | undefined {
  return id ? triggers(app).find((t) => t.config.id === id) : undefined;
}

/** A place's name by its id (null: none, or a deleted place). */
export function placeName(app: WakeupApp, id: string | null | undefined): string | null {
  return id ? (app.snapshot?.hub.places.find((p) => p.id === id)?.name ?? null) : null;
}

/** The place with this name, ignoring case. */
export function placeByName(app: WakeupApp, name: string): PlaceView | undefined {
  const key = name.trim().toLowerCase();
  return app.snapshot?.hub.places.find((p) => p.name.toLowerCase() === key);
}

export function triggerIcon(config: TriggerConfig): IconName {
  if (config.kind === "event") return "bolt";
  return config.entity.startsWith("sun.") ? "sun" : "clock";
}

/** "Time from sensor.city_a_fajr_prayer" or "When Outdoor light goes above 2000 lx". */
export function triggerReads(app: WakeupApp, config: TriggerConfig): string {
  if (config.kind === "entity_time") {
    return `Time from ${config.entity}${config.attribute ? `, ${config.attribute}` : ""}`;
  }
  const t = config.trigger;
  const entity = Array.isArray(t.entity_id) ? t.entity_id[0] : t.entity_id;
  const name = entityName(app.hass, entity ?? "");
  const unit = app.hass?.states?.[entity ?? ""]?.attributes.unit_of_measurement;
  const u = typeof unit === "string" && unit ? ` ${unit}` : "";
  let what: string;
  if (t.platform === "numeric_state") {
    what = t.above !== undefined ? `goes above ${t.above}${u}` : `goes below ${t.below}${u}`;
  } else {
    const to = Array.isArray(t.to) ? t.to.join(" or ") : t.to;
    what = to ? `changes to ${to}` : "changes";
  }
  const minutes = (t.for?.hours ?? 0) * 60 + (t.for?.minutes ?? 0);
  return `When ${name} ${what}${minutes ? ` for ${minutesText(minutes)}` : ""}`;
}

/** The action kind for an entity's domain (DESIGN.md v0.3 screen 11). */
export function kindForEntity(entity: string): ActionKind {
  const domain = entity.split(".")[0];
  if (domain === "light") return "light";
  if (domain === "cover") return "cover";
  if (domain === "climate") return "climate";
  if (domain === "button" || domain === "input_button") return "press";
  if (domain === "script") return "script";
  if (domain === "scene") return "scene";
  return "on";
}

export function actionIcon(config: Pick<ActionConfig, "kind" | "entities">): IconName {
  switch (config.kind) {
    case "light":
      return "sun";
    case "cover":
      return "blinds";
    case "climate":
      return "snow";
    case "press":
      return "button";
    case "script":
      return "script";
    case "scene":
      return "sun";
    default:
      return "power";
  }
}

/** "15 min before", "at the alarm", "30 min after". */
export function actionTime(offset: number): string {
  if (!offset) return "at the alarm";
  return `${minutesText(offset)} ${offset < 0 ? "before" : "after"}`;
}

/** The when line of an alarm row: "Set time" or "15 min after Midnight - City A". */
export function whenLine(app: WakeupApp, alarm: AlarmView): string {
  const when = alarm.config.when;
  if (when.kind === "clock") return "Set time";
  if (alarm.held) return offsetText(alarm.offset ?? when.offset, triggerById(app, when.trigger)?.config.label ?? "its trigger");
  const name = alarm.effective.trigger_name ?? triggerById(app, when.trigger)?.name ?? "a deleted trigger";
  const place = alarm.effective.trigger && alarm.effective.trigger !== when.trigger ? " (your place)" : "";
  return offsetText(alarm.offset ?? when.offset, `${name}${place}`);
}

/**
 * The place rule as the integration applies it (model.resolve_trigger): a trigger with a place
 * follows the person's place to the trigger with the same label and kind there; none there: held.
 */
export function resolveTrigger(
  app: WakeupApp,
  person: Person,
  id: string | null | undefined,
  place: string | null = person.place,
): { trigger: TriggerView | undefined; held: string | null } {
  const chosen = triggerById(app, id);
  const c = chosen?.config;
  if (!c || !c.place || !place || c.place === place) return { trigger: chosen, held: null };
  const key = c.label.trim().toLowerCase();
  const twin = triggers(app).find((t) => t.config.place === place && t.config.kind === c.kind && t.config.label.trim().toLowerCase() === key);
  if (twin) return { trigger: twin, held: null };
  return { trigger: undefined, held: `Off in ${placeName(app, place) ?? "this place"}: no ${c.label} trigger there` };
}

/** The person's alarms held off while their place is `place` (the Settings hint, DESIGN.md v0.4 10). */
export function heldIn(app: WakeupApp, person: Person, place: string | null): AlarmView[] {
  return person.alarms.filter((a) => a.config.when.kind === "trigger" && !!resolveTrigger(app, person, a.config.when.trigger, place).held);
}

/** The alarm is on an event trigger (no known next time). */
export function isEvent(app: WakeupApp, alarm: AlarmView): boolean {
  const when = alarm.config.when;
  return when.kind === "trigger" && triggerById(app, when.trigger)?.config.kind === "event";
}

/** "Alex's phone, Bedside screen · Bedside lamp" or "... · 3 actions". */
export function ringsLine(person: Person, alarm: AlarmView): string {
  const chosen = alarm.config.actions
    .map((a) => person.actions.find((x) => x.config.id === a.action)?.config.name)
    .filter((n): n is string => !!n);
  const devices = alarm.effective.devices_text.replace(/^Rings on /, "");
  if (!chosen.length) return devices;
  return `${devices} · ${chosen.length === 1 ? chosen[0] : plural(chosen.length, "action")}`;
}

/**
 * A held alarm's line (RULES.md 16): "Off in City B: no Midnight trigger there". The alarm keeps its
 * switch and rings again when the person's place changes back or the trigger is added there.
 */
export function heldText(app: WakeupApp, person: Person, alarm: AlarmView): string | null {
  if (!alarm.held) return null;
  const when = alarm.config.when;
  const label = when.kind === "trigger" ? triggerById(app, when.trigger)?.config.label : undefined;
  const place = placeName(app, person.place);
  return label && place ? `Off in ${place}: no ${label} trigger there` : `Off: ${alarm.held}`;
}
