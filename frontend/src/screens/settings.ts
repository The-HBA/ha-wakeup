/**
 * Settings tab (DESIGN.md v0.4 10, v0.5): the person's place; the defaults for alarms (ring and
 * snooze, Asleep everywhere and per place, Ring when asleep is unknown, the default conditions with
 * the saved conditions, the master switch); a test ring; and "Look of the view" as a sheet.
 */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { Accent, Appearance, Mode, PersonSettings, Person } from "../types";
import { listWords, possessive } from "../format";
import { heldIn, notifyChoices, placeName } from "../words";
import { icon } from "../icons";
import { section, segments, select, stepper, toggle } from "../ui";
import { DEFAULT_HEX, HEX, SWATCHES } from "../theme";
import { renderDefaultConditions } from "./sets";
import { renderAsleepRows } from "./asleep";
import { openSetup } from "./setup";
import type { PickItem } from "../entity-picker";

export const DURATIONS = [
  ...Array.from({ length: 12 }, (_, i) => String((i + 1) * 5)).map((v) => ({ value: v, label: `${v} min` })),
  { value: "indefinite", label: "Indefinite" },
];

function value<K extends keyof PersonSettings>(app: WakeupApp, person: Person, key: K): PersonSettings[K] {
  return app.val(key, person.defaults[key]);
}

function switchRow(app: WakeupApp, person: Person, key: keyof PersonSettings, label: string, hint = ""): TemplateResult {
  const on = value(app, person, key) as boolean;
  return html`<div class="f row0">
    <span class="rl"><span class="pn">${label}</span>${hint ? html`<span class="s">${hint}</span>` : nothing}</span>
    ${toggle(on, label, (v) => void app.setSettings({ [key]: v }, key, v))}
  </div>`;
}

export function stepRow(
  app: WakeupApp,
  person: Person,
  key: "snooze_minutes" | "snooze_limit",
  label: string,
  min: number,
  max: number,
  unit: string,
): TemplateResult {
  const v = value(app, person, key);
  return html`<div class="f row0">
    <span class="pn">${label}</span>
    ${stepper(v, label, min, max, 1, (n) => void app.setSettings({ [key]: n }, key, n), unit)}
  </div>`;
}

/** "Right now: asleep", "not asleep", or unknown with the rule that applies. */
function rightNow(person: Person): string {
  if (person.asleep === null) return "unknown";
  const word = person.asleep ? "asleep" : "not asleep";
  return person.asleep_assumed ? `${word} (assumed: no sensor could be read)` : word;
}

