/** The alarm editor: time wheel, name, repeat, sound, devices, on/off, delete (with Undo). */
import { html, nothing, type TemplateResult } from "lit";
import type { Draft, WakeupApp } from "../app";
import type { Commands, Person, Repeat, Weekday } from "../types";
import { daysOf, possessive, REPEATS, soundLabel, two, WEEK } from "../format";
import { icon } from "../icons";
import { select, toggle } from "../ui";

const DRAG_STEP_PX = 24;
const TYPE_PAUSE_MS = 1500;

/** Drag and typing state of the wheel; kept outside the render, which runs on every step. */
const drag: { part: string | null; startY: number; startValue: number } = { part: null, startY: 0, startValue: 0 };
const typing = { text: "", at: 0 };

function set(app: WakeupApp, changes: Partial<Draft>): void {
  if (app.draft) app.draft = { ...app.draft, ...changes };
}

/** Keep values in 0..max-1, wrapping around. */
function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** One column of the wheel (hours or minutes): keys, mouse wheel, drag, and tap on the neighbours. */
function spin(
  app: WakeupApp,
  part: "hour" | "minute",
  value: number,
  size: number,
): TemplateResult {
  const label = part === "hour" ? "Hour" : "Minute";
  const change = (v: number): void => set(app, { [part]: wrap(v, size) });
  const keys = (e: KeyboardEvent): void => {
    const big = part === "minute" ? 5 : 3;
    const moves: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: big, PageDown: -big };
    if (e.key in moves) {
      e.preventDefault();
      change(value + moves[e.key]);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      change(e.key === "Home" ? 0 : size - 1);
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      const fresh = Date.now() - typing.at > TYPE_PAUSE_MS;
      typing.text = fresh ? e.key : (typing.text + e.key).slice(-2);
      typing.at = Date.now();
      const n = parseInt(typing.text, 10);
      if (n < size) change(n);
    }
  };
  const down = (e: PointerEvent): void => {
    drag.part = part;
    drag.startY = e.clientY;
    drag.startValue = value;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent): void => {
    if (drag.part !== part) return;
    const steps = Math.round((drag.startY - e.clientY) / DRAG_STEP_PX);
    const next = wrap(drag.startValue + steps, size);
    if (next !== value) set(app, { [part]: next });
  };
  const up = (): void => {
    drag.part = null;
  };
  const wheel = (e: WheelEvent): void => {
    e.preventDefault();
    change(value + (e.deltaY < 0 ? 1 : -1));
  };
  return html`<div class="spin">
    <button class="ib spin-b" aria-label="${label} up" tabindex="-1" @click=${() => change(value + 1)}>
      ${icon("up")}
    </button>
    <span
      class="w-cur num"
      role="spinbutton"
      tabindex="0"
      data-part=${part}
      aria-label=${label}
      aria-valuemin="0"
      aria-valuemax=${size - 1}
      aria-valuenow=${value}
      aria-valuetext=${two(value)}
      @keydown=${keys}
      @pointerdown=${down}
      @pointermove=${move}
      @pointerup=${up}
      @pointercancel=${up}
      @wheel=${wheel}
      >${two(value)}</span
    >
    <button class="ib spin-b" aria-label="${label} down" tabindex="-1" @click=${() => change(value - 1)}>
      ${icon("down")}
    </button>
  </div>`;
}

function wheel(app: WakeupApp, draft: Draft): TemplateResult {
  return html`<div class="wheel" role="group" aria-label="Time">
    <button class="w-dim num" tabindex="-1" aria-hidden="true" @click=${() => set(app, { hour: wrap(draft.hour - 1, 24) })}>
      ${two(wrap(draft.hour - 1, 24))}
    </button>
    ${spin(app, "hour", draft.hour, 24)}
    <span class="w-sep num" aria-hidden="true">:</span>
    ${spin(app, "minute", draft.minute, 60)}
    <button class="w-dim num" tabindex="-1" aria-hidden="true" @click=${() => set(app, { minute: wrap(draft.minute + 1, 60) })}>
      ${two(wrap(draft.minute + 1, 60))}
    </button>
  </div>`;
}

/** The repeat that matches the days: a preset, else custom (no days: once). */
function fromDays(days: Weekday[]): { repeat: Repeat; days: Weekday[] } {
  if (!days.length) return { repeat: "once", days: [] };
  const set = new Set(days);
  const preset = REPEATS.find((r) => r.days.length === set.size && r.days.every((d) => set.has(d)));
  return preset ? { repeat: preset.repeat, days: [] } : { repeat: "custom", days };
}

