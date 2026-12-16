/** Small building blocks shared by the screens: toggles, avatars, steppers, segmented pickers. */
import { html, nothing, type TemplateResult } from "lit";
import { icon } from "./icons";

/** A switch: a button with role switch (46 x 28, touch area 44 high). */
export function toggle(
  on: boolean,
  label: string,
  change: (value: boolean) => void,
  disabled = false,
): TemplateResult {
  return html`<button
    class="tg ${on ? "on" : ""}"
    role="switch"
    aria-checked=${on ? "true" : "false"}
    aria-label=${label}
    ?disabled=${disabled}
    @click=${(e: Event) => {
      e.stopPropagation();
      change(!on);
    }}
  >
    <i></i>
  </button>`;
}

/** A round avatar: the person's picture, else the first letter. */
export function avatar(name: string, picture: string | null, big = false): TemplateResult {
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  return html`<span class="av ${big ? "big" : ""}" aria-hidden="true"
    >${picture ? html`<img src=${picture} alt="" />` : letter}</span
  >`;
}

/** Minus, value, plus; keeps the value within min..max. */
export function stepper(
  value: number,
  label: string,
  min: number,
  max: number,
  step: number,
  change: (value: number) => void,
  unit = "",
): TemplateResult {
  const set = (v: number): void => change(Math.min(max, Math.max(min, v)));
  return html`<div class="stepper" role="group" aria-label=${label}>
    <button class="ib" aria-label="Less" ?disabled=${value <= min} @click=${() => set(value - step)}>
      ${icon("minus")}
    </button>
    <span class="sv num" aria-live="polite">${value}${unit ? html`<small>${unit}</small>` : nothing}</span>
    <button class="ib" aria-label="More" ?disabled=${value >= max} @click=${() => set(value + step)}>
      ${icon("plus")}
    </button>
  </div>`;
}

/** A segmented picker (radio group of buttons). */
export function segments<T extends string>(
  options: { value: T; label: string; disabled?: boolean }[],
  current: T | null,
  pick: (value: T) => void,
  label: string,
): TemplateResult {
  return html`<div class="segpick" role="radiogroup" aria-label=${label}>
    ${options.map(
      (o) =>
        html`<button
          role="radio"
          class=${o.value === current ? "on" : ""}
          aria-checked=${o.value === current ? "true" : "false"}
          ?disabled=${o.disabled ?? false}
          @click=${() => pick(o.value)}
        >
          ${o.label}
        </button>`,
    )}
  </div>`;
}

/** A section label with an optional link area on the right. */
// Sections folded on this device (v0.6.2, the owner: sections fold on a phone), kept across visits.
const FOLDED_KEY = "wakeup-folded-sections";
const folded: Set<string> = (() => {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(FOLDED_KEY) ?? "[]") as string[]);
  } catch {
    return new Set<string>();
  }
})();

/** The view sets this on each render: sections fold only on a phone (no `cols`). */
let foldingOn = true;
export function setFolding(on: boolean): void {
  foldingOn = on;
}

/** A card that says an alarm is off (a held alarm, a missing trigger) never folds away (review 65b, 1). */
const WARNS = ".warn, .mrow, .warnbox";

/**
 * A section title; followed by a card it is that card's header, and on a phone a tap folds the card.
 * `key`: a stable name for the fold (tab and id), never the shown text, which changes with a place or
 * a person (review 65b, 2); without one, the title.
 */
export function section(title: string, right: TemplateResult | typeof nothing = nothing, key = title): TemplateResult {
  if (!foldingOn) return html`<div class="sec"><h3>${title}</h3>${right}</div>`;
  const closed = folded.has(key);
  const flip = (e: Event): void => {
    const button = e.currentTarget as HTMLElement;
    const head = button.closest(".sec");
    const card = head?.nextElementSibling;
    // Nothing to fold (no card follows, or it holds a warning): the tap changes nothing.
    if (!card?.classList.contains("card") || card.querySelector(WARNS)) return;
    const now = !folded.has(key);
    if (now) folded.add(key);
    else folded.delete(key);
    try {
      localStorage.setItem(FOLDED_KEY, JSON.stringify([...folded]));
    } catch {
      // private mode: folding still works until the page reloads
    }
    head?.classList.toggle("closed", now);
    button.setAttribute("aria-expanded", now ? "false" : "true");
  };
  return html`<div class="sec ${closed ? "closed" : ""}">
    <h3 class="sech"><button class="secfold" aria-expanded=${closed ? "false" : "true"} @click=${flip}>${title}${icon("down")}</button></h3>
    ${right}
  </div>`;
}

/** A native select with the view's look. */
export function select(
  value: string,
  options: { value: string; label: string }[],
  change: (value: string) => void,
  label: string,
  disabled = false,
): TemplateResult {
  return html`<div class="selwrap">
    <select
      aria-label=${label}
      ?disabled=${disabled}
      @change=${(e: Event) => change((e.target as HTMLSelectElement).value)}
    >
      ${options.map((o) => html`<option value=${o.value} ?selected=${o.value === value}>${o.label}</option>`)}
    </select>
    ${icon("down")}
  </div>`;
}

const DRAG_STEP_PX = 24;
// The wheel (v0.6.2): one step per mouse notch, or per this many pixels of a trackpad's small scrolls.
const WHEEL_STEP_PX = 50;
const wheelAcc = { key: "", sum: 0 };

/** A click on an arrow keeps the keyboard where it was (the arrow keys still move the box). */
function keepFocus(e: Event): void {
  e.preventDefault();
}

