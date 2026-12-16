/**
 * The alarm editor (DESIGN.md v0.3 8): a full screen that scrolls down only. Name; When (a clock
 * time in two boxes, or a trigger with an offset); Repeat; Rings only when (v0.5: Ring only while
 * asleep beside Also only when); Rings on (each device with a sound); Ring and snooze; Actions;
 * Delete (with Undo). The sections after Repeat fold to one summary line each (Q17); a new alarm
 * opens them all. No On row: each alarm has its toggle in the list (#42). `null` fields use the
 * person's default and show it with "Default" (Q3).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { Draft, WakeupApp } from "../app";
import type { AlarmDevice, AllCommands, ConditionSet, Device, Person, Repeat, RingMinutes, TriggerView, Weekday } from "../types";
import {
  clock,
  dayNames,
  dayNumbers,
  daysOf,
  dayWord,
  listWords,
  longWeekday,
  minutesText,
  plural,
  possessive,
  REPEATS,
  soundLabel,
  two,
  WEEK,
} from "../format";
import { icon } from "../icons";
import { numBox, segments, select, stepper, timeRow, toggle } from "../ui";
import { conditionRows, defaultSets, plain } from "./conditions";
import { entriesRight, entriesSummary, renderEntries } from "./entries";
import { asleepNowText } from "./asleep";
import { extraKind } from "../asleep";
import { addNamedSet, openSet } from "./sets";
import { isTimerConfig, notifyChoices, notifyLabel, resolveTrigger, ringMs, triggerById, triggerReads, triggers } from "../words";
import type { PickItem } from "../entity-picker";
import { whenText } from "../format";
import { runningEnds } from "../countdown";
import { ALEXA_SOUNDS, alexaLabel, hasVolume, isAlexaSound, noVolumeText } from "./devices";

const OFFSET_MAX = 720;
/** The sections that fold (Q17); the first card (name, when, repeat) always stays open. */
export const SECTIONS = ["asleep", "devices", "ring", "actions"] as const;
const DURATIONS: RingMinutes[] = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, "indefinite"];
/** A countdown's length (v0.6): 1..720 minutes; a new one starts at 20; the chips (DESIGN.md "v0.6 screens" 2). */
const COUNTDOWN_START = 20;
const COUNTDOWN_MAX = 720;
const COUNTDOWN_CHIPS = [10, 20, 30, 45, 60, 90];


function set(app: WakeupApp, changes: Partial<Draft>): void {
  if (app.draft) app.draft = { ...app.draft, ...changes };
}

/** The draft for an alarm (null id: a new alarm, every field the person's default). */
export function draftFor(_app: WakeupApp, person: Person, alarmId: string | null): Draft | null {
  const alarm = alarmId ? person.alarms.find((a) => a.config.id === alarmId) : undefined;
  if (alarmId && !alarm) return null;
  if (!alarm) {
    return {
      id: null,
      name: "",
      whenKind: "clock",
      hour: 7,
      minute: 0,
      trigger: null,
      offset: 0,
      before: false,
      minutes: COUNTDOWN_START,
      repeat: "once",
      days: [],
      window: null,
      ring_asleep: true,
      conditions: null,
      devices: null,
      ring_minutes: null,
      snooze: null,
      notify_every: null,
      actions: [],
      sound: "random",
      enabled: true,
      open: [...SECTIONS],
    };
  }
  const c = alarm.config;
  const clockTime = c.when.kind === "clock" ? alarm.time || c.when.time : "07:00";
  const [hour, minute] = clockTime.split(":").map((n) => parseInt(n, 10));
  const offset = c.when.kind === "trigger" ? alarm.offset : 0;
  return {
    id: c.id,
    name: c.name,
    whenKind: c.when.kind,
    hour: hour || 0,
    minute: minute || 0,
    trigger: c.when.kind === "trigger" ? c.when.trigger : null,
    offset: Math.abs(offset),
    before: offset < 0,
    minutes: c.when.kind === "countdown" ? (alarm.minutes ?? c.when.minutes) : COUNTDOWN_START,
    repeat: alarm.repeat,
    days: alarm.repeat === "custom" ? dayNames(c.days) : [],
    window: c.window,
    ring_asleep: c.ring_asleep ?? true,
    conditions: c.conditions,
    devices: c.devices,
    ring_minutes: c.ring_minutes,
    snooze: c.snooze,
    notify_every: c.notify_every ?? null,
    actions: c.actions.map((a) => ({ ...a })),
    sound: alarm.sound,
    enabled: alarm.enabled,
    open: [],
  };
}

// ----- the time: two boxes, no neighbour numbers (#42) -----

/** The clock boxes; `change` writes the draft (the editor's by default, the setup flow's own). */
export function clockBoxes(
  app: WakeupApp,
  draft: Pick<Draft, "hour" | "minute">,
  change: (changes: Partial<Draft>) => void = (c) => set(app, c),
): TemplateResult {
  return html`<div class="tboxes" role="group" aria-label="Time">
      ${numBox(draft.hour, 24, "Hour", (v) => change({ hour: v }))}<span class="tsep num" aria-hidden="true">:</span>${numBox(
        draft.minute,
        60,
        "Minute",
        (v) => change({ minute: v }),
      )}
    </div>
    <div class="s c touch-only">Swipe up or down to change it.</div>
    <div class="s c mouse-only">Scroll, click the arrows or use the arrow keys to change it.</div>`;
}

// ----- when: a trigger and its offset (DESIGN.md v0.4 12) -----

