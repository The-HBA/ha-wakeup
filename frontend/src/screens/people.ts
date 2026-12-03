/** Bottom sheets: the person picker (with "Add a person") and "Restore an alarm". */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import { clock, dayNames, offsetText, repeatText } from "../format";
import { triggerById } from "../words";
import { icon } from "../icons";
import { avatar } from "../ui";

export function renderPicker(app: WakeupApp): TemplateResult {
  const shown = app.person;
  const candidates = (app.targets?.people ?? []).filter((p) => !p.added);
  const adding = app.ui.addPerson === true;
  return html`
    <div class="plist" role="listbox" aria-label="People">
      ${app.people.map((p) => {
        const sel = p.id === shown?.id;
        const next = p.next ? `Next: ${p.next.name} ${clock(p.next.time, app.zone)}` : "Next: No alarm set";
        return html`<button
          class="prow2 ${sel ? "sel" : ""}"
          role="option"
          aria-selected=${sel ? "true" : "false"}
          @click=${() => app.pick(p.id)}
        >
          ${avatar(p.name, p.picture, true)}
          <span class="rl"><span class="pn">${p.name}</span><span class="s">${next}</span></span>
          ${sel ? html`<span class="dot" aria-hidden="true"></span>` : nothing}
        </button>`;
      })}
    </div>
    ${adding
      ? nothing
      : html`<div class="hint pick-help">Opened from a ringing device or the bedside screen, the view shows the person whose alarm rings.</div>`}
    ${app.admin
      ? html`<button
            class="prow2 add"
            aria-expanded=${adding ? "true" : "false"}
            @click=${() => app.setUi("addPerson", !adding)}
          >
            <span class="av big ghost">${icon("plus")}</span>
            <span class="rl"><span class="pn">Add a person</span><span class="s">Admins only</span></span>
          </button>
          ${adding
            ? candidates.length
              ? html`<div class="chips pad-l">
                  ${candidates.map(
                    (c) =>
                      html`<button
                        class="rep"
                        @click=${async () => {
                          const answer = await app.call("wakeup/person/add", { entity: c.entity });
                          if (answer && typeof answer.person === "string") {
                            app.targets = null;
                            app.pick(answer.person);
                          }
                        }}
                      >
                        ${c.name}
                      </button>`,
                  )}
                </div>`
              : html`<div class="hint">Every person of Home Assistant has alarms already.</div>`
            : nothing}`
      : nothing}
  `;
}

export function renderRestore(app: WakeupApp): TemplateResult {
  const person = app.person;
  if (!person) return html``;
  const trash = [...person.trash].reverse();
  return html`<div class="card flat">
      ${trash.map((t) => {
        const c = t.config;
        const when = c.when;
        const time = when?.kind === "trigger" ? offsetText(when.offset, triggerById(app, when.trigger)?.name ?? "a trigger") : t.time;
        const repeat = repeatText({ repeat: t.repeat, days: dayNames(c.days ?? []) }, app.now, app.zone);
        return html`<div class="row">
            <span class="rl">
              <span class="t num sm ${when?.kind === "trigger" ? "ev" : ""}">${time}</span>
              <span class="s">${c.name || "Alarm"} · ${repeat}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async () => {
                if (await app.call("wakeup/alarm/restore", { person: person.id, alarm: c.id })) {
                  app.sheet = person.trash.length > 1 ? "restore" : null;
                  app.toast(`Restored ${c.name || time}`);
                }
              }}
            >
              ${icon("restore")} Restore
            </button>
          </div>`;
      })}
    </div>
    ${trash.length ? nothing : html`<div class="hint">No deleted alarms.</div>`}`;
}
