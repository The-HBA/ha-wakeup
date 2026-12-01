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
export function section(title: string, right: TemplateResult | typeof nothing = nothing): TemplateResult {
  return html`<div class="sec"><h3>${title}</h3>${right}</div>`;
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
