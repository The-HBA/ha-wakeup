/**
 * The token block (DESIGN.md "Tokens"): the only place with colour and size literals.
 *
 * Mode auto uses Home Assistant's theme variables with the table's light or dark values as
 * fallbacks; modes light and dark use the table's values. The accent comes from the appearance
 * ("theme" follows --primary-color; a hex colour gets black or white text by contrast).
 */
import { css, unsafeCSS, type CSSResult } from "lit";
import type { Appearance } from "./types";

/** DESIGN.md's token table: name, Home Assistant variable (auto), light value, dark value. */
const TABLE: [string, string | null, string, string][] = [
  ["--wk-bg", "--primary-background-color", "#f4f5f7", "#111111"],
  ["--wk-surface", "--card-background-color", "#ffffff", "#1c1c1c"],
  ["--wk-surface-2", "--secondary-background-color", "#eef1f4", "#2a2a2a"],
  ["--wk-text", "--primary-text-color", "#141414", "#e1e1e1"],
  ["--wk-text-2", "--secondary-text-color", "#646a73", "#9b9b9b"],
  ["--wk-off", "--disabled-color", "#c7ccd3", "#4a4a4a"],
  ["--wk-divider", "--divider-color", "#e3e6ea", "#2c2c2c"],
  ["--wk-danger", "--error-color", "#db4437", "#ef5350"],
  ["--wk-radius", "--ha-card-border-radius", "12px", "12px"],
  [
    "--wk-shadow",
    "--ha-card-box-shadow",
    "0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea",
    "0 0 0 1px #2c2c2c",
  ],
  // Not in Home Assistant's theme: the toggle knob (lighter grey when off in dark, as the mockup).
  ["--wk-knob-off", null, "#ffffff", "#e1e1e1"],
  ["--wk-scrim", null, "rgba(0,0,0,.45)", "rgba(0,0,0,.6)"],
  ["--wk-elevation", null, "0 4px 18px rgba(0,0,0,.18)", "0 4px 18px rgba(0,0,0,.6)"],
];

/** The default accent of the table (Home Assistant's default primary colour). */
const DEFAULT_ACCENT = "#03a9f4";
const WHITE = "#ffffff";
const BLACK = "#000000";

function block(scheme: "light" | "dark", auto: boolean): string {
  return TABLE.map(([name, ha, light, dark]) => {
    const value = scheme === "light" ? light : dark;
    return `${name}: ${auto && ha ? `var(${ha}, ${value})` : value};`;
  }).join("\n");
}