/** "Rings at 04:21 tomorrow, Thursday (Fajr 04:41 − 20 min)." from the trigger the place rule gives. */
function preview(app: WakeupApp, person: Person, draft: Draft): TemplateResult | typeof nothing {
  const { trigger, held } = resolveTrigger(app, person, draft.trigger);
  if (held) return nothing;
  if (!trigger) return nothing;
  if (trigger.config.kind === "event" && isTimerConfig(trigger.config.trigger)) {
    // Every finish rings (#62): "Rings each time Kitchen timer finishes; a cancelled timer never rings."
    const what = triggerReads(app, trigger.config).replace(/^When /, "");
    return html`<div class="s">Rings ${draft.offset ? `${minutesText(draft.offset)} after` : "each time"} ${what}${draft.offset ? ", each time" : ""}; a
      cancelled timer never rings.</div>`;
  }
  if (trigger.config.kind === "event") {
    return html`<div class="s">Rings ${draft.offset ? `${minutesText(draft.offset)} after` : "when"} ${trigger.name} happens; its time is not known ahead.</div>`;
  }
  const offset = draft.before ? -draft.offset : draft.offset;
  const ms = ringMs(app, person, draft);
  if (!trigger.next || ms === null) return html`<div class="s warn">${trigger.name} has no time now${trigger.error ? `: ${trigger.error}` : ""}.</div>`;
  const iso = new Date(ms).toISOString();
  const day = dayWord(iso, app.now, app.zone);
  const sign = offset < 0 ? "−" : "+";
  return html`<div class="s">
    Rings at <b class="acc">${clock(ms, app.zone)} ${day}, ${longWeekday(ms, app.zone)}</b>
    (${trigger.config.label} ${clock(trigger.next, app.zone)}${offset ? ` ${sign} ${minutesText(offset)}` : ""}).
  </div>`;
}

/** Under the Trigger field: "Follows your place: Fajr - City B, tomorrow 04:41", or why it is held. */
function followsLine(app: WakeupApp, person: Person, draft: Draft): TemplateResult | typeof nothing {
  const chosen = triggerById(app, draft.trigger);
  if (draft.trigger && !chosen) return html`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`;
  if (!chosen) return nothing;
  const { trigger, held } = resolveTrigger(app, person, draft.trigger);
  if (held) {
    return html`<div class="s warn">${icon("info")} ${held}. It rings again when ${possessive(person.name)} place changes back, or when
      that trigger is added there.</div>`;
  }
  if (!trigger || trigger === chosen) return nothing;
  const when = trigger.next ? `, ${whenText(trigger.next, app.now, app.zone).replace(/^(Tonight|Today|Tomorrow)/, (m) => m.toLowerCase())}` : "";
  return html`<div class="s">Follows your place: <b>${trigger.name}</b>${when}.</div>`;
}

/** Triggers of the person's place and without a place first, then the other places. */
function triggerItems(app: WakeupApp, person: Person): PickItem[] {
  const list = triggers(app);
  const near = (t: TriggerView): boolean => !t.config.place || !person.place || t.config.place === person.place;
  return [...list.filter(near), ...list.filter((t) => !near(t))].map((t) => ({
    value: t.config.id,
    name: t.name,
    detail: `${near(t) ? "" : "Other place · "}${t.config.kind === "event" ? "When something happens" : t.error ? t.error : `Time from ${t.config.entity}`}`,
    aside: t.config.kind === "event" ? "On event" : t.next ? whenText(t.next, app.now, app.zone) : "",
  }));
}

function whenTrigger(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const list = triggers(app);
  const trigger = triggerById(app, draft.trigger);
  const event = trigger?.config.kind === "event";
  if (!list.length) {
    return html`<div class="f s">
      No triggers yet. Add one in <button class="lnk inl" @click=${() => {
        app.draft = null;
        app.openTab("triggers");
      }}>Triggers</button>.
    </div>`;
  }
  return html`<div class="f">
      <span class="lbl">Trigger</span>
      <wk-entity-picker
        label="Trigger"
        placeholder="Search triggers"
        plain
        .items=${triggerItems(app, person)}
        .value=${draft.trigger ?? ""}
        @picked=${(e: CustomEvent<{ value: string }>) => {
          const t = triggerById(app, e.detail.value);
          const isEvent = t?.config.kind === "event";
          // A time window belongs to event triggers only (model.validate_alarm).
          set(app, { trigger: e.detail.value, before: isEvent ? false : draft.before, window: isEvent ? draft.window : null });
        }}
      ></wk-entity-picker>
      ${followsLine(app, person, draft)}
    </div>
    <div class="f">
      <span class="lbl">Offset</span>
      ${stepper(draft.offset, "Minutes from the trigger", 0, OFFSET_MAX, 5, (v) => set(app, { offset: v }), "min")}
      ${segments(
        [
          { value: "before", label: "Before", disabled: event },
          { value: "after", label: "After" },
        ],
        draft.before && !event ? "before" : "after",
        (v) => set(app, { before: v === "before" }),
        "Before or after",
      )}
      ${preview(app, person, draft)}
    </div>
    ${event
      ? html`<div class="f">
          <div class="row0 tight">
            <span class="pn">Only between</span>
            ${toggle(!!draft.window, "Only within a time window", (v) => set(app, { window: v ? { after: "05:00", before: "10:00" } : null }))}
          </div>
          ${draft.window
            ? html`${timeRow("From", draft.window.after, (v) => set(app, { window: { ...draft.window!, after: v } }))}
                ${timeRow("Until", draft.window.before, (v) => set(app, { window: { ...draft.window!, before: v } }))}
                <div class="s ${draft.window.after === draft.window.before ? "warn" : ""}">
                  ${draft.window.after === draft.window.before
                    ? "From and Until must differ."
                    : "It rings only when the trigger happens in this window."}
                </div>`
            : html`<div class="s">Off: it rings whenever the trigger happens.</div>`}
        </div>`
      : nothing}`;
}

// ----- when: a countdown (v0.6, DESIGN.md "v0.6 screens" 2) -----