async function save(app: WakeupApp, person: Person, draft: Draft): Promise<void> {
  const time = `${two(draft.hour)}:${two(draft.minute)}`;
  const fields = {
    time,
    name: draft.name.trim(),
    repeat: draft.repeat,
    days: draft.repeat === "custom" ? draft.days : [],
    sound: draft.sound,
    enabled: draft.enabled,
  };
  let ok: unknown;
  if (draft.id) {
    const changes: Commands["wakeup/alarm/update"]["changes"] = fields;
    ok = await app.call("wakeup/alarm/update", { person: person.id, alarm: draft.id, changes });
  } else {
    ok = await app.call("wakeup/alarm/add", { person: person.id, ...fields });
  }
  if (ok) {
    app.draft = null;
    app.toast(draft.id ? "Alarm saved" : `Alarm set for ${time}`);
  }
}

async function remove(app: WakeupApp, person: Person, draft: Draft): Promise<void> {
  if (!draft.id) return;
  const answer = await app.call("wakeup/alarm/delete", { person: person.id, alarm: draft.id });
  if (!answer) return;
  app.draft = null;
  const id = typeof answer.alarm === "string" ? answer.alarm : draft.id;
  const name = draft.name.trim() || `${two(draft.hour)}:${two(draft.minute)}`;
  app.undo(`Deleted ${name}`, () => void app.call("wakeup/alarm/restore", { person: person.id, alarm: id }));
}

export function renderEditor(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const days = new Set(daysOf(draft.repeat, draft.days));
  const hub = app.snapshot?.hub;
  const typed = new Set(hub?.typed ?? []);
  const sounds = [
    { value: "random", label: "Random" },
    ...(hub?.sounds ?? []).map((s) => ({
      value: s,
      label: typed.has(s) ? `${s} (on the phones)` : soundLabel(s),
    })),
  ];
  if (!sounds.some((s) => s.value === draft.sound)) {
    sounds.push({ value: draft.sound, label: `${soundLabel(draft.sound)} (missing)` });
  }
  const onCount = person.devices.filter((d) => app.val(`ring_on:${d.key}`, d.on)).length;
  const cancel = (): void => {
    app.draft = null;
  };
  return html`<div
    class="app editor"
    role="dialog"
    aria-label=${draft.id ? "Edit alarm" : "New alarm"}
    @keydown=${(e: KeyboardEvent) => e.key === "Escape" && cancel()}
  >
    <header class="ebar">
      <button class="lnk" @click=${cancel}>Cancel</button>
      <h2>${draft.id ? "Edit alarm" : "New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${() => void save(app, person, draft)}>Save</button>
    </header>
    <div class="form-wrap">
      ${wheel(app, draft)}
      <div class="card form">
        <div class="f">
          <label for="wk-name">Name</label>
          <input
            id="wk-name"
            class="in"
            .value=${draft.name}
            placeholder="Alarm"
            maxlength="40"
            @input=${(e: Event) => set(app, { name: (e.target as HTMLInputElement).value })}
          />
        </div>
        <div class="f">
          <span class="lbl" id="wk-rep">Repeat</span>
          <div class="chips" role="radiogroup" aria-labelledby="wk-rep">
            ${[...REPEATS, { repeat: "custom" as Repeat, label: "Custom", days: [] }].map(
              (r) =>
                html`<button
                  class="rep ${draft.repeat === r.repeat ? "on" : ""}"
                  role="radio"
                  aria-checked=${draft.repeat === r.repeat ? "true" : "false"}
                  @click=${() =>
                    set(
                      app,
                      r.repeat === "custom"
                        ? { repeat: "custom", days: daysOf(draft.repeat, draft.days) }
                        : { repeat: r.repeat, days: [] },
                    )}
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
          </div>
        </div>
        <div class="f">
          <span class="lbl">Sound</span>
          ${select(draft.sound, sounds, (v) => set(app, { sound: v }), "Sound")}
          <div class="s">Phones and speakers that have their own sound keep it.</div>
        </div>
        <div class="f">
          <span class="lbl">Rings on</span>
          <button
            class="in sel"
            aria-expanded=${draft.devicesOpen ? "true" : "false"}
            @click=${() => set(app, { devicesOpen: !draft.devicesOpen })}
          >
            <span
              >${person.devices.length
                ? `${possessive(person.name)} devices (${onCount} on)`
                : `${possessive(person.name)} Companion phones`}</span
            >
            ${icon(draft.devicesOpen ? "down" : "chev")}
          </button>
          ${draft.devicesOpen
            ? html`<ul class="devlist">
                  ${person.devices.map(
                    (d) =>
                      html`<li>
                        <span>${d.label}</span
                        ><span class="s">${app.val(`ring_on:${d.key}`, d.on) ? "on" : "off"}</span>
                      </li>`,
                  )}
                </ul>
                <div class="s">Devices ring for every alarm of ${person.name}; change them in Devices.</div>`
            : nothing}
        </div>
        <div class="f row0">
          <span class="lbl">On</span>
          ${toggle(draft.enabled, "Alarm on", (v) => set(app, { enabled: v }))}
        </div>
      </div>
      ${draft.id
        ? html`<button class="danger" data-action="delete" @click=${() => void remove(app, person, draft)}>
              ${icon("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`
        : nothing}
    </div>
  </div>`;
}
