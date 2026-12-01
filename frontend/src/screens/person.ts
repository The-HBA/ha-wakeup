/** Person tab: ringing, switches, prayer, lights lead, test ring, and the look of the view. */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { Accent, Appearance, Mode, Person, Prayer, Settings } from "../types";
import { PRAYER_NAMES } from "../format";
import { icon } from "../icons";
import { section, segments, select, stepper, toggle } from "../ui";
import { DEFAULT_HEX, HEX, SWATCHES } from "../theme";
import { hasPrayerTimes } from "./alarms";

const DURATIONS = [
  ...Array.from({ length: 12 }, (_, i) => String((i + 1) * 5)).map((v) => ({ value: v, label: `${v} min` })),
  { value: "indefinite", label: "Indefinite" },
];

function setting<K extends keyof Settings>(app: WakeupApp, person: Person, key: K): Settings[K] {
  return app.val(key, person.settings[key]);
}

function switchRow(app: WakeupApp, person: Person, key: keyof Settings, label: string, hint = ""): TemplateResult {
  const on = setting(app, person, key) as boolean;
  return html`<div class="f row0">
    <span class="rl"><span class="pn">${label}</span>${hint ? html`<span class="s">${hint}</span>` : nothing}</span>
    ${toggle(on, label, (v) => void app.setSettings({ [key]: v }, key, v))}
  </div>`;
}

function stepRow(
  app: WakeupApp,
  person: Person,
  key: keyof Settings,
  label: string,
  min: number,
  max: number,
  step: number,
  unit: string,
): TemplateResult {
  const value = setting(app, person, key) as number;
  return html`<div class="f row0">
    <span class="pn">${label}</span>
    ${stepper(value, label, min, max, step, (v) => void app.setSettings({ [key]: v }, key, v), unit)}
  </div>`;
}

