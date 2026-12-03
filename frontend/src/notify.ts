/** The phone notification options (ARCHITECTURE.md, "Devices and notifications"): pure helpers
 * that mirror ways.py (notify_text, phone_repeat, phone_actions) and engine.resolve_sounds, so the
 * view's preview says what the phone gets. No Lit here: test/notify.test.mjs runs them in Node. */
import type { NotifyButton, NotifyConfig } from "./types";

export interface NotifyFull {
  critical: boolean;
  title: string;
  message: string;
  buttons: NotifyButton[];
  final_note: boolean;
  awake_text: string;
  timeout_text: string;
}

export const NOTIFY_DEFAULTS: NotifyFull = {
  critical: true,
  title: "{alarm}",
  message: "Wake up, it is {time}",
  buttons: ["snooze", "stop"],
  final_note: true,
  awake_text: "Finally! Good morning.",
  timeout_text: "No response after {minutes} min",
};

/** At least this many seconds between two notifications when the device sets none (Q18). */
export const MIN_REPEAT = 30;

export function withDefaults(n: NotifyConfig | null | undefined): NotifyFull {
  const d = NOTIFY_DEFAULTS;
  return {
    critical: n?.critical ?? d.critical,
    title: n?.title || d.title,
    message: n?.message || d.message,
    buttons: n?.buttons ?? d.buttons,
    final_note: n?.final_note ?? d.final_note,
    awake_text: n?.awake_text || d.awake_text,
    timeout_text: n?.timeout_text || d.timeout_text,
  };
}

/** {alarm}, {time}, {person} and {minutes} filled in; an unknown field stays as typed. */
export function fill(template: string, fields: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => fields[key] ?? whole);
}

/** Seconds between notifications without a set repeat: the longest sound it may play, at least 30 s. */
export function autoRepeat(seconds: (number | null)[]): number {
  const known = seconds.filter((s): s is number => typeof s === "number" && s > 0);
  const longest = known.length ? Math.max(...known) : 0;
  return longest <= MIN_REPEAT ? MIN_REPEAT : Math.ceil(longest);
}

/** The sounds a device may play: its chosen sound, else its own pool, the person's, then all. */
export function repeatSounds(deviceSound: string, devicePool: string[], personPool: string[], all: string[]): string[] {
  if (deviceSound && deviceSound !== "random") return [deviceSound];
  for (const pool of [devicePool, personPool, all]) {
    const cleaned = pool.filter((s) => s);
    if (cleaned.length) return [...new Set(cleaned)];
  }
  return [];
}

export function previewButtons(buttons: NotifyButton[], snoozeMinutes: number, snoozesLeft: boolean): string[] {
  const out: string[] = [];
  if (buttons.includes("snooze") && snoozesLeft && snoozeMinutes > 0) out.push(`Snooze ${snoozeMinutes} min`);
  if (buttons.includes("stop")) out.push("Stop");
  return out;
}

export function notifySummary(n: NotifyFull, repeat: string): string {
  const buttons = previewButtons(n.buttons, 1, true).map((b) => b.replace(/ \d+ min$/, ""));
  const parts = [
    n.critical ? "Critical alert" : "Not critical",
    buttons.length ? buttons.join(" and ") : "No buttons",
    repeat,
  ];
  if (!n.final_note) parts.push("No final note");
  return parts.join(" · ");
}