/**
 * The When segments. A new alarm switched to Countdown starts with "Always ring (no conditions)"
 * (ARCHITECTURE.md "Countdown alarms": a nap often fails a night-time asleep check); switched
 * back while those are untouched, it gets the person's defaults again.
 */
export function pickWhen(app: WakeupApp, draft: Draft, kind: Draft["whenKind"]): void {
  const changes: Partial<Draft> = { whenKind: kind };
  if (!draft.id) {
    const always = !draft.ring_asleep && !!draft.conditions && "none" in draft.conditions;
    if (kind === "countdown" && draft.ring_asleep && draft.conditions === null) Object.assign(changes, { ring_asleep: false, conditions: { none: true } });
    else if (kind !== "countdown" && draft.whenKind === "countdown" && always) Object.assign(changes, { ring_asleep: true, conditions: null });
  }
  set(app, changes);
}

/** "Ring after": the minutes (− and + step 1 under 10, else 5), the chips, and what switching on does. */
function whenCountdown(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const saved = draft.id ? person.alarms.find((a) => a.config.id === draft.id) : undefined;
  const ends = saved ? runningEnds(saved, app.now) : null;
  const name = draft.name.trim() || "Countdown";
  const step = (dir: number): number => (draft.minutes < 10 || (dir < 0 && draft.minutes <= 10) ? 1 : 5);
  const change = (v: number): void => set(app, { minutes: Math.min(COUNTDOWN_MAX, Math.max(1, v)) });
  let state: TemplateResult;
  if (ends) {
    const moved = saved && (saved.minutes ?? draft.minutes) !== draft.minutes ? " A new length counts from the next start." : "";
    state = html`Running now: rings at <b class="acc">${clock(ends, app.zone)}</b>.${moved}`;
  } else if (!draft.id) {
    state = html`Saving starts it: rings at <b class="acc">${clock(app.now + draft.minutes * 60_000, app.zone)}</b>.`;
  } else {
    state = html`Off now: switch it on in the list to start it.`;
  }
  return html`<div class="f" data-section="countdown">
    <span class="lbl">Ring after</span>
    <div class="stepper" role="group" aria-label="Ring after, minutes">
      <button class="ib" aria-label="Less" ?disabled=${draft.minutes <= 1} @click=${() => change(draft.minutes - step(-1))}>${icon("minus")}</button>
      <span class="sv num" aria-live="polite">${draft.minutes}<small>min</small></span>
      <button class="ib" aria-label="More" ?disabled=${draft.minutes >= COUNTDOWN_MAX} @click=${() => change(draft.minutes + step(1))}>${icon("plus")}</button>
    </div>
    <div class="chips" role="radiogroup" aria-label="Ring after">
      ${COUNTDOWN_CHIPS.map(
        (m) => html`<button class="rep ${draft.minutes === m ? "on" : ""}" role="radio" aria-checked=${draft.minutes === m ? "true" : "false"}
          @click=${() => change(m)}>${m}</button>`,
      )}
    </div>
    <div class="s">
      Starts when you switch it on (here, a dashboard or "turn on ${name}" by voice), then rings once and switches off. ${state}
    </div>
  </div>`;
}

// ----- repeat -----

function fromDays(days: Weekday[]): { repeat: Repeat; days: Weekday[] } {
  if (!days.length) return { repeat: "once", days: [] };
  const chosen = new Set(days);
  const preset = REPEATS.find((r) => r.days.length === chosen.size && r.days.every((d) => chosen.has(d)));
  return preset ? { repeat: preset.repeat, days: [] } : { repeat: "custom", days };
}

/** Repeat chips and weekdays; `change` as clockBoxes. */
export function repeat(
  app: WakeupApp,
  draft: Pick<Draft, "repeat" | "days">,
  change: (changes: Partial<Draft>) => void = (c) => set(app, c),
): TemplateResult {
  const days = new Set(daysOf(draft.repeat, draft.days));
  return html`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...REPEATS, { repeat: "custom" as Repeat, label: "Custom", days: [] }].map(
        (r) =>
          html`<button
            class="rep ${draft.repeat === r.repeat ? "on" : ""}"
            role="radio"
            aria-checked=${draft.repeat === r.repeat ? "true" : "false"}
            @click=${() =>
              change(r.repeat === "custom" ? { repeat: "custom", days: daysOf(draft.repeat, draft.days) } : { repeat: r.repeat, days: [] })}
          >
            ${r.label}
          </button>`,
      )}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${WEEK.map(
        (w) =>
          html`<button
            class="day ${days.has(w.day) ? "on" : ""}"
            aria-pressed=${days.has(w.day) ? "true" : "false"}
            aria-label=${w.short}
            @click=${() => {
              const next = new Set(days);
              if (next.has(w.day)) next.delete(w.day);
              else next.add(w.day);
              change(fromDays(WEEK.map((x) => x.day).filter((d) => next.has(d))));
            }}
          >
            <span>${w.letter}</span>
          </button>`,
      )}
    </div>`;
}

// ----- rings on: each device with a check and a sound -----

/** The devices that ring when the alarm uses the default: the person's enabled devices. */
function defaultDevices(app: WakeupApp, person: Person): AlarmDevice[] {
  return person.devices
    .filter((d) => app.val(`ring_on:${d.key}`, d.on))
    .map((d) => ({ device: d.id, sound: null, volume: null }));
}

/** The sound the device plays when the alarm picks none: its own setting (Devices). */
function usualSound(app: WakeupApp, d: Device): string | null {
  if (isAlexaSound(d)) return alexaLabel(d.config.sounds?.[0] ?? ALEXA_SOUNDS[0].id);
  const sound = app.val(`ring_sound:${d.key}`, d.sound);
  if (!sound) return null;
  return sound === "random" ? "Random" : soundLabel(sound);
}

