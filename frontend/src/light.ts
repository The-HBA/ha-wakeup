/**
 * Light actions (ARCHITECTURE.md "Light actions"): which colour a light takes (actions.py
 * light_takes), the colour chips, hex and rgb, and the swatch of a colour temperature.
 */

export const KELVIN_MIN = 2000;
export const KELVIN_MAX = 6500;
export const KELVIN_DEFAULT = 3000;

/** Colour modes that take a colour; Home Assistant also turns a temperature into one. */
const COLOUR_MODES = new Set(["hs", "xy", "rgb", "rgbw", "rgbww"]);

export interface Takes {
  kelvin: boolean;
  colour: boolean;
}

/** What a light takes by its supported_color_modes; null: not known (Wake-up sends all). */
export function lightTakes(attributes: Record<string, unknown> | undefined): Takes | null {
  const modes = attributes?.supported_color_modes;
  if (!Array.isArray(modes) || !modes.length) return null;
  const names = modes.map(String);
  const colour = names.some((m) => COLOUR_MODES.has(m));
  return { kelvin: colour || names.includes("color_temp"), colour };
}

export type ColourMode = "none" | "temperature" | "colour";

export function colourMode(c: { color_temp_kelvin?: number | null; rgb_color?: number[] | null }): ColourMode {
  if (c.color_temp_kelvin) return "temperature";
  if (c.rgb_color) return "colour";
  return "none";
}

/** A line under the form when the chosen light lacks a colour mode; null: nothing to say. */
export function lightNote(name: string, takes: Takes | null, mode: ColourMode): string | null {
  if (!takes) return null;
  if (!takes.kelvin) return mode === "none" ? `${name} only dims: it takes no temperature or colour.` : `${name} only dims: it gets the brightness only.`;
  if (takes.colour) return null;
  return mode === "colour" ? `${name} has no colour, only white: it gets the brightness and the temperature.` : `${name} has white only, no colour.`;
}

/** The colour chips (names say the colour, RULES.md 21). */
export const COLOURS: { name: string; rgb: [number, number, number] }[] = [
  { name: "Red", rgb: [255, 59, 48] },
  { name: "Orange", rgb: [255, 149, 0] },
  { name: "Yellow", rgb: [255, 214, 10] },
  { name: "Green", rgb: [52, 199, 89] },
  { name: "Blue", rgb: [10, 132, 255] },
  { name: "Purple", rgb: [191, 90, 242] },
  { name: "Pink", rgb: [255, 100, 130] },
];

export const WHITES: { name: string; kelvin: number }[] = [
  { name: "Warm", kelvin: 2700 },
  { name: "Neutral", kelvin: 4000 },
  { name: "Daylight", kelvin: 6500 },
];

export function hexToRgb(text: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(text.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(rgb: number[]): string {
  return "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** The colour of a white at this temperature (Tanner Helland's fit), for swatches only. */
export function kelvinCss(kelvin: number): string {
  const t = kelvin / 100;
  const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const c = [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
