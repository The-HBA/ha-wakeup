/** Times, durations and labels shown by the view (times in the home's zone, 24-hour). */
import type { Repeat, Weekday } from "./types";

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(zone: string, weekday: boolean): Intl.DateTimeFormat {
  const key = `${zone}|${weekday}`;
  let found = formatters.get(key);
  if (!found) {
    const options: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: zone,
    };
    if (weekday) options.weekday = "short";
    try {
      found = new Intl.DateTimeFormat("en-GB", options);
    } catch {
      // An unknown zone: the browser's own.
      delete options.timeZone;
      found = new Intl.DateTimeFormat("en-GB", options);
    }
    formatters.set(key, found);
  }
  return found;
}

/** "06:00" for a moment (milliseconds or an ISO string) in the zone. */
export function clock(moment: number | string, zone: string): string {
  const ms = typeof moment === "string" ? Date.parse(moment) : moment;
  if (Number.isNaN(ms)) return "--:--";
  return formatter(zone, false).format(ms);
}

/** "Sun" for a moment in the zone. */
export function weekdayOf(moment: number | string, zone: string): string {
  const ms = typeof moment === "string" ? Date.parse(moment) : moment;
  const parts = formatter(zone, true).formatToParts(ms);
  return parts.find((p) => p.type === "weekday")?.value ?? "";
}

/** The calendar day in the zone, to compare days ("2026-12-01"). */
function dayKey(ms: number, zone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(ms);
  } catch {
    return new Intl.DateTimeFormat("en-CA").format(ms);
  }
}

/** "today", "tomorrow" or the weekday, for a moment in the zone. */
export function dayWord(moment: string, now: number, zone: string): string {
  const ms = Date.parse(moment);
  if (Number.isNaN(ms)) return "";
  if (dayKey(ms, zone) === dayKey(now, zone)) return "today";
  if (dayKey(ms, zone) === dayKey(now + 86_400_000, zone)) return "tomorrow";
  return weekdayOf(ms, zone);
}

/** "6 h 18 min", "2 d 4 h", "1 min" for a span in milliseconds. */
export function span(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  if (minutes < 1) return "less than a minute";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  return hours % 24 ? `${days} d ${hours % 24} h` : `${days} d`;
}

/** "in 6 h 18 min" until an ISO moment, from the device clock. */
export function until(moment: string, now: number): string {
  const ms = Date.parse(moment);
  if (Number.isNaN(ms)) return "";
  return `in ${span(ms - now)}`;
}

/** Whole minutes since an ISO moment, at least 0. */
export function minutesSince(moment: string, now: number): number {
  const ms = Date.parse(moment);
  return Number.isNaN(ms) ? 0 : Math.max(0, Math.floor((now - ms) / 60_000));
}

export const WEEK: { day: Weekday; letter: string; short: string }[] = [
  { day: "sun", letter: "S", short: "Sun" },
  { day: "mon", letter: "M", short: "Mon" },
  { day: "tue", letter: "T", short: "Tue" },
  { day: "wed", letter: "W", short: "Wed" },
  { day: "thu", letter: "T", short: "Thu" },
  { day: "fri", letter: "F", short: "Fri" },
  { day: "sat", letter: "S", short: "Sat" },
];

/** The repeat presets in the editor, with their days. */
export const REPEATS: { repeat: Repeat; label: string; days: Weekday[] }[] = [
  { repeat: "every_day", label: "Every day", days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] },
  { repeat: "sun_thu", label: "Sun to Thu", days: ["sun", "mon", "tue", "wed", "thu"] },
  { repeat: "fri_sat", label: "Fri, Sat", days: ["fri", "sat"] },
  { repeat: "mon_fri", label: "Mon to Fri", days: ["mon", "tue", "wed", "thu", "fri"] },
  { repeat: "sat_sun", label: "Sat, Sun", days: ["sat", "sun"] },
  { repeat: "once", label: "Once", days: [] },
];

export function daysOf(repeat: Repeat, days: Weekday[]): Weekday[] {
  if (repeat === "custom") return days;
  return REPEATS.find((r) => r.repeat === repeat)?.days ?? [];
}

/** Something with a repeat: an alarm view, a draft, a deleted alarm. */
export interface Repeating {
  repeat: Repeat;
  days: Weekday[];
  next?: string | null;
}

/** "Sun to Thu", "Once, tomorrow", "Mon, Wed". */
export function repeatText(alarm: Repeating, now: number, zone: string): string {
  if (alarm.repeat === "custom") {
    const set = new Set(alarm.days);
    const names = WEEK.filter((w) => set.has(w.day)).map((w) => w.short);
    return names.length ? names.join(", ") : "No days";
  }
  const preset = REPEATS.find((r) => r.repeat === alarm.repeat);
  if (alarm.repeat === "once" && alarm.next) return `Once, ${dayWord(alarm.next, now, zone)}`;
  return preset?.label ?? alarm.repeat;
}

/** AlarmConfig days count Monday 0 to Sunday 6. */
const MONDAY_FIRST: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export function dayNames(days: number[]): Weekday[] {
  return days.filter((d) => d >= 0 && d < 7).map((d) => MONDAY_FIRST[d]);
}

export function dayNumbers(days: Weekday[]): number[] {
  return days.map((d) => MONDAY_FIRST.indexOf(d)).filter((n) => n >= 0).sort((x, y) => x - y);
}

/** "15 min", "1 h", "1 h 30 min" for whole minutes. */
export function minutesText(minutes: number): string {
  const m = Math.abs(Math.round(minutes));
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 60)} h`;
}

/** "15 min after Midnight - City A", "20 min before Fajr", "At Fajr". */
export function offsetText(offset: number, name: string): string {
  if (!offset) return `At ${name}`;
  return `${minutesText(offset)} ${offset < 0 ? "before" : "after"} ${name}`;
}

/** "Tonight 23:52", "Tomorrow 04:32", "Wed 04:32" for an ISO moment. */
export function whenText(moment: string, now: number, zone: string): string {
  const ms = Date.parse(moment);
  if (Number.isNaN(ms)) return "";
  const word = dayWord(moment, now, zone);
  const time = clock(ms, zone);
  if (word === "today") {
    const hour = parseInt(time.slice(0, 2), 10);
    return `${hour >= 18 ? "Tonight" : "Today"} ${time}`;
  }
  return `${word.charAt(0).toUpperCase()}${word.slice(1)} ${time}`;
}

/** The full weekday name ("Wednesday") of a moment in the zone. */
export function longWeekday(moment: number, zone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: zone }).format(moment);
  } catch {
    return new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(moment);
  }
}

const SOUND_EXT = /\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;

/** A sound's name as shown: "Random", or the name without its extension. */
export function soundLabel(sound: string): string {
  if (!sound || sound === "random") return "Random";
  return sound.replace(SOUND_EXT, "");
}

/** "0:28" for seconds. */
export function length(seconds: number | null): string {
  if (seconds === null) return "length unknown";
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** "1.2 MB", "340 KB". */
export function bytes(size: number): string {
  if (size >= 1_000_000) return `${(size / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(size / 1000))} KB`;
}

export function two(n: number): string {
  return String(n).padStart(2, "0");
}

/** "Alex's" (and "James'" for a name ending in s). */
export function possessive(name: string): string {
  return name.endsWith("s") ? `${name}'` : `${name}'s`;
}

/** "Alex's phone and Bedside screen"; "3 devices: a, b and c" past two. */
export function listWords(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