/** The hub's sounds as select choices; a sound only on the devices says so. */
function hubSoundChoices(app: WakeupApp): { value: string; label: string }[] {
  const hub = app.snapshot?.hub;
  const typed = new Set(hub?.typed ?? []);
  return (hub?.sounds ?? []).map((s) => ({ value: s, label: typed.has(s) ? `${s} (on the devices)` : soundLabel(s) }));
}

/** A device's sound choices in this alarm (v0.6.1: one empty choice, no second "Random"): empty
 * follows the alarm's sound, which is the device's usual sound when the alarm says Random. */
function soundChoices(app: WakeupApp, d: Device, alarmSound: string): { value: string; label: string }[] | null {
  const usual = usualSound(app, d);
  const usualText = usual ? `Device's usual sound (${usual})` : "Device's usual sound";
  if (isAlexaSound(d)) return [{ value: "", label: usualText }, ...ALEXA_SOUNDS.map((s) => ({ value: s.id, label: s.label }))];
  const way = d.config.way;
  const plays = way === "media" || way === "script" || (way === "phone" && d.os !== "android");
  if (!plays) return null;
  // An alarm sound the hub no longer has rings as Random (controller.device_plans): the device's usual.
  const follows = alarmSound !== "random" && (app.snapshot?.hub.sounds ?? []).includes(alarmSound);
  const empty = { value: "", label: follows ? `Alarm's sound (${soundLabel(alarmSound)})` : usualText };
  return [empty, ...hubSoundChoices(app)];
}

/** The alarm's sound (v0.6.1: here, not in Ring and snooze): for every device given none below. */
function alarmSoundRow(app: WakeupApp, draft: Draft): TemplateResult {
  const sounds = [{ value: "random", label: "Each device's usual sound" }, ...hubSoundChoices(app)];
  if (!sounds.some((s) => s.value === draft.sound)) sounds.push({ value: draft.sound, label: `${soundLabel(draft.sound)} (missing)` });
  return html`<div class="f">
    <div class="row0">
      <span class="pn keep">Sound</span>
      ${select(draft.sound, sounds, (v) => set(app, { sound: v }), "Sound for every device")}
    </div>
    ${app.cols ? nothing : html`<div class="s">For every device below that has no sound of its own for this alarm.</div>`}
  </div>`;
}

/** Rings on (DESIGN.md v0.4 13): each device's name on its own line, its sound select below it. */
function ringsOn(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  if (!person.devices.length) {
    return html`<div class="card pad s">No ring device chosen: this alarm rings all of ${possessive(person.name)} devices with the Companion app.</div>`;
  }
  const usingDefault = draft.devices === null;
  const chosen = draft.devices ?? defaultDevices(app, person);
  const toggleDevice = (d: Device, on: boolean): void => {
    const next = on ? [...chosen, { device: d.id, sound: null, volume: null }] : chosen.filter((c) => c.device !== d.id);
    const order = person.devices.map((x) => x.id);
    set(app, { devices: next.sort((a, b) => order.indexOf(a.device) - order.indexOf(b.device)) });
  };
  const names = chosen.map((c) => person.devices.find((d) => d.id === c.device)?.label).filter((n): n is string => !!n);
  const summary = !names.length
    ? "Rings on no device: choose at least one."
    : names.length <= 2
      ? `Rings on ${listWords(names)}.`
      : `Rings on ${names.length} devices: ${listWords(names)}.`;
  // Big screens (P5.S7): the devices not chosen are one row of chips, so the section stays short.
  const others = app.cols ? person.devices.filter((d) => !chosen.some((c) => c.device === d.id)) : [];
  // Big screens (P5.S7, fits without scrolling): the alarm's sound sits in Ring and snooze, beside this column.
  return html`<div class="card form">
    ${app.cols ? nothing : alarmSoundRow(app, draft)}
    ${person.devices.map((d) => {
      const pick = chosen.find((c) => c.device === d.id);
      if (!pick && app.cols) return nothing;
      const sounds = soundChoices(app, d, draft.sound);
      // A device sound of "random" (saved before v0.6.1) is the same as none: the empty choice.
      const own = pick?.sound && pick.sound !== "random" ? pick.sound : "";
      return html`<div class="f devpick ${pick ? "" : "off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${pick ? "true" : "false"}
            aria-label="${d.label} rings for this alarm"
            data-device-pick=${d.id}
            @click=${() => toggleDevice(d, !pick)}
          >
            ${icon(pick ? "check" : "box", pick ? "acc" : "")}<span class="pn">${d.label}</span>
          </button>
          ${pick ? nothing : html`<span class="s">not for this alarm</span>`}
        </div>
        ${pick
          ? sounds
            ? select(
                own,
                own && !sounds.some((s) => s.value === own) ? [...sounds, { value: own, label: `${soundLabel(own)} (missing)` }] : sounds,
                (v) => set(app, { devices: chosen.map((c) => (c.device === d.id ? { ...c, sound: v || null } : c)) }),
                `Sound on ${d.label}`,
              )
            : html`<span class="s">Plays the sound set on the device.</span>`
          : nothing}
        ${pick && sounds && !own && !(app.snapshot?.hub.sounds ?? []).includes(draft.sound) && usualSound(app, d) && !app.cols
          ? html`<span class="s">Plays ${usualSound(app, d)}, the sound set for ${d.label} in Devices.</span>`
          : nothing}
        ${pick ? volumeRow(app, d, pick, (volume) => set(app, { devices: chosen.map((c) => (c.device === d.id ? { ...c, volume } : c)) })) : nothing}
      </div>`;
    })}
    ${others.length
      ? html`<div class="f devmore">
          <span class="lbl">Also ring on</span>
          <div class="chips">
            ${others.map(
              (d) =>
                html`<button
                  class="rep"
                  aria-label="Add ${d.label} to this alarm"
                  data-device-add=${d.id}
                  @click=${() => {
                    toggleDevice(d, true);
                    // The chip goes; keep the keyboard on the device's own row (review 56a, 1).
                    void app.updateComplete.then(() =>
                      app.renderRoot.querySelector<HTMLElement>(`[data-device-pick="${d.id}"]`)?.focus(),
                    );
                  }}
                >
                  ${icon("plus")}${d.label}
                </button>`,
            )}
          </div>
        </div>`
      : nothing}
    <div class="f s">
      ${summary}
      ${usingDefault
        ? html`<span class="tag">Default</span> ${possessive(person.name)} devices that are on.`
        : html`<button class="lnk inl" @click=${() => set(app, { devices: null })}>Use ${possessive(person.name)} devices</button>`}
    </div>
  </div>`;
}

