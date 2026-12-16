/** Lookups and words shared by the screens: triggers, actions and alarms in plain words. */
import type { Draft, WakeupApp } from "./app";
import type { ActionConfig, ActionKind, AlarmView, NotifyEvery, EventTriggerConfig, Person, PlaceView, TimerTriggerConfig, TriggerConfig, TriggerView, Weekday } from "./types";
import type { IconName } from "./icons";
import { entityName } from "./entity-picker";
import { clock, daysOf, minutesText, offsetText, plural, two, weekdayOf } from "./format";
import { countdownLine, runningEnds, shownEnds } from "./countdown";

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
  if (config.kind === "event") return isTimerConfig(config.trigger) ? "timer" : "bolt";
  return config.entity.startsWith("sun.") ? "sun" : "clock";
}

/** A timer finishing (v0.6): a timer helper or a timer list. */
export function isTimerConfig(t: EventTriggerConfig | TimerTriggerConfig): t is TimerTriggerConfig {
  return t.platform === "timer.finished" || t.platform === "timer_list.timer_finished";
}

/** "Time from sensor.city_a_fajr_prayer", "When Outdoor light goes above 2000 lx" or "When Kitchen timer finishes". */
export function triggerReads(app: WakeupApp, config: TriggerConfig): string {
  if (config.kind === "entity_time") {
    return `Time from ${config.entity}${config.attribute ? `, ${config.attribute}` : ""}`;
  }
  const t = config.trigger;
  if (isTimerConfig(t)) {
    const names = t.target.entity_id.map((e) => entityName(app.hass, e)).join(" or ");
    return t.platform === "timer_list.timer_finished" ? `When a timer of ${names} finishes` : `When ${names} finishes`;
  }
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
    case "service":
      return "bolt";
    default:
      return "power";
  }
}

/**
 * What an action does only (DESIGN.md v0.4 7): the integration's library summary, without the
 * "over 15 min" a fade without its own minutes gets (each alarm's entry decides those minutes).
 */
export function whatOnly(view: { config: Pick<ActionConfig, "kind" | "fade">; summary: string }): string {
  const fade = view.config.kind === "light" ? view.config.fade : null;
  const text = fade && !fade.minutes ? view.summary.replace(/ over \d+ min$/, "") : view.summary;
  // A number keeps its unit on the same line ("100 %" never wraps before the %).
  return text.replace(/(\d) (%|K|min)\b/g, "$1\u00a0$2").replace(/(\d) %/g, "$1\u00a0%");
}

/** "15 min before", "with the alarm", "30 min after". */
export function actionTime(offset: number): string {
  if (!offset) return "with the alarm";
  return `${minutesText(offset)} ${offset < 0 ? "before" : "after"}`;
}

/** The when line of an alarm row: "Set time" or "15 min after Midnight - City A". */
export function whenLine(app: WakeupApp, alarm: AlarmView): string {
  const when = alarm.config.when;
  if (when.kind === "clock") return "Set time";
  if (when.kind === "countdown") return countdownLine(alarm.minutes ?? when.minutes, shownEnds(alarm), app.now);
  if (alarm.held) return offsetText(alarm.offset ?? when.offset, triggerById(app, when.trigger)?.config.label ?? "its trigger");
  const timer = timerTrigger(app, alarm);
  if (timer) {
    // "When Kitchen timer finishes", "5 min after Kitchen timer finishes" (DESIGN.md "v0.6 screens" 1).
    const reads = triggerReads(app, timer.config);
    const offset = alarm.offset ?? when.offset;
    return offset ? `${minutesText(offset)} after ${reads.replace(/^When /, "")}` : reads;
  }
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

/** The timer trigger an alarm rings on (after the place rule), or undefined. */
export function timerTrigger(app: WakeupApp, alarm: AlarmView): TriggerView | undefined {
  const when = alarm.config.when;
  if (when.kind !== "trigger") return undefined;
  const t = triggerById(app, alarm.effective.trigger ?? when.trigger);
  return t?.config.kind === "event" && isTimerConfig(t.config.trigger) ? t : undefined;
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

const MINUTE = 60_000;
const DAY = 86_400_000;

/**
 * When the alarm being edited rings next (ms), for the editor's previews: the saved next time
 * while the time is unchanged, else the next matching minute (clock) or the trigger's next time
 * plus the offset after the place rule. Null: held, an event trigger, or no time known.
 */
export function ringMs(app: WakeupApp, person: Person, draft: Draft): number | null {
  const saved = draft.id ? person.alarms.find((a) => a.config.id === draft.id) : undefined;
  if (draft.whenKind === "countdown") {
    // A countdown rings when it ends: the saved end while it runs, else its length from now.
    const ends = saved ? runningEnds(saved, app.now) : null;
    return ends ? Date.parse(ends) : app.now + draft.minutes * MINUTE;
  }
  if (draft.whenKind === "clock") {
    const time = `${two(draft.hour)}:${two(draft.minute)}`;
    const days = daysOf(draft.repeat, draft.days);
    const sameDays = saved && saved.repeat === draft.repeat && days.join() === daysOf(saved.repeat, saved.days).join();
    if (saved?.next && saved.config.when.kind === "clock" && saved.time === time && sameDays) return Date.parse(saved.next);
    let ms = Math.ceil((app.now + 1) / MINUTE) * MINUTE;
    let found = false;
    for (let i = 0; i < 1500 && !found; i++) {
      if (clock(ms, app.zone) === time) found = true;
      else ms += MINUTE;
    }
    if (!found) return null;
    if (!days.length) return ms; // once: the next time it comes
    const wanted = new Set<Weekday>(days);
    for (let i = 0; i < 8; i++, ms += DAY) {
      if (wanted.has(weekdayOf(ms, app.zone).toLowerCase().slice(0, 3) as Weekday)) return ms;
    }
    return null;
  }
  const { trigger, held } = resolveTrigger(app, person, draft.trigger);
  if (held || !trigger || trigger.config.kind === "event" || !trigger.next) return null;
  const offset = draft.before ? -draft.offset : draft.offset;
  const same = saved && saved.config.when.kind === "trigger" && saved.config.when.trigger === draft.trigger && saved.offset === offset;
  let ms = same && saved.next ? Date.parse(saved.next) : Date.parse(trigger.next) + offset * MINUTE;
  while (ms < app.now) ms += DAY;
  return ms;
}

/** Notify again (v0.6.1): a phone's next notification when the sound ends, or every N seconds. */
export const NOTIFY_SECONDS = [15, 20, 30, 45, 60, 90, 120, 180, 240, 300];

export function notifyLabel(value: NotifyEvery | string): string {
  const seconds = typeof value === "number" ? value : parseInt(value, 10);
  if (value === "sound" || !seconds) return "When the sound ends";
  return seconds % 60 === 0 ? `Every ${seconds / 60} min` : `Every ${seconds} s`;
}

/** The choices of a Notify again select; values are "sound" or seconds as text. */
export function notifyChoices(): { value: string; label: string }[] {
  return [{ value: "sound", label: notifyLabel("sound") }, ...NOTIFY_SECONDS.map((s) => ({ value: String(s), label: notifyLabel(s) }))];
}
