/**
 * "Any action" (kind service, P4.S8; DESIGN.md v0.4 screen 9): one Home Assistant action call,
 * built from the action's own description in `hass.services`. A searchable list of the actions
 * (name and `domain.service`), then the target and the fields it describes, each with the plain
 * field for its selector (entity, number, boolean, select, text, time, duration, color_temp). A
 * required field of another selector says "use a script for this action"; Save is blocked.
 * No templates are ever written (the integration refuses them).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { ActDraft, WakeupApp } from "../app";
import type { ActionConfig, ServiceCallConfig, ServiceDescription, ServiceField, WithoutId } from "../types";
import { entityName, type PickItem } from "../entity-picker";
import { icon } from "../icons";
import { select, timeRow, toggle } from "../ui";

/** The selectors the form can show (ARCHITECTURE.md "Any action"). */
const SHOWN = new Set(["entity", "number", "boolean", "select", "text", "time", "duration", "color_temp"]);
/** Up to this many options are chips; more are a select. */
const CHIP_OPTIONS = 6;

export const EMPTY_CALL: ServiceCallConfig = { action: "", target: {}, data: {} };

type Field = ServiceField & { key: string };

/** The description of a "domain.service", or undefined when Home Assistant has no such action. */
export function describe(app: WakeupApp, action: string): ServiceDescription | undefined {
  const [domain, service] = action.split(".");
  return domain && service ? app.hass?.services?.[domain]?.[service] : undefined;
}

/** One of Home Assistant's translations, or "" (an older frontend, or not loaded yet). */
function tr(app: WakeupApp, key: string): string {
  try {
    return app.hass?.localize?.(key) || "";
  } catch {
    return "";
  }
}

let asked = false;
/** Action and field names are in the "services" translations, which HA's frontend loads on demand. */
function loadNames(app: WakeupApp): void {
  if (asked || !app.hass?.loadBackendTranslation) return;
  asked = true;
  void app.hass.loadBackendTranslation("services").then(
    () => app.requestUpdate(),
    () => undefined,
  );
}

/** The action's name: its description's own, else HA's translation, else "domain.service". */
export function serviceName(app: WakeupApp, action: string): string {
  const [domain, service] = action.split(".");
  return describe(app, action)?.name || tr(app, `component.${domain}.services.${service}.name`) || action;
}

function serviceAbout(app: WakeupApp, action: string): string {
  const [domain, service] = action.split(".");
  return describe(app, action)?.description || tr(app, `component.${domain}.services.${service}.description`);
}

/** True for an action that only answers with data (it does nothing an alarm needs). */
function answersOnly(desc: ServiceDescription): boolean {
  return !!desc.response && desc.response.optional === false;
}

/** The searchable rows: every action that does something, by its name and `domain.service`. */
export function serviceItems(app: WakeupApp): PickItem[] {
  const items: PickItem[] = [];
  for (const [domain, services] of Object.entries(app.hass?.services ?? {})) {
    for (const [service, desc] of Object.entries(services)) {
      if (answersOnly(desc)) continue;
      const value = `${domain}.${service}`;
      items.push({ value, name: serviceName(app, value), detail: value, words: `${domain} ${serviceAbout(app, value)}` });
    }
  }
  return items;
}

/** The action's fields in order, sections opened up, with their names (HA's translations when
 * the description has none, else the key). */
function fields(app: WakeupApp, action: string): Field[] {
  const [domain, service] = action.split(".");
  const base = `component.${domain}.services.${service}.fields`;
  const out: Field[] = [];
  const walk = (list: Record<string, ServiceField> | undefined): void => {
    for (const [key, field] of Object.entries(list ?? {})) {
      if (field.fields && !field.selector) walk(field.fields);
      else
        out.push({
          ...field,
          key,
          name: field.name || tr(app, `${base}.${key}.name`) || key.replace(/_/g, " "),
          description: field.description || tr(app, `${base}.${key}.description`),
        });
    }
  };
  walk(describe(app, action)?.fields);
  return out;
}

function kindOf(field: ServiceField): string {
  return Object.keys(field.selector ?? {})[0] ?? "";
}

function options(field: ServiceField, kind: string): Record<string, unknown> {
  return (field.selector?.[kind] ?? {}) as Record<string, unknown>;
}

/** Entity domains a target or an entity selector allows (an empty list: any). */
function domains(filter: unknown): string[] {
  const list = Array.isArray(filter) ? filter : filter ? [filter] : [];
  return list.flatMap((f) => {
    const d = (f as { domain?: string | string[] } | null)?.domain;
    return Array.isArray(d) ? d : d ? [d] : [];
  });
}

