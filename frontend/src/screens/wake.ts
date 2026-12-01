/** Wake tab: wake groups (lights or a script, sunrise fade) and asleep sensors. */
import { html, nothing, type TemplateResult } from "lit";
import type { GroupDraft, WakeupApp } from "../app";
import type { Group, GroupConfig, Person } from "../types";
import { icon } from "../icons";
import { section, segments, select, stepper, toggle } from "../ui";

const NEW_GROUP: GroupConfig = {
  name: "Wake lights",
  way: "lights",
  lights: [],
  light_areas: [],
  turn_off: [],
  only_when: [],
  brightness_pct: 100,
  color_temp_kelvin: 4000,
  transition: 30,
  fade: true,
  fade_start_pct: 1,
  fade_end_pct: 100,
  fade_start_kelvin: 2200,
  fade_end_kelvin: 4000,
  fade_minutes: 30,
};

type Option = { value: string; label: string };

function names(app: WakeupApp, kind: "lights" | "areas" | "entities" | "scripts"): Option[] {
  const t = app.targets;
  if (!t) return [];
  if (kind === "areas") return t.areas.map((a) => ({ value: a.id, label: a.name }));
  return t[kind].map((e) => ({ value: e.entity, label: e.name }));
}

function labelOf(options: Option[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

function groupText(app: WakeupApp, c: GroupConfig): string {
  if (c.way === "script") return `Runs ${labelOf(names(app, "scripts"), c.script ?? "a script")}`;
  const lights = c.lights?.length ?? 0;
  const areas = c.light_areas?.length ?? 0;
  const parts = [
    [lights ? `${lights} light${lights === 1 ? "" : "s"}` : "", areas ? `${areas} area${areas === 1 ? "" : "s"}` : ""]
      .filter(Boolean)
      .join(", ") || "No lights yet",
  ];
  parts.push(c.fade ? `sunrise ${c.fade_minutes ?? 30} min` : `${c.brightness_pct ?? 100} %`);
  return parts.join(" · ");
}

/** Chosen items as removable chips, and a select to add one more. */
function multi(label: string, chosen: string[], options: Option[], change: (v: string[]) => void): TemplateResult {
  const free = options.filter((o) => !chosen.includes(o.value));
  return html`<span class="lbl">${label}</span>
    <div class="chips">
      ${chosen.map(
        (v) =>
          html`<span class="rep">
            ${labelOf(options, v)}
            <button class="x" aria-label="Remove ${labelOf(options, v)}" @click=${() => change(chosen.filter((x) => x !== v))}>
              ${icon("close")}
            </button>
          </span>`,
      )}
    </div>
    ${free.length
      ? select("", [{ value: "", label: `Add to ${label.toLowerCase()}…` }, ...free], (v) => v && change([...chosen, v]), label)
      : nothing}`;
}

function setDraft(app: WakeupApp, draft: GroupDraft, changes: Partial<GroupConfig>): void {
  app.groupDraft = { ...draft, config: { ...draft.config, ...changes } };
}

async function saveGroups(app: WakeupApp, person: Person, groups: GroupConfig[]): Promise<boolean> {
  return !!(await app.call("wakeup/groups/set", { person: person.id, groups }));
}

function groupForm(app: WakeupApp, person: Person, draft: GroupDraft): TemplateResult {
  const c = draft.config;
  const set = (changes: Partial<GroupConfig>): void => setDraft(app, draft, changes);
  const configs = person.groups.map((g) => g.config);
  const save = async (): Promise<void> => {
    const list = draft.index === null ? [...configs, c] : configs.map((g, i) => (i === draft.index ? c : g));
    if (await saveGroups(app, person, list)) {
      app.groupDraft = null;
      app.toast(`Saved ${c.name}`);
    }
  };
  const remove = async (): Promise<void> => {
    if (draft.index === null) return;
    if (await saveGroups(app, person, configs.filter((_, i) => i !== draft.index))) {
      app.groupDraft = null;
      app.undo(`Removed ${c.name}`, () => void saveGroups(app, person, configs));
    }
  };
  const lights = names(app, "lights");
  const entities = names(app, "entities");
  return html`<div class="card form" role="group" aria-label="Wake group">
    <div class="f">
      <label class="lbl" for="g-name">Name</label>
      <input id="g-name" class="in" .value=${c.name} @input=${(e: Event) => set({ name: (e.target as HTMLInputElement).value })} />
    </div>
    <div class="f">
      <span class="lbl">Way</span>
      ${segments(
        [
          { value: "lights", label: "Wake-up sets the lights" },
          { value: "script", label: "A script" },
        ],
        c.way,
        (v) => set({ way: v }),
        "Way",
      )}
    </div>
    ${c.way === "script"
      ? html`<div class="f">
          <span class="lbl">Script</span>
          ${select(c.script ?? "", [{ value: "", label: "Choose a script" }, ...names(app, "scripts")], (v) => set({ script: v }), "Script")}
        </div>`
      : html`<div class="f">
            ${multi("Lights", c.lights ?? [], lights, (v) => set({ lights: v }))}
            ${multi("Areas", c.light_areas ?? [], names(app, "areas"), (v) => set({ light_areas: v }))}
          </div>
          <div class="f row0">
            <span class="lbl">Sunrise fade</span>
            ${toggle(!!c.fade, "Sunrise fade", (v) => set({ fade: v }))}
          </div>
          ${c.fade
            ? html`<div class="f grid2">
                <span class="s">Start brightness</span>
                ${stepper(c.fade_start_pct ?? 1, "Start brightness", 1, 100, 5, (v) => set({ fade_start_pct: v }), "%")}
                <span class="s">End brightness</span>
                ${stepper(c.fade_end_pct ?? 100, "End brightness", 1, 100, 5, (v) => set({ fade_end_pct: v }), "%")}
                <span class="s">Start colour</span>
                ${stepper(c.fade_start_kelvin ?? 2200, "Start colour", 2000, 6500, 100, (v) => set({ fade_start_kelvin: v }), "K")}
                <span class="s">End colour</span>
                ${stepper(c.fade_end_kelvin ?? 4000, "End colour", 2000, 6500, 100, (v) => set({ fade_end_kelvin: v }), "K")}
                <span class="s">Fade over</span>
                ${stepper(c.fade_minutes ?? 30, "Fade minutes", 1, 120, 5, (v) => set({ fade_minutes: v }), "min")}
              </div>`
            : html`<div class="f grid2">
                <span class="s">Brightness</span>
                ${stepper(c.brightness_pct ?? 100, "Brightness", 1, 100, 5, (v) => set({ brightness_pct: v }), "%")}
                <span class="s">Colour</span>
                ${stepper(c.color_temp_kelvin ?? 4000, "Colour", 2000, 6500, 100, (v) => set({ color_temp_kelvin: v }), "K")}
                <span class="s">Transition</span>
                ${stepper(c.transition ?? 30, "Transition", 0, 600, 10, (v) => set({ transition: v }), "s")}
              </div>`}`}
    <div class="f">
      ${multi("Turn off", c.turn_off ?? [], entities, (v) => set({ turn_off: v }))}
      ${multi("Only when", c.only_when ?? [], entities, (v) => set({ only_when: v }))}
      <div class="s">Only when: the group wakes only while each of these is on.</div>
    </div>
    <div class="f exp-btns">
      <button class="btn" @click=${() => void save()}>Save</button>
      <button class="btn ghost" @click=${() => (app.groupDraft = null)}>Cancel</button>
      ${draft.index !== null
        ? html`<span class="grow"></span><button class="btn ghost danger-text" @click=${() => void remove()}>Remove</button>`
        : nothing}
    </div>
  </div>`;
}

function groupRow(app: WakeupApp, g: Group, index: number): TemplateResult {
  const key = `wake_on:${g.id}`;
  const on = app.val(key, g.on);
  return html`<div class="row dev ${on ? "" : "off"}">
    <button
      class="rowbtn devbtn"
      ?disabled=${!app.admin}
      aria-label="Edit ${g.config.name}"
      @click=${() => {
        app.groupDraft = { index, config: { ...g.config } };
        void app.loadTargets();
      }}
    >
      <span class="dk">${icon(g.config.way === "script" ? "script" : "sun")}</span>
      <span class="rl">
        <span class="pn">${g.config.name}</span>
        <span class="s">${groupText(app, g.config)}</span>
        ${g.fading ? html`<span class="s2 acc">Sunrise fade running now</span>` : nothing}
      </span>
    </button>
    ${toggle(on, `${g.config.name} wakes`, (v) => void app.setSettings({ wake_on: { [g.id]: v } }, key, v))}
  </div>`;
}

function sensors(app: WakeupApp, person: Person): TemplateResult {
  const s = person.sensors;
  const admin = app.admin;
  const entities = s.sensors.map((x) => x.entity);
  const setSensors = (list: string[], mode: "any" | "all"): void =>
    void app.call("wakeup/sensors/set", { person: person.id, asleep_sensors: list, asleep_mode: mode });
  const asleep = person.asleep === null ? "unknown" : person.asleep ? "yes" : "no";
  const choices = (app.targets?.binary_sensors ?? []).filter((b) => !entities.includes(b.entity));
  return html`${section("Asleep sensors", html`<span class="note">Asleep now: ${asleep}${person.asleep_assumed ? " (assumed)" : ""}</span>`)}
    <div class="card form">
      ${s.sensors.map((x) => {
        const key = `use_sensor:${x.entity}`;
        const on = app.val(key, x.use);
        return html`<div class="row ${on ? "" : "off"}">
          <span class="rl"><span class="pn">${x.name}</span><span class="s">${x.state ?? "unknown"}</span></span>
          ${admin
            ? html`<button class="ib" aria-label="Remove ${x.name}" @click=${() => setSensors(entities.filter((e) => e !== x.entity), s.asleep_mode)}>
                ${icon("close")}
              </button>`
            : nothing}
          ${toggle(on, `Use ${x.name}`, (v) => void app.setSettings({ use_sensor: { [x.entity]: v } }, key, v))}
        </div>`;
      })}
      ${s.sensors.length ? nothing : html`<div class="row s">No asleep sensor: alarms ring as if asleep.</div>`}
      <div class="f">
        <span class="lbl">Asleep when</span>
        ${segments(
          [
            { value: "any", label: "Any sensor says asleep", disabled: !admin },
            { value: "all", label: "All sensors say asleep", disabled: !admin },
          ],
          s.asleep_mode,
          (v) => setSensors(entities, v),
          "Asleep when",
        )}
      </div>
      ${admin && choices.length
        ? html`<div class="f">
            ${select("", [{ value: "", label: "Add a sensor…" }, ...choices.map((b) => ({ value: b.entity, label: b.name }))], (v) => v && setSensors([...entities, v], s.asleep_mode), "Add a sensor")}
          </div>`
        : nothing}
    </div>`;
}

export function renderWake(app: WakeupApp, person: Person): TemplateResult {
  const draft = app.groupDraft;
  return html`
    ${section(
      `Wake groups for ${person.name}`,
      app.admin && !draft
        ? html`<button
            class="lnk"
            @click=${() => {
              app.groupDraft = { index: null, config: { ...NEW_GROUP } };
              void app.loadTargets();
            }}
          >
            + Add group
          </button>`
        : nothing,
    )}
    ${draft
      ? groupForm(app, person, draft)
      : person.groups.length
        ? html`<div class="card">${person.groups.map((g, i) => groupRow(app, g, i))}</div>`
        : html`<div class="card pad s">No wake group: alarms do not change any light.</div>`}
    <div class="hint">
      Wake groups start ${person.settings.lights_lead} min before an alarm (Person tab, lights lead).
    </div>
    ${sensors(app, person)}
  `;
}
