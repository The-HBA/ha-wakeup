/**
 * Pure view logic for countdowns and timer alarms (v0.6, P6.S4; Node tests in test/countdown.test.mjs):
 * the live count ("18:42 left"), a countdown row's words, and whether an alarm's next ring is a
 * running countdown (the next-alarm card's chips, DESIGN.md "v0.6 screens" 1).
 */

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** "18:42 left", "1:05:09 left", "0:00 left" for a countdown that ends at `ends` (ISO). */
export function leftText(ends: string, now: number): string {
  const ms = Date.parse(ends);
  if (Number.isNaN(ms)) return "";
  const total = Math.max(0, Math.ceil((ms - now) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}:${pad(m)}:${pad(s)} left` : `${m}:${pad(s)} left`;
}

/** "45 min", "1 h 30 min", "2 h": a countdown's length. */
export function lengthText(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 60)} h`;
}

/** A running countdown's end, or null: `ends` set and still ahead. */
export function runningEnds(alarm: { config: { when: { kind: string } }; ends: string | null }, now: number): string | null {
  if (alarm.config.when.kind !== "countdown" || !alarm.ends) return null;
  const ms = Date.parse(alarm.ends);
  return Number.isNaN(ms) || ms <= now ? null : alarm.ends;
}

/** The end a row shows: a running countdown's, or one that has passed while the alarm is still on (it rings now). */
export function shownEnds(alarm: { config: { when: { kind: string } }; enabled: boolean; ends: string | null }): string | null {
  return alarm.config.when.kind === "countdown" && alarm.enabled && alarm.ends ? alarm.ends : null;
}

/** The minutes until `ends`, rounded up ("rings in 18 min"; under a minute: "rings in 1 min"). */
export function minutesLeft(ends: string, now: number): number {
  return Math.max(1, Math.ceil((Date.parse(ends) - now) / 60_000));
}

/** The when line of a countdown row: "Countdown 20 min · rings in 18 min" or "Countdown 45 min · switch on to start". */
export function countdownLine(minutes: number, ends: string | null, now: number): string {
  const length = `Countdown ${lengthText(minutes)}`;
  if (!ends) return `${length} · switch on to start`;
  if (Date.parse(ends) <= now) return `${length} · ringing now`;
  const left = minutesLeft(ends, now);
  return `${length} · rings in ${left < 60 ? `${left} min` : lengthText(left)}`;
}

/** The chips under the next alarm: shown while the next alarm is a running countdown (its end). */
export function nextCountdown<A extends { config: { id: string; when: { kind: string } }; ends: string | null }>(
  next: { alarm_id: string } | null,
  alarms: A[],
  now: number,
): { alarm: A; ends: string } | null {
  if (!next) return null;
  const alarm = alarms.find((a) => a.config.id === next.alarm_id);
  const ends = alarm ? runningEnds(alarm, now) : null;
  return alarm && ends ? { alarm, ends } : null;
}

/** True while any of these alarms counts down (the view then ticks each second). */
export function anyCounting(alarms: { config: { when: { kind: string } }; ends: string | null }[], now: number): boolean {
  return alarms.some((a) => runningEnds(a, now) !== null);
}