/** The entity IDs an action names (an "Any action": its target and data), for words and freezing hints. */
export function actionEntities(config: Pick<ActionConfig, "kind" | "entities" | "call">): string[] {
  if (config.kind !== "service") return config.entities;
  const ids = [config.call?.target.entity_id, config.call?.data.entity_id].flatMap((v) => (Array.isArray(v) ? v : v ? [v] : []));
  return [...new Set(ids.filter((x): x is string => typeof x === "string"))];
}

/** What is missing before Save ("" when it can be saved). */
export function callProblem(app: WakeupApp, call: ServiceCallConfig | undefined): string {
  if (!call?.action) return "Choose an action first";
  const desc = describe(app, call.action);
  if (!desc) return `${call.action} is not an action in this home`;
  const targets = Object.values(call.target).flat();
  if (desc.target && !targets.length && desc.target.entity) return "Choose what it acts on";
  for (const field of fields(app, call.action)) {
    if (!field.required) continue;
    if (!SHOWN.has(kindOf(field))) return `${field.name ?? field.key} cannot be set here: use a script for this action`;
    const value = call.data[field.key];
    if (value === undefined || value === "" || (Array.isArray(value) && !value.length)) return `Fill in ${field.name ?? field.key}`;
  }
  return "";
}

function setCall(app: WakeupApp, call: ServiceCallConfig, name?: string): void {
  const d = app.actDraft;
  if (!d) return;
  app.actDraft = { ...d, config: { ...d.config, call, ...(name !== undefined ? { name } : {}) } as WithoutId<ActionConfig> };
}

function setData(app: WakeupApp, call: ServiceCallConfig, key: string, value: unknown): void {
  const data = { ...call.data };
  if (value === undefined || value === "" || (Array.isArray(value) && !value.length)) delete data[key];
  else data[key] = value;
  setCall(app, { ...call, data });
}

/** Chosen entities as removable chips above a picker that adds one more. */
function entityList(app: WakeupApp, label: string, chosen: string[], allowed: string[], multiple: boolean, change: (ids: string[]) => void): TemplateResult {
  const filter = (id: string): boolean => !allowed.length || allowed.includes(id.split(".")[0]);
  return html`${chosen.length && multiple
      ? html`<div class="chips">
          ${chosen.map(
            (id) =>
              html`<button class="rep on" aria-label="Remove ${entityName(app.hass, id)}" @click=${() => change(chosen.filter((x) => x !== id))}>
                ${entityName(app.hass, id)}<span class="x">${icon("close")}</span>
              </button>`,
          )}
        </div>`
      : nothing}
    <wk-entity-picker
      label=${label}
      .source=${app.states}
      .filter=${filter}
      .exclude=${multiple ? chosen : []}
      .value=${multiple ? "" : (chosen[0] ?? "")}
      placeholder=${multiple && chosen.length ? "Add another" : "Search"}
      @picked=${(e: CustomEvent<{ value: string }>) => {
        // A list adds the pick as a chip; the field itself goes back to empty for the next one.
        if (multiple) (e.target as HTMLElement & { value: string }).value = "";
        change(multiple ? [...chosen.filter((x) => x !== e.detail.value), e.detail.value] : [e.detail.value]);
      }}
    ></wk-entity-picker>`;
}

function numberInput(label: string, value: unknown, unit: string, change: (v: number | undefined) => void, min?: number, max?: number): TemplateResult {
  return html`<span class="numunit">
    <input class="in short num" inputmode="decimal" aria-label=${label} placeholder=${min !== undefined && max !== undefined ? `${min}–${max}` : ""}
      .value=${typeof value === "number" ? String(value) : ""}
      @change=${(e: Event) => {
        const raw = (e.target as HTMLInputElement).value.trim();
        const n = Number(raw);
        if (raw === "" || Number.isNaN(n)) change(undefined);
        else change(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n)));
      }} />${unit ? html`<span class="s">${unit}</span>` : nothing}</span>`;
}