/** The alarm's volume for one device (P5.S3): unset follows the device's; a script sets its own. */
function volumeRow(app: WakeupApp, d: Device, pick: AlarmDevice, change: (volume: number | null) => void): TemplateResult {
  if (!hasVolume(d)) return html`<span class="s">${noVolumeText(d)}</span>`;
  const own = app.val(`volume:${d.key}`, d.volume);
  const ownWords = own === null ? (d.config.way === "phone" ? "100\u00a0%" : "as it is set") : `${Math.round(own * 100)}\u00a0%`;
  const pct = Math.round((pick.volume ?? own ?? 1) * 100);
  return html`<div class="vol">
    <div class="row0">
      <label class="s m0" for="avol-${d.id}">
        ${pick.volume === null ? `Device's volume (${ownWords})` : `Volume ${pct}\u00a0% for this alarm`}
      </label>
      ${pick.volume !== null ? html`<button class="lnk inl" @click=${() => change(null)}>Use the device's</button>` : nothing}
    </div>
    <input
      id="avol-${d.id}"
      class="slider"
      type="range"
      min="0"
      max="100"
      step="5"
      .value=${String(pct)}
      style="--val: ${pct}%"
      @input=${(e: Event) => {
        const input = e.target as HTMLInputElement;
        input.style.setProperty("--val", `${input.value}%`);
      }}
      @change=${(e: Event) => change(parseInt((e.target as HTMLInputElement).value, 10) / 100)}
    />
  </div>`;
}

/** "Alex's phone, Bedroom speaker · Random" (the folded Rings on). */
function devicesSummary(app: WakeupApp, person: Person, draft: Draft): string {
  if (!person.devices.length) return `All of ${possessive(person.name)} devices`;
  const chosen = draft.devices ?? defaultDevices(app, person);
  const names = chosen.map((c) => person.devices.find((d) => d.id === c.device)?.label).filter((n): n is string => !!n);
  const sound = draft.sound === "random" ? "Random" : soundLabel(draft.sound);
  return `${names.length ? names.join(", ") : "No device"} · ${sound}`;
}

/** "45 min · snooze 7 min × 6" (the folded Ring and snooze). */
function ringSummary(person: Person, draft: Draft): string {
  const d = person.defaults;
  const ring = draft.ring_minutes ?? (d.ring_duration === "indefinite" ? "indefinite" : parseInt(d.ring_duration, 10));
  const snooze = draft.snooze ?? { enabled: d.snooze_on, minutes: d.snooze_minutes, count: d.snooze_limit };
  const ringText = ring === "indefinite" ? "Indefinite" : `${ring} min`;
  const snoozeText = snooze.enabled ? `snooze ${snooze.minutes} min × ${snooze.count}` : "no snooze";
  const notifyText = draft.notify_every !== null ? ` · ${notifyLabel(draft.notify_every).toLowerCase()}` : "";
  const all = draft.ring_minutes === null && draft.snooze === null && draft.notify_every === null;
  return `${ringText} · ${snoozeText}${notifyText}${all ? " (defaults)" : ""}`;
}

// ----- ring and snooze -----

function defaultTag(isDefault: boolean): TemplateResult | typeof nothing {
  return isDefault ? html`<span class="tag">Default</span>` : nothing;
}

function ringAndSnooze(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const d = person.defaults;
  const defaultRing: RingMinutes = d.ring_duration === "indefinite" ? "indefinite" : (parseInt(d.ring_duration, 10) as RingMinutes);
  const ring = draft.ring_minutes ?? defaultRing;
  const snooze = draft.snooze ?? { enabled: d.snooze_on, minutes: d.snooze_minutes, count: d.snooze_limit };
  const setSnooze = (changes: Partial<typeof snooze>): void => set(app, { snooze: { ...snooze, ...changes } });
  const label = (v: RingMinutes): string => (v === "indefinite" ? "Indefinite" : `${v} min`);
  const notifyDefault = d.notify_every ?? "sound";
  return html`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for</span>
      ${select(
        draft.ring_minutes === null ? "" : String(ring),
        [{ value: "", label: `${label(defaultRing)} (default)` }, ...DURATIONS.map((v) => ({ value: String(v), label: label(v) }))],
        (v) => set(app, { ring_minutes: v === "" ? null : v === "indefinite" ? "indefinite" : (parseInt(v, 10) as RingMinutes) }),
        "Ring for",
      )}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${defaultTag(draft.snooze === null)}</span>
      ${toggle(snooze.enabled, "Snooze", (v) => setSnooze({ enabled: v }))}
    </div>
    ${snooze.enabled
      ? html`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${stepper(snooze.minutes, "Snooze length", 1, 30, 1, (v) => setSnooze({ minutes: v }), "min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${stepper(snooze.count, "Snooze times", 0, 10, 1, (v) => setSnooze({ count: v }))}
          </div>`
      : nothing}
    ${draft.snooze !== null
      ? html`<div class="f"><button class="lnk inl" @click=${() => set(app, { snooze: null })}>Use ${possessive(person.name)} snooze defaults</button></div>`
      : nothing}
    <div class="f">
      <div class="row0">
        <span class="pn keep">Notify again</span>
        ${select(
          draft.notify_every === null ? "" : String(draft.notify_every),
          [{ value: "", label: `${notifyLabel(notifyDefault)} (default)` }, ...notifyChoices()],
          (v) => set(app, { notify_every: v === "" ? null : v === "sound" ? "sound" : parseInt(v, 10) }),
          "Notify again",
        )}
      </div>
      ${app.cols ? nothing : html`<div class="s">How often a phone gets the next notification while this alarm rings.</div>`}
    </div>
    ${app.cols ? alarmSoundRow(app, draft) : nothing}
  </div>`;
}

// ----- folding sections (Q17) -----

/** A section that folds: closed, one card with its title and a summary line; open, its body. */
function fold(
  app: WakeupApp,
  draft: Draft,
  key: (typeof SECTIONS)[number],
  title: string,
  summary: string,
  body: () => TemplateResult,
  right: TemplateResult | typeof nothing = nothing,
): TemplateResult {
  // Two columns on a big screen keep every section open (Q17, P5.S7): there is room, so nothing folds.
  if (app.cols) {
    return html`<div class="sec" data-section-head=${key}><h3>${title}</h3>${right}</div>
      ${body()}`;
  }
  const open = draft.open.includes(key);
  const flip = (): void => set(app, { open: open ? draft.open.filter((k) => k !== key) : [...draft.open, key] });
  if (!open) {
    return html`<button class="card row rowbtn fold" data-fold=${key} aria-expanded="false" @click=${flip}>
      <span class="rl"><span class="fh">${title}</span><span class="s">${summary}</span></span>
      ${icon("down")}
    </button>`;
  }
  // Open (v0.6.1, the owner): the title stays inside the section's card, as when it is closed,
  // never a heading on the page's background above it.
  return html`<div class="card foldbox" data-open-section=${key}>
    <div class="row foldtop">
      <button class="rl rowbtn foldh" data-fold=${key} aria-expanded="true" aria-label="${title}: fold" @click=${flip}>
        <span class="fh">${title}</span>
      </button>
      ${right}
      <button class="icon-only foldi" aria-hidden="true" tabindex="-1" @click=${flip}>${icon("up")}</button>
    </div>
    ${body()}
  </div>`;
}

// ----- rings only when: asleep beside the extra conditions (v0.5; review 54a, 4) -----

const CUSTOM = "__custom";
const NONE = "__none";

/** The extra conditions in a few words: "At home (default)", "Custom: 2 conditions", "no extra conditions". */
function extrasWords(person: Person, draft: Draft): string {
  const form = draft.conditions;
  switch (extraKind(form)) {
    case "default": {
      const sets = defaultSets(person).filter((v) => v.config.conditions.length);
      return sets.length ? `${listWords(sets.map((v) => v.config.name))} (default)` : "no extra conditions";
    }
    case "none":
      return "no extra conditions";
    case "set":
      return person.condition_sets.find((v) => form && "set" in form && v.config.id === form.set)?.config.name ?? "a deleted set";
    default: {
      const n = form && "conditions" in form ? form.conditions.length : 0;
      return n ? `Custom: ${plural(n, "condition")}` : "no extra conditions";
    }
  }
}

function asleepSummary(person: Person, draft: Draft): string {
  if (!draft.ring_asleep && extraKind(draft.conditions) === "none") return "Always ring (no conditions)";
  return `${draft.ring_asleep ? "While asleep" : "Awake or asleep"} · ${extrasWords(person, draft)}`;
}

function ringsOnlyWhen(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const form = draft.conditions;
  const kind = extraKind(form);
  const defaults = defaultSets(person);
  const library = form && "set" in form ? person.condition_sets.find((v) => v.config.id === form.set) : undefined;
  const own = form && "conditions" in form ? form : null;
  const choice = kind === "default" ? "" : kind === "none" ? NONE : kind === "set" ? (form as { set: string }).set : CUSTOM;
  const actionIds = draft.actions.map((a) => a.action);
  const defaultNames = defaults.length ? listWords(defaults.map((v) => v.config.name)) : "none";
  const options = [
    { value: "", label: `${possessive(person.name)} default conditions (${defaultNames})` },
    { value: NONE, label: "No extra conditions" },
    ...person.condition_sets.filter((v) => !v.default || choice === v.config.id).map((v) => ({ value: v.config.id, label: v.config.name })),
    { value: CUSTOM, label: "Custom for this alarm" },
  ];
  const lost = kind === "set" && !library;
  if (lost) options.push({ value: choice, label: "A deleted set" });
  const naming = app.ui.alarmSetName as string | null | undefined;
  const others = library ? library.used_by.filter((u) => !u.action && u.alarm !== draft.id).length : 0;
  // Custom starts from what is shown: the chosen set, or the default conditions when they join as
  // one "all of these" (several sets join with and; review 55b, 4b), else empty.
  const customStart = (): ConditionSet => {
    if (library) return plain(library);
    if (kind !== "default" || !defaults.length) return { condition: "and", conditions: [] };
    if (defaults.length === 1) return plain(defaults[0]);
    const flat = defaults.every((v) => v.config.condition === "and" || v.config.conditions.length <= 1);
    return { condition: "and", conditions: flat ? defaults.flatMap((v) => v.config.conditions) : [] };
  };
  const pick = (v: string): void => {
    set(app, {
      conditions: v === "" ? null : v === NONE ? { none: true } : v === CUSTOM ? structuredClone(own ?? customStart()) : { set: v },
    });
  };
  const may = app.mayChange(person);
  const always = !draft.ring_asleep && kind === "none";
  const body = (): TemplateResult => html`<div class="card form" data-section="asleep">
    ${always
      ? html`<div class="f" data-always>
          <div class="pn">Always ring (no conditions)</div>
          <div class="s">${draft.whenKind === "countdown" ? "New countdowns ring without asleep conditions; " : ""}switch on Ring only while asleep, or choose
            conditions below, to change that.</div>
        </div>`
      : nothing}
    <div class="f row0">
      <span class="pn">Ring only while asleep</span>
      ${toggle(draft.ring_asleep, "Ring only while asleep", (v) => set(app, { ring_asleep: v }))}
    </div>
    <div class="f s ${draft.ring_asleep || always ? "" : "warn"}" data-asleep-line>
      ${draft.ring_asleep
        ? html`${asleepNowText(app, person)} Change it in Settings, Asleep.`
        : html`${icon("info")} Off: it rings even when ${person.name} is awake.`}
    </div>
    <div class="f">
      <span class="lbl">Also only when</span>
      ${select(choice, options, pick, "Also only when")}
      ${lost ? html`<div class="s warn">${icon("info")} This set was deleted: choose another one, or Custom.</div>` : nothing}
      ${kind === "default"
        ? defaults.length
          ? defaults.map(
              (v) => html`${defaults.length > 1 ? html`<div class="s">${v.config.name}:</div>` : nothing}
                ${conditionRows(app, person, v.config, "alarm", null, actionIds, "No conditions: always true.")}`,
            )
          : html`<div class="s">${possessive(person.name)} default conditions are empty: nothing more is checked. Set them in Settings.</div>`
        : nothing}
      ${kind === "none" ? html`<div class="s">Only ${draft.ring_asleep ? "asleep" : "the time"} decides, not even ${possessive(person.name)} default conditions.</div>` : nothing}
      ${library
        ? html`${conditionRows(app, person, library.config, "alarm", null, actionIds, "No conditions: always true.")}
            <div class="s">
              ${others
                ? `${library.config.name} is used by ${plural(others, "other alarm")} too: Edit set changes ${others === 1 ? "both" : "them all"}.`
                : `Edit set changes ${library.config.name}; Custom gives this alarm its own conditions.`}
            </div>`
        : nothing}
      ${own
        ? html`${conditionRows(app, person, own, "alarm", (c) => set(app, { conditions: c }), actionIds, "No conditions yet: nothing more is checked.")}
            ${own.conditions.length
              ? naming === null || naming === undefined
                ? html`<button class="lnk" data-action="save-named-set" @click=${() => app.setUi("alarmSetName", "")}>Save as a named set</button>`
                : html`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${naming}
                      @input=${(e: Event) => app.setUi("alarmSetName", (e.target as HTMLInputElement).value)} />
                    <button class="btn" data-action="save-named-set-ok" @click=${async () => {
                      const id = await addNamedSet(app, person, naming, own);
                      if (id) {
                        set(app, { conditions: { set: id } });
                        app.setUi("alarmSetName", null);
                      }
                    }}>Save</button>
                  </div>`
              : nothing}`
        : nothing}
    </div>
    <div class="f s">${draft.ring_asleep ? "Not asleep, or a condition false," : "A condition false"} at the alarm time: it does not ring.</div>
  </div>`;
  const editable = library ?? (kind === "default" && defaults.length === 1 ? defaults[0] : undefined);
  return fold(
    app,
    draft,
    "asleep",
    "Rings only when",
    asleepSummary(person, draft),
    body,
    editable && may
      ? html`<button class="lnk" data-action="edit-set" @click=${() => openSet(app, editable.config.id)}>Edit set</button>`
      : nothing,
  );
}

// ----- save and delete -----

function changesOf(app: WakeupApp, draft: Draft): AllCommands["wakeup/alarm/update"]["changes"] {
  const event = triggerById(app, draft.trigger)?.config.kind === "event";
  const offset = draft.before ? -draft.offset : draft.offset;
  return {
    name: draft.name.trim(),
    when:
      draft.whenKind === "clock"
        ? { kind: "clock", time: `${two(draft.hour)}:${two(draft.minute)}` }
        : draft.whenKind === "countdown"
          ? { kind: "countdown", minutes: draft.minutes }
          : { kind: "trigger", trigger: draft.trigger ?? "", offset },
    // A countdown rings once (ARCHITECTURE.md "Countdown alarms"): no repeat, no days.
    repeat: draft.whenKind === "countdown" ? "once" : draft.repeat,
    days: draft.whenKind !== "countdown" && draft.repeat === "custom" ? dayNumbers(draft.days) : [],
    window: draft.whenKind === "trigger" && event ? draft.window : null,
    ring_asleep: draft.ring_asleep,
    conditions: draft.conditions,
    devices: draft.devices,
    ring_minutes: draft.ring_minutes,
    snooze: draft.snooze,
    notify_every: draft.notify_every,
    actions: draft.actions,
    sound: draft.sound,
  };
}

async function save(app: WakeupApp, person: Person, draft: Draft): Promise<void> {
  if (draft.whenKind === "trigger" && !triggerById(app, draft.trigger)) {
    app.toast("Choose a trigger first");
    return;
  }
  if (draft.whenKind === "trigger" && draft.window && draft.window.after === draft.window.before) {
    app.toast("The time window's From and Until must differ");
    return;
  }
  if (draft.devices && !draft.devices.length) {
    app.toast("Choose at least one device, or use the person's devices");
    return;
  }
  const changes = changesOf(app, draft);
  const name = changes.name ?? "";
  if (!name && draft.whenKind === "trigger") changes.name = triggerById(app, draft.trigger)?.config.label ?? "Alarm";
  if (!name && draft.whenKind === "countdown") changes.name = "Countdown"; // a countdown needs a name (#73)
  let ok: unknown;
  if (draft.id) {
    ok = await app.call("wakeup/alarm/update", { person: person.id, alarm: draft.id, changes });
  } else {
    const alarm = { ...changes, name: changes.name ?? "", when: changes.when!, enabled: true };
    ok = await app.call("wakeup/alarm/add", { person: person.id, alarm });
  }
  if (ok) {
    app.draft = null;
    app.setUi("alarmSetName", null);
    let done = draft.id ? "Alarm saved" : "Alarm added";
    if (!draft.id && draft.whenKind === "clock") done = `Alarm set for ${two(draft.hour)}:${two(draft.minute)}`;
    if (!draft.id && draft.whenKind === "countdown") done = `${changes.name || "Countdown"} started: rings at ${clock(app.now + draft.minutes * 60_000, app.zone)}`;
    app.toast(done);
  }
}

async function remove(app: WakeupApp, person: Person, draft: Draft): Promise<void> {
  if (!draft.id) return;
  const answer = await app.call("wakeup/alarm/delete", { person: person.id, alarm: draft.id });
  if (!answer) return;
  app.draft = null;
  const id = typeof answer.alarm === "string" ? answer.alarm : draft.id;
  const name = draft.name.trim() || "the alarm";
  app.undo(`Deleted ${name}`, () => void app.call("wakeup/alarm/restore", { person: person.id, alarm: id }));
}

/** The first card: name, when and repeat (always open). */
function whenCard(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  return html`<div class="card form" data-section="when">
    <div class="f">
      <label class="lbl" for="wk-name">Name</label>
      <input
        id="wk-name"
        class="in"
        .value=${draft.name}
        placeholder=${draft.whenKind === "trigger" ? (triggerById(app, draft.trigger)?.config.label ?? "Alarm") : draft.whenKind === "countdown" ? "Countdown" : "Alarm"}
        maxlength="40"
        @input=${(e: Event) => set(app, { name: (e.target as HTMLInputElement).value })}
      />
    </div>
    <div class="f">
      <span class="lbl">When</span>
      ${segments(
        [
          { value: "clock", label: "Time" },
          { value: "trigger", label: "Trigger" },
          { value: "countdown", label: "Countdown" },
        ],
        draft.whenKind,
        (v) => pickWhen(app, draft, v),
        "When",
      )}
      ${draft.whenKind === "clock" ? clockBoxes(app, draft) : nothing}
    </div>
    ${draft.whenKind === "trigger" ? whenTrigger(app, person, draft) : nothing}
    ${draft.whenKind === "countdown" ? whenCountdown(app, person, draft) : nothing}
    ${draft.whenKind === "countdown"
      ? nothing
      : html`<div class="f">
          <span class="lbl">Repeat</span>
          ${repeat(app, draft)}
          ${draft.whenKind === "trigger" ? html`<div class="s">Repeat days count the day it rings.</div>` : nothing}
        </div>`}
  </div>`;
}

/**
 * The editor's layout (RULES.md 20, P5.S7). A phone: one column, the sections folded (Q17).
 * 720 px and wider: name, when and repeat on the left, the sections open on the right; 1024 px and
 * wider: the right side in two columns (rings only when with ring and snooze; rings on with actions),
 * so an alarm with two devices and two actions fits a 1280 x 800 screen without scrolling.
 */
function editorBody(app: WakeupApp, top: TemplateResult, sections: TemplateResult[], end: TemplateResult | typeof nothing): TemplateResult {
  if (!app.cols) return html`<div class="form-wrap">${top} ${sections} ${end}</div>`;
  const right = app.desk
    ? html`<div class="ecol-r two">
        <div class="ecol">${sections[0]} ${sections[2]}</div>
        <div class="ecol">${sections[1]} ${sections[3]}</div>
      </div>`
    : html`<div class="ecol-r"><div class="ecol">${sections}</div></div>`;
  // Delete comes last in the page's order (Tab, screen readers) and sits under the first card (review 56a, 2).
  return html`<div class="ecols ${app.desk ? "desk" : ""}">
    <div class="ecol ecol-l">${top}</div>
    ${right}
    <div class="ecol ecol-end">${end}</div>
  </div>`;
}

export function renderEditor(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const cancel = (): void => {
    app.draft = null;
    app.setUi("alarmSetName", null);
  };
  const saved = draft.id ? person.alarms.find((a) => a.config.id === draft.id) : undefined;
  return html`<div
    class="app editor"
    role="dialog"
    aria-label=${draft.id ? "Edit alarm" : "New alarm"}
    @keydown=${(e: KeyboardEvent) => e.key === "Escape" && !app.sheet && cancel()}
  >
    <header class="ebar">
      <button class="lnk" @click=${cancel}>Cancel</button>
      <h2>${draft.id ? "Edit alarm" : "New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${() => void save(app, person, draft)}>Save</button>
    </header>
    ${editorBody(
      app,
      html`${saved?.error ? html`<div class="hint warnbox">${saved.error}</div>` : nothing} ${whenCard(app, person, draft)}`,
      [
        ringsOnlyWhen(app, person, draft),
        fold(app, draft, "devices", "Rings on", devicesSummary(app, person, draft), () => ringsOn(app, person, draft)),
        fold(app, draft, "ring", "Ring and snooze", ringSummary(person, draft), () => ringAndSnooze(app, person, draft)),
        fold(app, draft, "actions", "Actions", entriesSummary(person, draft), () => renderEntries(app, person, draft), entriesRight(app, person, draft)),
      ],
      draft.id
        ? html`<button class="danger" data-action="delete" @click=${() => void remove(app, person, draft)}>${icon("trash")} Delete alarm</button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`
        : nothing,
    )}
  </div>`;
}