/** Values that are the same in every mode: the accent, the font, and every size. */
const FIXED = `
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${DEFAULT_ACCENT}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${WHITE}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${BLACK}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${WHITE};
  --wk-hover: color-mix(in srgb, var(--wk-text) 6%, transparent);
  --wk-num-weight: 500;
  --wk-font-auto: var(--ha-font-family-body, Roboto, "Noto Sans", sans-serif);
  --wk-font-fixed: Roboto, "Noto Sans", sans-serif;

  --wk-fs-alarm: 40px;
  --wk-fs-prayer: 28px;
  --wk-fs-next: 40px;
  --wk-fs-ring: 118px;
  --wk-fs-ring-bed: 190px;
  --wk-fs-ring-card: 64px;
  --wk-fs-clock-bed: 150px;
  --wk-fs-ring-btn: 26px;
  --wk-fs-ring-top: 17px;
  --wk-fs-title: 20px;
  --wk-fs-setup: 24px;
  --wk-fs-sheet: 18px;
  --wk-fs-big: 18px;
  --wk-fs-name: 15px;
  --wk-fs-body: 14px;
  --wk-fs-2: 13px;
  --wk-fs-xs: 12px;

  --wk-h-snooze: 150px;
  --wk-h-snooze-bed: 250px;
  --wk-h-stop: 76px;
  --wk-h-stop-bed: 110px;
  --wk-h-snooze-card: 110px;
  --wk-h-stop-card: 60px;
  --wk-ring-btns-bed: 340px;
  --wk-toggle-w: 46px;
  --wk-toggle-h: 28px;
  --wk-knob-size: 22px;
  --wk-knob-gap: 3px;
  --wk-tab-h: 44px;
  --wk-touch: 44px;
  --wk-chip-h: 32px;
  --wk-day: 36px;
  --wk-av: 30px;
  --wk-av-big: 44px;
  --wk-icon-box: 40px;
  --wk-play: 36px;
  --wk-swatch: 40px;
  --wk-slider-h: 6px;
  --wk-slider-knob: 22px;
  --wk-grab-w: 40px;
  --wk-grab-h: 5px;
  --wk-icon: 20px;
  --wk-icon-s: 16px;

  --wk-s1: 4px;
  --wk-s2: 8px;
  --wk-s3: 12px;
  --wk-s4: 16px;
  --wk-s5: 24px;
  --wk-s6: 32px;
  --wk-s7: 48px;
  --wk-hair: 1px;
  --wk-line: 2px;
  --wk-ring-outline: 3px;
  --wk-radius-s: 10px;
  --wk-radius-l: 22px;
  --wk-pill: 999px;
  --wk-content-max: 760px;
  /* Big screens (P5.S7): the content column grows to this; sheets become dialogs centred on the
     view's own box, which the element measures (--wk-view-l, --wk-view-w; the window until then). */
  --wk-content-wide: 1200px;
  --wk-view-l: 0px;
  --wk-view-w: 100vw;
  --wk-dlg-w: min(var(--wk-form-max), calc(var(--wk-view-w) - var(--wk-s5) * 2));
  --wk-snack-w: min(var(--wk-snack-max), calc(var(--wk-view-w) - var(--wk-s4) * 2));
  --wk-dlg-max-h: calc(100dvh - var(--wk-s7) * 2);
  --wk-form-max: 560px;
  --wk-bed-left: 430px;
  --wk-help-indent: 64px;
  --wk-snack-max: 480px;
  --wk-input-min: 120px;
  --wk-sheet-max-h: 85vh;
  /* Home Assistant pads a custom panel by the safe-area insets (ha-panel-custom, HA 2026.10): the
     panel plus that padding must be exactly the screen, or the page scrolls under the iPhone status
     bar (found in WebKit at 390 x 844, P3.S6). */
  --wk-full-h: calc(100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
  --wk-fs-row: 28px;
  --wk-fs-box: 64px;
  --wk-fs-tab: 13px;
  --wk-fs-tab-tight: 12px;
  --wk-box-w: 96px;
  --wk-box-h: 84px;
  /* The small number boxes of time windows (DESIGN.md v0.4 17): 28 px numbers. */
  --wk-box-s-w: 56px;
  --wk-box-s-h: 48px;
  --wk-pick-max-h: 264px;
  /* Bedside on a narrower screen (a panel beside the sidebar): columns and numbers shrink. */
  --wk-ring-btns-share: 38%;
  --wk-ring-time-fit: calc((66cqw - 96px) / 2.6);
  --wk-bed-left-share: 56%;
  --wk-clock-fit: 38cqw;
  --wk-caps: 0.04em;
  --wk-caps-wide: 0.06em;
  --wk-z-sheet: 10;
  --wk-su-bar-h: 4px;
  --wk-su-dim: 0.35;
  --wk-su-card-top: 248px;
  --wk-z-ring: 20;
  --wk-z-snack: 30;
  --wk-ring-z-fixed: 9;
`;

/** The token block, set on :host by the scheme and mode attributes the element reflects. */
export const tokens: CSSResult = css`
  :host {
    ${unsafeCSS(FIXED)}
    ${unsafeCSS(block("light", true))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${unsafeCSS(block("dark", true))}
  }
  :host([fixed][scheme="light"]) {
    ${unsafeCSS(block("light", false))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${unsafeCSS(block("dark", false))}
    --wk-font: var(--wk-font-fixed);
  }
`;

/** The colour swatches of "Look of the view" (DESIGN.md screen 7); "theme" first. */
export const SWATCHES: { label: string; accent: string; color: string }[] = [
  { label: "Theme", accent: "theme", color: `var(--primary-color, ${DEFAULT_ACCENT})` },
  { label: "Orange", accent: "#ff9f0a", color: "#ff9f0a" },
  { label: "Green", accent: "#34c759", color: "#34c759" },
  { label: "Teal", accent: "#30b0c7", color: "#30b0c7" },
  { label: "Purple", accent: "#af52de", color: "#af52de" },
  { label: "Pink", accent: "#ff375f", color: "#ff375f" },
  { label: "Red", accent: "#ff453a", color: "#ff453a" },
  { label: "Amber", accent: "#ffcc00", color: "#ffcc00" },
];

export const HEX = /^#[0-9a-fA-F]{6}$/;

/** Relative luminance (WCAG) of a #rrggbb colour. */
function luminance(hex: string): number {
  const channel = (i: number): number => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Black or white, whichever reads better on the colour. */
export function textOn(hex: string): string {
  const l = luminance(hex);
  return (1.05 / (l + 0.05)) >= ((l + 0.05) / 0.05) ? WHITE : BLACK;
}

/** Inline custom properties for the chosen accent ("" for the theme colour). */
export function accentStyle(appearance: Appearance): string {
  const accent = appearance.accent;
  if (!HEX.test(accent)) return "";
  const text = textOn(accent);
  const snooze = text === WHITE ? `color-mix(in srgb, ${accent} 72%, ${BLACK})` : accent;
  return `--wk-chosen-accent: ${accent}; --wk-chosen-accent-text: ${text}; --wk-chosen-snooze-text: ${snooze};`;
}

/** The custom colour shown in the hex field when the theme colour is chosen. */
export const DEFAULT_HEX = DEFAULT_ACCENT;