export function renderSettings(app: WakeupApp, person: Person): TemplateResult {
  const places = app.snapshot?.hub.places ?? [];
  const place = app.val("place", person.defaults.place) ?? "";
  const held = place ? heldIn(app, person, place) : [];
  const confirming = app.ui.removePerson === true;
  const look = app.appearance;
  const lookText = `${SWATCHES.find((s) => s.accent === look.accent)?.label ?? look.accent.toUpperCase()} · ${look.mode[0].toUpperCase()}${look.mode.slice(1)}`;
  // Big screens: the person's settings on the left, setup, sharing and the look on the right (P5.S7).
  return html`<div class="setcols"><div class="setcol">
    ${section("Place")}
    <div class="card form">
      <div class="f">
        ${select(
          place,
          [{ value: "", label: places.length ? "No place: alarms use their own trigger" : "No places yet" }, ...places.map((p) => ({ value: p.id, label: p.name }))],
          (v) => void app.setSettings({ place: v || null }, "place", v || null),
          "Place",
          !places.length,
        )}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${person.name}).</div>
        ${held.length
          ? html`<div class="s warn">
              ${icon("info")} In ${placeName(app, place)}, ${listWords(held.map((a) => a.config.name || "Alarm"))}
              ${held.length === 1 ? "is" : "are"} off: no trigger with ${held.length === 1 ? "its" : "their"} name there. Add it in Triggers.
            </div>`
          : nothing}
      </div>
    </div>
    ${section("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${select(
          value(app, person, "ring_duration"),
          DURATIONS,
          (v) => void app.setSettings({ ring_duration: v }, "ring_duration", v),
          "Ring for",
        )}
      </div>
      ${switchRow(app, person, "snooze_on", "Snooze")}
      ${value(app, person, "snooze_on")
        ? html`${stepRow(app, person, "snooze_minutes", "Snooze length", 1, 30, "min")}
          ${stepRow(app, person, "snooze_limit", "Snooze times", 0, 10, "")}`
        : nothing}
      <div class="f">
        <div class="row0">
          <span class="pn">Notify again</span>
          ${select(
            value(app, person, "notify_every") ?? "sound",
            notifyChoices(),
            (v) => void app.setSettings({ notify_every: v }, "notify_every", v),
            "Notify again",
          )}
        </div>
        <div class="s">
          How often a phone gets the next notification while an alarm rings. When the sound ends waits for its length (a sound on
          the devices only: the length set in Devices, Sounds); a sound with no known length repeats every 30 s.
        </div>
      </div>
      ${switchRow(app, person, "alarms_on", `All of ${possessive(person.name)} alarms`)}
    </div>
    <div class="card sub" data-card="asleep">
      <div class="row subh"><span class="rl"><span class="lbl m0">Asleep</span>
        <span class="s">Alarms ring only while ${person.name} is asleep, unless an alarm says otherwise.</span></span></div>
      ${renderAsleepRows(app, person)}
      <div class="row">${switchRow(app, person, "ring_when_unknown", "Ring when asleep is unknown", "When no asleep sensor can be read")}</div>
      <div class="row s" data-now>Right now: <b class="acc">&nbsp;${rightNow(person)}</b></div>
    </div>
    <div class="card sub" data-card="default-conditions">${renderDefaultConditions(app, person)}</div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${() => void app.testRing()}>${icon("bell")} Test ring</button>
    </div>
    </div><div class="setcol">
    ${section("Setup and sharing")}
    <div class="card">
      <button
        class="row rowbtn"
        data-action="run-setup"
        @click=${async () => {
          if (await app.call("wakeup/setup/set", { state: null })) {
            app.flowClosed = false;
            openSetup(app);
          }
        }}
      >
        <span class="rl"><span class="pn">Run the setup again</span><span class="s">Add a person or an alarm step by step</span></span>
        ${icon("chev")}
      </button>
      ${app.admin ? seeEveryone(app) : nothing}
    </div>
    <div class="card look-card">
      <button class="row rowbtn" data-action="look" @click=${() => (app.sheet = "look")}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${lookText}</span>${icon("chev")}
      </button>
    </div>
    ${app.admin
      ? html`<div class="actions">
          ${confirming
            ? html`<button
                  class="btn danger-btn"
                  data-action="confirm-remove-person"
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
                <button class="btn ghost" data-action="keep-person" @click=${() => app.setUi("removePerson", false)}>Keep</button>`
            : html`<button class="btn danger-btn" data-action="remove-person" @click=${() => app.setUi("removePerson", true)}>
                ${icon("trash")} Remove from Wake-up
              </button>`}
        </div>`
      : nothing}
  </div></div>`;
}

/** "These users see everyone" (admins, RULES.md 18): users on shared screens see every person. */
function seeEveryone(app: WakeupApp): TemplateResult {
  const chosen = app.snapshot?.hub.see_everyone ?? [];
  const users = app.users;
  const name = (id: string): string => users?.find((u) => u.id === id)?.name ?? "Unknown user";
  const save = (list: string[]): void => void app.call("wakeup/hub/update", { changes: { see_everyone: list } });
  const items: PickItem[] = (users ?? [])
    .filter((u) => !chosen.includes(u.id))
    .map((u) => ({ value: u.id, name: u.name, detail: "Home Assistant user" }));
  return html`<div class="f su-see">
    <span class="pn">These users see everyone</span>
    <span class="s">For shared screens such as a bedside tablet: they see every person and can stop or snooze any alarm; they still change
      only their own.</span>
    ${chosen.length
      ? html`<div class="chips" role="list" aria-label="Users who see everyone">
          ${chosen.map(
            (id) => html`<span class="rep on" role="listitem">${name(id)}
              <button class="x" aria-label="Remove ${name(id)}" @click=${() => save(chosen.filter((c) => c !== id))}>${icon("close")}</button></span>`,
          )}
        </div>`
      : nothing}
    ${users
      ? items.length
        ? html`<wk-entity-picker label="Add a user" placeholder="Search users" .items=${items} .value=${""}
            @picked=${(e: CustomEvent<{ value: string }>) => save([...chosen, e.detail.value])}></wk-entity-picker>`
        : html`<span class="s">Every user is in the list.</span>`
      : html`<span class="s">Loading the users…</span>`}
  </div>`;
}

/** "Look of the view" (DESIGN.md screen 7, #34), opened from Settings as a sheet. */
export function renderLook(app: WakeupApp): TemplateResult {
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
  return html`<div class="card flat form">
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
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the device is dark.</div>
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

