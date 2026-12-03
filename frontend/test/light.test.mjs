// Light actions as the view shows them (actions.py light_takes, snapshot.py action_summary).
// Run: npm test (Node 24 strips the types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { colourMode, hexToRgb, kelvinCss, lightTakes, lightNote, rgbToHex, KELVIN_MIN, KELVIN_MAX } from "../src/light.ts";

test("a light takes what its supported_color_modes allow, as the back end judges", () => {
  assert.deepEqual(lightTakes({ supported_color_modes: ["color_temp", "hs"] }), { kelvin: true, colour: true });
  assert.deepEqual(lightTakes({ supported_color_modes: ["xy"] }), { kelvin: true, colour: true });
  assert.deepEqual(lightTakes({ supported_color_modes: ["color_temp"] }), { kelvin: true, colour: false });
  assert.deepEqual(lightTakes({ supported_color_modes: ["brightness"] }), { kelvin: false, colour: false });
  assert.equal(lightTakes({}), null);
  assert.equal(lightTakes(undefined), null);
});

test("the note says what a light cannot take", () => {
  assert.equal(lightNote("Hall light", { kelvin: true, colour: false }, "colour"), "Hall light has no colour, only white: it gets the brightness and the temperature.");
  assert.equal(lightNote("Desk lamp", { kelvin: false, colour: false }, "temperature"), "Desk lamp only dims: it gets the brightness only.");
  assert.equal(lightNote("Desk lamp", { kelvin: false, colour: false }, "none"), "Desk lamp only dims: it takes no temperature or colour.");
  assert.equal(lightNote("Hall light", { kelvin: true, colour: false }, "temperature"), "Hall light has white only, no colour.");
  assert.equal(lightNote("Lamp", null, "colour"), null);
  assert.equal(lightNote("Lamp", { kelvin: true, colour: true }, "colour"), null);
});

test("hex and rgb convert both ways; a bad hex is null", () => {
  assert.deepEqual(hexToRgb("#ff9500"), [255, 149, 0]);
  assert.deepEqual(hexToRgb("FF9500"), [255, 149, 0]);
  assert.equal(hexToRgb("#ff95"), null);
  assert.equal(hexToRgb("orange"), null);
  assert.equal(rgbToHex([255, 149, 0]), "#FF9500");
});

test("the colour mode follows the action's fields", () => {
  assert.equal(colourMode({ color_temp_kelvin: 3000 }), "temperature");
  assert.equal(colourMode({ rgb_color: [1, 2, 3] }), "colour");
  assert.equal(colourMode({}), "none");
});

test("kelvin swatches run from warm to cool within 2000 to 6500", () => {
  assert.equal(KELVIN_MIN, 2000);
  assert.equal(KELVIN_MAX, 6500);
  assert.match(kelvinCss(2000), /^rgb\(255, \d+, \d+\)$/);
  const blue = (k) => Number(kelvinCss(k).split(",")[2].replace(")", ""));
  assert.ok(blue(2000) < blue(4000) && blue(4000) < blue(6500));
});