/** One field with the plain control for its selector. */
function fieldRow(app: WakeupApp, call: ServiceCallConfig, field: Field): TemplateResult {
  const kind = kindOf(field);
  const opts = options(field, kind);
  const name = field.name ?? field.key;
  const value = call.data[field.key];
  const shown = value ?? field.default;
  const set = (v: unknown): void => setData(app, call, field.key, v);
  const title = html`<span class="lbl">${name}${field.required ? "" : " (optional)"}</span>`;
  const about = field.description ? html`<div class="s">${field.description}</div>` : nothing;
  switch (kind) {
    case "entity": {
      const multiple = !!opts.multiple;
      const chosen = (Array.isArray(value) ? value : value ? [value] : []).map(String);
      return html`<div class="anyf">${title}${entityList(app, name, chosen, domains(opts.filter ?? (opts.domain ? [{ domain: opts.domain }] : [])), multiple, (ids) => set(multiple ? ids : ids[0]))}
        ${!multiple && !field.required && chosen.length ? html`<button class="lnk start" @click=${() => set(undefined)}>Clear ${name}</button>` : nothing}${about}</div>`;
    }
    case "boolean":
      return html`<div class="anyf"><div class="f row0 tight"><span class="pn">${name}</span>${toggle(shown === true, name, (v) => set(v))}</div>${about}</div>`;
    case "number":
    case "color_temp": {
      const unit = kind === "color_temp" ? (opts.unit === "mired" ? "mired" : "K") : String(opts.unit_of_measurement ?? "");
      const min = typeof opts.min === "number" ? opts.min : typeof opts.min_kelvin === "number" ? opts.min_kelvin : undefined;
      const max = typeof opts.max === "number" ? opts.max : typeof opts.max_kelvin === "number" ? opts.max_kelvin : undefined;
      return html`<div class="anyf">${title}${numberInput(name, value, unit, set, min, max)}${about}</div>`;
    }
    case "select": {
      const key = typeof opts.translation_key === "string" ? opts.translation_key : "";
      const domain = call.action.split(".")[0];
      const word = (v: string): string => (key && tr(app, `component.${domain}.selector.${key}.options.${v}`)) || v.replace(/_/g, " ");
      const list = ((opts.options as unknown[]) ?? []).map((o) =>
        typeof o === "object" && o ? { value: String((o as { value: unknown }).value), label: String((o as { label?: unknown }).label ?? (o as { value: unknown }).value) } : { value: String(o), label: word(String(o)) },
      );
      if (opts.multiple) {
        const chosen = Array.isArray(value) ? value.map(String) : [];
        return html`<div class="anyf">${title}<div class="chips">
            ${list.map((o) => {
              const on = chosen.includes(o.value);
              return html`<button class="rep ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => set(on ? chosen.filter((x) => x !== o.value) : [...chosen, o.value])}>${o.label}</button>`;
            })}
          </div>${about}</div>`;
      }
      if (list.length <= CHIP_OPTIONS) {
        return html`<div class="anyf">${title}<div class="chips" role="radiogroup" aria-label=${name}>
            ${list.map((o) => {
              const on = value === o.value;
              return html`<button class="rep ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} @click=${() => set(on && !field.required ? undefined : o.value)}>${o.label}</button>`;
            })}
          </div>${about}</div>`;
      }
      return html`<div class="anyf">${title}${select(typeof value === "string" ? value : "", [{ value: "", label: field.required ? "Choose" : "Not set" }, ...list], (v) => set(v || undefined), name)}${about}</div>`;
    }
    case "time": {
      const label = `${name}${field.required ? "" : " (optional)"}`;
      return html`<div class="anyf">${timeRow(label, typeof value === "string" ? value : "07:00", (v) => set(`${v}:00`))}
        ${value === undefined
          ? html`<div class="s">Not set: change the time to send one.</div>`
          : field.required
            ? nothing
            : html`<button class="lnk start" @click=${() => set(undefined)}>Clear the time</button>`}${about}</div>`;
    }
    case "duration": {
      const d = (value && typeof value === "object" ? value : {}) as { hours?: number; minutes?: number; seconds?: number };
      const part = (key: "hours" | "minutes" | "seconds", unit: string, max: number): TemplateResult =>
        // No range placeholder: it would not fit the narrow box; the value is kept in range.
        numberInput(`${name}, ${key}`, d[key] ?? (value ? 0 : undefined), unit, (v) => {
          const next = { hours: d.hours ?? 0, minutes: d.minutes ?? 0, seconds: d.seconds ?? 0, [key]: Math.min(max, Math.max(0, Math.round(v ?? 0))) };
          set(next.hours || next.minutes || next.seconds ? next : undefined);
        });
      return html`<div class="anyf">${title}<div class="durrow">${part("hours", "h", 999)}${part("minutes", "min", 59)}${part("seconds", "s", 59)}</div>${about}</div>`;
    }
    case "text": {
      const text = typeof value === "string" ? value : "";
      const hint = typeof field.example === "string" ? field.example : "";
      const input = (e: Event): void => set((e.target as HTMLInputElement | HTMLTextAreaElement).value);
      return html`<div class="anyf">${title}${opts.multiline
          ? html`<textarea class="in area" aria-label=${name} placeholder=${hint} .value=${text} @input=${input}></textarea>`
          : html`<input class="in" aria-label=${name} placeholder=${hint} .value=${text} @input=${input} />`}${about}</div>`;
    }
    default:
      return nothing as unknown as TemplateResult;
  }
}

/** What a non-admin sees (a v0.4 note): the call as text, nothing to change (the save refuses it). */
function readOnlyCall(app: WakeupApp, call: ServiceCallConfig): TemplateResult {
  const list = call.action ? fields(app, call.action) : [];
  const targets = call.target.entity_id ?? [];
  const one = (x: unknown): string => (typeof x === "string" && app.hass?.states?.[x] ? entityName(app.hass, x) : typeof x === "object" ? JSON.stringify(x) : String(x));
  const text = (v: unknown): string => (Array.isArray(v) ? v.map(one).join(", ") : one(v));
  const data = Object.entries(call.data).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return html`<div class="anyro" data-readonly="any-action">
    <span class="lbl">Action</span>
    <div class="pn">${call.action ? serviceName(app, call.action) : "None"}</div>
    ${call.action ? html`<div class="s"><span class="num">${call.action}</span></div>` : nothing}
    ${targets.length ? html`<span class="lbl">Acts on</span><div class="s">${targets.map((id) => entityName(app.hass, id)).join(", ")}</div>` : nothing}
    ${data.map(([k, v]) => html`<span class="lbl">${list.find((f) => f.key === k)?.name ?? k}</span><div class="s">${text(v)}</div>`)}
  </div>`;
}

/** The "Any action" part of the action sheet: the action list, its target and its fields. */
export function renderAnyAction(app: WakeupApp, d: ActDraft): TemplateResult {
  loadNames(app);
  const call = d.config.call ?? EMPTY_CALL;
  if (!app.admin) return readOnlyCall(app, call);
  const desc = call.action ? describe(app, call.action) : undefined;
  const list = call.action ? fields(app, call.action) : [];
  const hidden = list.filter((f) => !SHOWN.has(kindOf(f)));
  const blocking = hidden.filter((f) => f.required);
  const targetDomains = domains(desc?.target?.entity);
  const targets = call.target.entity_id ?? [];
  const others = Object.entries(call.target).filter(([k, v]) => k !== "entity_id" && v?.length);
  const kept = desc ? Object.keys(call.data).filter((k) => !list.some((f) => f.key === k)) : [];
  return html`<span class="lbl">Action</span>
    <wk-entity-picker
      label="Action"
      .items=${serviceItems(app)}
      .value=${call.action}
      placeholder="Search actions"
      @picked=${(e: CustomEvent<{ value: string }>) => {
        const next = e.detail.value;
        if (next === call.action) return;
        const name = serviceName(app, next);
        // Required fields with a default start at it (so Save needs only what has none).
        const data = Object.fromEntries(fields(app, next).filter((f) => f.required && f.default !== undefined).map((f) => [f.key, f.default]));
        setCall(app, { action: next, target: {}, data }, d.config.name.trim() ? undefined : name.slice(0, 40));
      }}
    ></wk-entity-picker>
    ${call.action && !desc ? html`<div class="s warn">${call.action} is not an action in this home now.</div>` : nothing}
    ${desc ? html`<div class="s"><span class="num">${call.action}</span>${serviceAbout(app, call.action) ? ` · ${serviceAbout(app, call.action)}` : ""}</div>` : nothing}
    ${desc?.target
      ? html`<div class="anyf"><span class="lbl">Acts on</span>
          ${entityList(app, "Acts on", targets, targetDomains, true, (ids) => setCall(app, { ...call, target: { ...call.target, entity_id: ids } }))}
          ${others.length ? html`<div class="s">Also ${others.map(([k, v]) => `${v?.length} ${k.replace("_id", "")}${v?.length === 1 ? "" : "s"}`).join(", ")}, set elsewhere.</div>` : nothing}
        </div>`
      : nothing}
    ${list.filter((f) => SHOWN.has(kindOf(f))).map((f) => fieldRow(app, call, f))}
    ${blocking.length
      ? html`<div class="s warn">${blocking.map((f) => f.name ?? f.key).join(", ")} cannot be set here: use a script for this action.</div>`
      : nothing}
    ${hidden.length && !blocking.length
      ? html`<div class="s">Not shown: ${hidden.map((f) => f.name ?? f.key).join(", ")}. Use a script to set ${hidden.length === 1 ? "it" : "them"}.</div>`
      : nothing}
    ${kept.length ? html`<div class="s">Kept as saved: ${kept.join(", ")}.</div>` : nothing}`;
}
