/**
 * The alarm editor (DESIGN.md v0.3 8): a full screen that scrolls down only. Name; When (a clock
 * time in two boxes, or a trigger with an offset); Repeat; Asleep when; Rings on (each device with
 * a sound); Ring and snooze; Actions; Delete (with Undo). No On row: each alarm has its toggle in
 * the list (#42). `null` fields use the person's default and show it with "Default" (Q3).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { Draft, WakeupApp } from "../app";
import type { AlarmActionEntry, AlarmDevice, AllCommands, Device, Person, Repeat, RingMinutes, TriggerView, Weekday } from "../types";
import {
  clock,
  dayNames,
  dayNumbers,
  daysOf,
  dayWord,
  listWords,
  longWeekday,
  minutesText,
  possessive,
  REPEATS,
  soundLabel,
  two,
  WEEK,
} from "../format";
import { icon } from "../icons";
import { numBox, section, segments, select, stepper, timeRow, toggle } from "../ui";
import { conditionRows, resolveConditions } from "./conditions";
import { actionIcon, actionTime, resolveTrigger, triggerById, triggers } from "../words";
import type { PickItem } from "../entity-picker";
import { whenText } from "../format";
import { ALEXA_SOUNDS, alexaLabel, isAlexaSound } from "./devices";

const OFFSET_MAX = 720;
const DURATIONS: RingMinutes[] = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, "indefinite"];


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
      repeat: "once",
      days: [],
      window: null,
      conditions: null,
      devices: null,
      ring_minutes: null,
      snooze: null,
      actions: [],
      sound: "random",
      enabled: true,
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
    repeat: alarm.repeat,
    days: alarm.repeat === "custom" ? dayNames(c.days) : [],
    window: c.window,
    conditions: c.conditions,
    devices: c.devices,
    ring_minutes: c.ring_minutes,
    snooze: c.snooze,
    actions: c.actions.map((a) => ({ ...a })),
    sound: alarm.sound,
    enabled: alarm.enabled,
  };
}

// ----- the time: two boxes, no neighbour numbers (#42) -----

function clockBoxes(app: WakeupApp, draft: Draft): TemplateResult {
  return html`<div class="tboxes" role="group" aria-label="Time">
      ${numBox(draft.hour, 24, "Hour", (v) => set(app, { hour: v }))}<span class="tsep num" aria-hidden="true">:</span>${numBox(
        draft.minute,
        60,
        "Minute",
        (v) => set(app, { minute: v }),
      )}
    </div>
    <div class="s c">Swipe up or down, or use the arrow keys, to change it.</div>`;
}

// ----- when: a trigger and its offset (DESIGN.md v0.4 12) -----

/** "Rings at 04:21 tomorrow, Thursday (Fajr 04:41 − 20 min)." from the trigger the place rule gives. */
function preview(app: WakeupApp, person: Person, draft: Draft): TemplateResult | typeof nothing {
  const { trigger, held } = resolveTrigger(app, person, draft.trigger);
  if (held) return nothing;
  if (!trigger) return nothing;
  if (trigger.config.kind === "event") {
    return html`<div class="s">Rings ${draft.offset ? `${minutesText(draft.offset)} after` : "when"} ${trigger.name} happens; its time is not known ahead.</div>`;
  }
  if (!trigger.next) return html`<div class="s warn">${trigger.name} has no time now${trigger.error ? `: ${trigger.error}` : ""}.</div>`;
  const offset = draft.before ? -draft.offset : draft.offset;
  const saved = draft.id ? person.alarms.find((a) => a.config.id === draft.id) : undefined;
  const same = saved && saved.config.when.kind === "trigger" && saved.config.when.trigger === draft.trigger && saved.offset === offset;
  let ms = same && saved.next ? Date.parse(saved.next) : Date.parse(trigger.next) + offset * 60_000;
  while (ms < app.now) ms += 86_400_000;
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

// ----- repeat -----

function fromDays(days: Weekday[]): { repeat: Repeat; days: Weekday[] } {
  if (!days.length) return { repeat: "once", days: [] };
  const chosen = new Set(days);
  const preset = REPEATS.find((r) => r.days.length === chosen.size && r.days.every((d) => chosen.has(d)));
  return preset ? { repeat: preset.repeat, days: [] } : { repeat: "custom", days };
}

function repeat(app: WakeupApp, draft: Draft): TemplateResult {
  const days = new Set(daysOf(draft.repeat, draft.days));
  return html`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...REPEATS, { repeat: "custom" as Repeat, label: "Custom", days: [] }].map(
        (r) =>
          html`<button
            class="rep ${draft.repeat === r.repeat ? "on" : ""}"
            role="radio"
            aria-checked=${draft.repeat === r.repeat ? "true" : "false"}
            @click=${() =>
              set(app, r.repeat === "custom" ? { repeat: "custom", days: daysOf(draft.repeat, draft.days) } : { repeat: r.repeat, days: [] })}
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
              set(app, fromDays(WEEK.map((x) => x.day).filter((d) => next.has(d))));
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

function soundChoices(app: WakeupApp, d: Device): { value: string; label: string }[] | null {
  const usual = usualSound(app, d);
  const empty = { value: "", label: usual ? `Device's usual sound (${usual})` : "Device's usual sound" };
  if (isAlexaSound(d)) return [empty, ...ALEXA_SOUNDS.map((s) => ({ value: s.id, label: s.label }))];
  const way = d.config.way;
  const plays = way === "media" || way === "script" || (way === "phone" && d.os !== "android");
  if (!plays) return null;
  const hub = app.snapshot?.hub;
  return [empty, { value: "random", label: "Random" }, ...(hub?.sounds ?? []).map((s) => ({ value: s, label: soundLabel(s) }))];
}

/** Rings on (DESIGN.md v0.4 13): each device's name on its own line, its sound select below it. */
function ringsOn(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  if (!person.devices.length) {
    return html`<div class="card pad s">No ring device chosen: this alarm rings ${possessive(person.name)} Companion phones.</div>`;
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
  return html`<div class="card form">
    ${person.devices.map((d) => {
      const pick = chosen.find((c) => c.device === d.id);
      const sounds = soundChoices(app, d);
      return html`<div class="f devpick ${pick ? "" : "off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${pick ? "true" : "false"}
            aria-label="${d.label} rings for this alarm"
            @click=${() => toggleDevice(d, !pick)}
          >
            ${icon(pick ? "check" : "box", pick ? "acc" : "")}<span class="pn">${d.label}</span>
          </button>
          ${pick ? nothing : html`<span class="s">not for this alarm</span>`}
        </div>
        ${pick
          ? sounds
            ? select(
                pick.sound ?? "",
                pick.sound && !sounds.some((s) => s.value === pick.sound)
                  ? [...sounds, { value: pick.sound, label: `${soundLabel(pick.sound)} (missing)` }]
                  : sounds,
                (v) => set(app, { devices: chosen.map((c) => (c.device === d.id ? { ...c, sound: v || null } : c)) }),
                `Sound on ${d.label}`,
              )
            : html`<span class="s">Plays the sound set on the device.</span>`
          : nothing}
        ${pick && sounds && !pick.sound && usualSound(app, d)
          ? html`<span class="s">Plays ${usualSound(app, d)}, the sound set for ${d.label} in Devices.</span>`
          : nothing}
      </div>`;
    })}
    <div class="f s">
      ${summary}
      ${usingDefault
        ? html`<span class="tag">Default</span> ${possessive(person.name)} devices that are on.`
        : html`<button class="lnk inl" @click=${() => set(app, { devices: null })}>Use ${possessive(person.name)} devices</button>`}
    </div>
  </div>`;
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
  const hub = app.snapshot?.hub;
  const typed = new Set(hub?.typed ?? []);
  const sounds = [
    { value: "random", label: "Random" },
    ...(hub?.sounds ?? []).map((s) => ({ value: s, label: typed.has(s) ? `${s} (on the phones)` : soundLabel(s) })),
  ];
  if (!sounds.some((s) => s.value === draft.sound)) sounds.push({ value: draft.sound, label: `${soundLabel(draft.sound)} (missing)` });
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
    <div class="f row0">
      <span class="pn">Sound</span>
      ${select(draft.sound, sounds, (v) => set(app, { sound: v }), "Sound")}
    </div>
    <div class="f s">Devices given their own sound above keep it.</div>
  </div>`;
}

// ----- actions -----

function actions(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const open = app.ui.alarmAction as string | null;
  const rows = draft.actions
    .map((a) => ({ a, view: person.actions.find((x) => x.config.id === a.action) }))
    .filter((r) => r.view);
  const setOne = (id: string, changes: Partial<AlarmActionEntry>): void =>
    set(app, { actions: draft.actions.map((a) => (a.action === id ? { ...a, ...changes } : a)) });
  const usual = person.actions.filter((a) => app.val(`action_on:${a.config.id}`, a.on));
  return html`${section(
      "Actions",
      person.actions.length
        ? html`<button class="lnk" data-action="add-alarm-action" @click=${() => (app.sheet = "pick-action")}>+ Add action</button>`
        : nothing,
    )}
    <div class="card">
      ${rows.map(({ a, view }) => {
        const config = view!.config;
        const offset = a.offset;
        const when = a.when ?? (offset > 0 ? "always" : "asleep");
        const expanded = open === a.action;
        return html`<button
            class="row rowbtn arow"
            aria-expanded=${expanded ? "true" : "false"}
            @click=${() => app.setUi("alarmAction", expanded ? null : a.action)}
          >
            ${icon(actionIcon(config), "acc")}
            <span class="pn grow">${config.name}</span>
            <span class="s">${actionTime(offset)}</span>
          </button>
          ${expanded
            ? html`<div class="exp inline wrap">
                ${stepper(Math.abs(offset), `${config.name}: minutes`, 0, OFFSET_MAX, 5, (v) => setOne(a.action, { offset: offset < 0 ? -v : v }), "min")}
                ${segments(
                  [
                    { value: "before", label: "Before" },
                    { value: "after", label: "After" },
                  ],
                  offset < 0 ? "before" : "after",
                  (v) => setOne(a.action, { offset: v === "before" ? -Math.abs(offset) : Math.abs(offset) }),
                  "Before or after the alarm",
                )}
                <span class="pn">Only when asleep</span>
                ${toggle(when === "asleep", `${config.name}: only when asleep`, (v) => setOne(a.action, { when: v ? "asleep" : "always" }))}
                <span class="links">
                  <button
                    class="lnk danger-text"
                    @click=${() => {
                      app.setUi("alarmAction", null);
                      set(app, { actions: draft.actions.filter((x) => x.action !== a.action) });
                    }}
                  >
                    Remove from this alarm
                  </button>
                </span>
              </div>`
            : nothing}`;
      })}
      ${rows.length
        ? nothing
        : html`<div class="row s">
            ${person.actions.length
              ? html`No actions for this alarm.
                  ${usual.length
                    ? html`<button
                        class="lnk inl"
                        data-action="usual-actions"
                        @click=${() => set(app, { actions: usual.map((u) => ({ action: u.config.id, offset: 0, when: null, conditions: null })) })}
                      >
                        Add the usual actions (${usual.length})
                      </button>`
                    : nothing}`
              : "No actions yet: add them in Actions (lights, covers, heating)."}
          </div>`}
    </div>`;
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
        : { kind: "trigger", trigger: draft.trigger ?? "", offset },
    repeat: draft.repeat,
    days: draft.repeat === "custom" ? dayNumbers(draft.days) : [],
    window: draft.whenKind === "trigger" && event ? draft.window : null,
    conditions: draft.conditions,
    devices: draft.devices,
    ring_minutes: draft.ring_minutes,
    snooze: draft.snooze,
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
  let ok: unknown;
  if (draft.id) {
    ok = await app.call("wakeup/alarm/update", { person: person.id, alarm: draft.id, changes });
  } else {
    const alarm = { ...changes, name: changes.name ?? "", when: changes.when!, enabled: true };
    ok = await app.call("wakeup/alarm/add", { person: person.id, alarm });
  }
  if (ok) {
    app.draft = null;
    app.setUi("alarmAction", null);
    app.toast(draft.id ? "Alarm saved" : draft.whenKind === "clock" ? `Alarm set for ${two(draft.hour)}:${two(draft.minute)}` : "Alarm added");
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

export function renderEditor(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const cancel = (): void => {
    app.draft = null;
    app.setUi("alarmAction", null);
  };
  const saved = draft.id ? person.alarms.find((a) => a.config.id === draft.id) : undefined;
  const conditions = resolveConditions(person, draft.conditions);
  const ref = draft.conditions && "set" in draft.conditions ? draft.conditions.set : null;
  const library = ref ? person.condition_sets.find((v) => v.config.id === ref) : undefined;
  const actionIds = draft.actions.map((a) => a.action);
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
    <div class="form-wrap">
      ${saved?.error ? html`<div class="hint warnbox">${saved.error}</div>` : nothing}
      <div class="card form">
        <div class="f">
          <label class="lbl" for="wk-name">Name</label>
          <input
            id="wk-name"
            class="in"
            .value=${draft.name}
            placeholder=${draft.whenKind === "trigger" ? (triggerById(app, draft.trigger)?.config.label ?? "Alarm") : "Alarm"}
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
            ],
            draft.whenKind,
            (v) => set(app, { whenKind: v }),
            "When",
          )}
          ${draft.whenKind === "clock" ? clockBoxes(app, draft) : nothing}
        </div>
        ${draft.whenKind === "trigger" ? whenTrigger(app, person, draft) : nothing}
        <div class="f">
          <span class="lbl">Repeat</span>
          ${repeat(app, draft)}
          ${draft.whenKind === "trigger" ? html`<div class="s">Repeat days count the day it rings.</div>` : nothing}
        </div>
      </div>
      ${section(
        "Asleep when",
        draft.conditions === null
          ? html`<button class="lnk" data-action="customise" @click=${() => set(app, { conditions: structuredClone(resolveConditions(person, null)) })}>Customise</button>`
          : html`<button class="lnk" @click=${() => set(app, { conditions: null })}>Use ${possessive(person.name)} default</button>`,
      )}
      <div class="card pad">
        ${draft.conditions === null ? html`<div class="s">${possessive(person.name)} default:</div>` : nothing}
        ${library ? html`<div class="s">The set "${library.config.name}" (a change here makes it this alarm's own):</div>` : nothing}
        ${conditionRows(app, person, conditions, "alarm", draft.conditions === null ? null : (c) => set(app, { conditions: c }), actionIds)}
        <div class="s">Not asleep at the alarm time: it does not ring.</div>
      </div>
      ${section("Rings on")} ${ringsOn(app, person, draft)}
      ${section("Ring and snooze")} ${ringAndSnooze(app, person, draft)}
      ${actions(app, person, draft)}
      ${draft.id
        ? html`<button class="danger" data-action="delete" @click=${() => void remove(app, person, draft)}>
              ${icon("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`
        : nothing}
    </div>
  </div>`;
}
