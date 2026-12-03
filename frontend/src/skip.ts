/**
 * Pure view logic for "Skip next" (v0.6, P6.S6; Node tests in test/skip.test.mjs): which alarm the
 * button skips, what skipping does to it, and the skipped rings the next-alarm card lists.
 */

interface Skippable {
  config: { id: string; when: { kind: string } };
  repeat: string;
  ends: string | null;
  skipped?: string | null;
}

/** A countdown that runs: its chips (+ 5 min, Cancel) stand where "Skip next" would. */
function counting(alarm: Skippable, now: number): boolean {
  if (alarm.config.when.kind !== "countdown" || !alarm.ends) return false;
  const ms = Date.parse(alarm.ends);
  return !Number.isNaN(ms) && ms > now;
}

/** The alarm "Skip next" acts on: the next alarm's, unless that is a running countdown; else null. */
export function skipTarget<A extends Skippable>(next: { alarm_id: string } | null, alarms: A[], now: number): A | null {
  if (!next) return null;
  const alarm = alarms.find((a) => a.config.id === next.alarm_id);
  return alarm && !counting(alarm, now) ? alarm : null;
}

/** "off": a once alarm or a countdown switches off (it would not ring again); "skip": it rings at the one after. */
export function skipEffect(alarm: Skippable): "off" | "skip" {
  return alarm.config.when.kind === "countdown" || alarm.repeat === "once" ? "off" : "skip";
}

/** A skipped ring still ahead (once its time passes it is no longer news; review 62a, 1). */
export function skipAhead(skipped: string | null | undefined, now: number): skipped is string {
  return typeof skipped === "string" && Date.parse(skipped) > now;
}

/** The person's skipped rings still ahead, soonest first. */
export function skippedRings<A extends Skippable>(alarms: A[], now: number): { alarm: A; at: string }[] {
  return alarms
    .filter((a): a is A & { skipped: string } => skipAhead(a.skipped, now))
    .map((a) => ({ alarm: a as A, at: a.skipped }))
    .sort((x, y) => Date.parse(x.at) - Date.parse(y.at));
}