/** Home Assistant's haptic event: the Companion app gives a tick (iPhone and Android); a browser ignores it. */
export function haptic(from: EventTarget | null, kind: "selection" | "light" = "selection"): void {
  from?.dispatchEvent(new CustomEvent("haptic", { detail: kind, bubbles: true, composed: true }));
}
const TYPE_PAUSE_MS = 1500;
const drag: { key: string | null; startY: number; startValue: number } = { key: null, startY: 0, startValue: 0 };
const typing = { key: "", text: "", at: 0 };

function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** Two digits: 7 -> "07". */
function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * One number box (hours 0..23 or minutes 0..59): a spinbutton that shows only its own value (#42);
 * swipe, the wheel, arrow keys and typed digits change it. `small` is the 28 px box of time windows.
 */
export function numBox(value: number, size: number, label: string, change: (value: number) => void, small = false): TemplateResult {
  const set = (v: number, from: EventTarget | null = null): void => {
    const next = wrap(v, size);
    if (next !== value && from) haptic(from);
    change(next);
  };
  const keys = (e: KeyboardEvent): void => {
    const big = size === 60 ? 5 : 3;
    const moves: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: big, PageDown: -big };
    if (e.key in moves) {
      e.preventDefault();
      set(value + moves[e.key]);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      set(e.key === "Home" ? 0 : size - 1);
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      const fresh = typing.key !== label || Date.now() - typing.at > TYPE_PAUSE_MS;
      typing.text = fresh ? e.key : (typing.text + e.key).slice(-2);
      typing.key = label;
      typing.at = Date.now();
      const n = parseInt(typing.text, 10);
      if (n < size) set(n);
    }
  };
  const down = (e: PointerEvent): void => {
    drag.key = label;
    drag.startY = e.clientY;
    drag.startValue = value;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent): void => {
    if (drag.key !== label) return;
    const next = wrap(drag.startValue + Math.round((drag.startY - e.clientY) / DRAG_STEP_PX), size);
    if (next !== value) {
      haptic(e.currentTarget);
      change(next);
    }
  };
  const up = (): void => {
    drag.key = null;
  };
  const wheel = (e: WheelEvent): void => {
    e.preventDefault();
    // A line-based wheel (deltaMode 1) or a notch of 50 px or more is one step; small trackpad
    // scrolls add up first, so a light swipe does not spin through the hours (v0.6.2).
    if (!e.deltaY) return;
    // A notched mouse wheel (Chrome, Safari: wheelDeltaY in steps of 120) is one step per notch,
    // however small its pixel delta (macOS); otherwise small scrolls add up (review 65b, 5).
    const notch = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
    const notched = typeof notch === "number" && notch !== 0 && notch % 120 === 0;
    const px = notched || e.deltaMode !== 0 ? Math.sign(e.deltaY) * WHEEL_STEP_PX : e.deltaY;
    if (wheelAcc.key !== label || Math.sign(wheelAcc.sum) === -Math.sign(px)) wheelAcc.sum = 0;
    wheelAcc.key = label;
    wheelAcc.sum += px;
    if (Math.abs(wheelAcc.sum) < WHEEL_STEP_PX) return;
    const step = wheelAcc.sum < 0 ? 1 : -1;
    wheelAcc.sum = 0;
    set(value + step, e.currentTarget);
  };
  const box = html`<span
    class="tbox num ${small ? "sm" : ""}"
    role="spinbutton"
    tabindex="0"
    aria-label=${label}
    aria-valuemin="0"
    aria-valuemax=${size - 1}
    aria-valuenow=${value}
    aria-valuetext=${pad(value)}
    @keydown=${keys}
    @pointerdown=${down}
    @pointermove=${move}
    @pointerup=${up}
    @pointercancel=${up}
    @wheel=${wheel}
    >${pad(value)}</span
  >`;
  if (small) return box;
  // Arrows above and below (v0.6.2, as the Windows clock): shown only with a mouse or trackpad.
  return html`<span class="tcol">
    <button class="tarrow" tabindex="-1" aria-hidden="true" @mousedown=${keepFocus} @click=${(e: Event) => set(value + 1, e.currentTarget)}>
      ${icon("up")}
    </button>
    ${box}
    <button class="tarrow" tabindex="-1" aria-hidden="true" @mousedown=${keepFocus} @click=${(e: Event) => set(value - 1, e.currentTarget)}>
      ${icon("down")}
    </button>
  </span>`;
}

/** "HH:MM" as hour and minute numbers (a bad value reads 00:00). */
export function parseHhmm(value: string): [number, number] {
  const m = /^(\d{1,2}):(\d{2})/.exec(value ?? "");
  if (!m) return [0, 0];
  return [Math.min(23, parseInt(m[1], 10)), Math.min(59, parseInt(m[2], 10))];
}

/**
 * A 24-hour time as two small number boxes on a labelled row (DESIGN.md v0.4 17): never the
 * browser's time field, which shows 12 hours in some languages and is too wide at 320 px.
 */
export function timeRow(label: string, value: string, change: (value: string) => void): TemplateResult {
  const [h, m] = parseHhmm(value);
  return html`<div class="trow24" role="group" aria-label=${label}>
    <span class="lbl">${label}</span>
    <span class="tboxes sm">
      ${numBox(h, 24, `${label}, hour`, (v) => change(`${pad(v)}:${pad(m)}`), true)}<span class="tsep sm num" aria-hidden="true">:</span>${numBox(
        m,
        60,
        `${label}, minute`,
        (v) => change(`${pad(h)}:${pad(v)}`),
        true,
      )}
    </span>
  </div>`;
}