function look(app: WakeupApp): TemplateResult {
  const snap = app.snapshot;
  if (!snap) return html``;
  const admin = app.admin;
  const scope = (app.ui.scope as "home" | "me" | null) ?? (snap.appearance.me || !admin ? "me" : "home");
  const current: Appearance =
    (app.pending.appearance as Appearance | undefined) ??
    (scope === "me" ? (snap.appearance.me ?? snap.appearance.home) : snap.appearance.home);
  const apply = (accent: Accent, mode: Mode): void => {
    const next = { accent, mode };
    // Show it at once when it is what this user sees.
    if (scope === "me" || !snap.appearance.me) app.pending = { ...app.pending, appearance: next };
    void app.call("wakeup/appearance/set", { scope, accent, mode });
  };
  const custom = HEX.test(current.accent) && !SWATCHES.some((s) => s.accent === current.accent);
  const hex = HEX.test(current.accent) ? current.accent : DEFAULT_HEX;
  return html`${section("Look of the view")}
    <div class="card form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${SWATCHES.map(
            (s) =>
              html`<button
                class="sw ${s.accent === current.accent ? "on" : ""}"
                role="radio"
                aria-checked=${s.accent === current.accent ? "true" : "false"}
                @click=${() => apply(s.accent, current.mode)}
              >
                <i style="background: ${s.color}"></i><b>${s.label}</b>
              </button>`,
          )}
        </div>
        <div class="in custom ${custom ? "on" : ""}">
          <label for="wk-hex">Custom</label>
          <span class="grow"></span>
          <input
            id="wk-hex"
            class="hex num"
            .value=${hex.toUpperCase()}
            maxlength="7"
            spellcheck="false"
            aria-label="Custom colour, hex"
            @change=${(e: Event) => {
              const v = (e.target as HTMLInputElement).value.trim();
              const value = v.startsWith("#") ? v : `#${v}`;
              if (HEX.test(value)) apply(value.toLowerCase(), current.mode);
              else app.toast("Use a colour like #03A9F4");
            }}
          />
          <input
            type="color"
            class="colorpick"
            .value=${hex}
            aria-label="Pick a custom colour"
            @change=${(e: Event) => apply((e.target as HTMLInputElement).value, current.mode)}
          />
        </div>
        <div class="s">Theme follows the primary colour of your Home Assistant theme.</div>
      </div>
      <div class="f">
        <span class="lbl">Use it for</span>
        ${segments(
          [
            { value: "home", label: "Everyone (home default)", disabled: !admin },
            { value: "me", label: "Only me" },
          ],
          scope,
          (v) => app.setUi("scope", v),
          "Use it for",
        )}
        <div class="s">The home default is set by an admin; anyone can pick their own.</div>
        ${snap.appearance.me && scope === "me"
          ? html`<button
              class="lnk"
              data-action="clear-look"
              @click=${() => {
                app.pending = { ...app.pending, appearance: snap.appearance.home };
                app.setUi("scope", null);
                void app.call("wakeup/appearance/set", { scope: "me", clear: true });
              }}
            >
              Use the home's colours
            </button>`
          : nothing}
      </div>
      <div class="f">
        <span class="lbl">Mode</span>
        ${segments(
          [
            { value: "auto", label: "Auto" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ],
          current.mode,
          (v) => apply(current.accent, v),
          "Mode",
        )}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the phone or screen is dark.</div>
      </div>
    </div>
    ${section("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${toggle(true, "Preview switch", () => undefined)}
      </div>
    </div>`;
}

export function renderPerson(app: WakeupApp, person: Person): TemplateResult {
  const hub = app.snapshot?.hub;
  const cities = [{ value: "", label: "Home city" }, ...(hub?.cities ?? []).map((c) => ({ value: c.id, label: c.title }))];
  const city = app.val("city", person.settings.city) ?? "";
  const confirming = app.ui.removePerson === true;
  return html`
    ${section(`Ringing for ${person.name}`)}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${select(
          setting(app, person, "ring_duration"),
          DURATIONS,
          (v) => void app.setSettings({ ring_duration: v }, "ring_duration", v),
          "Ring for",
        )}
      </div>
      ${stepRow(app, person, "snooze_minutes", "Snooze", 1, 30, 1, "min")}
      ${stepRow(app, person, "snooze_limit", "Snoozes allowed", 0, 10, 1, "")}
      ${switchRow(app, person, "ring_when_unknown", "Ring when asleep is unknown", "When no sensor knows whether the person sleeps")}
    </div>
    ${section("Alarms on")}
    <div class="card form">
      ${switchRow(app, person, "clock_alarms_on", "Clock alarms")}
      ${switchRow(app, person, "prayer_alarms_on", "Prayer alarms")}
    </div>
    ${hasPrayerTimes(app)
      ? html`${section("Prayer times")}
          <div class="card form">
            <div class="f row0">
              <span class="pn">City</span>
              ${select(city, cities, (v) => void app.setSettings({ city: v || null }, "city", v || null), "City")}
            </div>
            ${(["fajr", "dhuhr", "jummah"] as Prayer[]).map((p) =>
              stepRow(app, person, `offset_${p}`, `${PRAYER_NAMES[p]}, minutes before`, 0, 120, 5, "min"),
            )}
          </div>`
      : nothing}
    ${section("Wake lights")}
    <div class="card form">${stepRow(app, person, "lights_lead", "Start before the alarm", 0, 60, 5, "min")}</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${() => void app.testRing()}>${icon("bell")} Test ring</button>
    </div>
    ${look(app)}
    ${app.admin
      ? html`<div class="actions">
          ${confirming
            ? html`<button
                  class="btn danger-btn"
                  @click=${async () => {
                    if (await app.call("wakeup/person/remove", { person: person.id })) {
                      app.chosen = null;
                      app.setUi("removePerson", false);
                      app.toast(`Removed ${person.name}`);
                    }
                  }}
                >
                  Remove ${person.name} and their alarms
                </button>
                <button class="btn ghost" @click=${() => app.setUi("removePerson", false)}>Keep</button>`
            : html`<button class="btn ghost danger-text" @click=${() => app.setUi("removePerson", true)}>
                ${icon("trash")} Remove ${person.name} from Wake-up
              </button>`}
        </div>`
      : nothing}
  `;
}
