/** The view's styles: look B (DESIGN.md); every colour and size is a token from theme.ts. */
import { css } from "lit";

export const styles = css`
  :host {
    display: block;
    position: relative;
    font-family: var(--wk-font);
    font-size: var(--wk-fs-body);
    font-weight: 400;
    color: var(--wk-text);
    -webkit-font-smoothing: antialiased;
  }
  /* Home Assistant's panel container has no height: the panel is a screen-high scroll box. */
  :host([panel]) {
    height: var(--wk-full-h);
    overflow-y: auto;
    background: var(--wk-bg);
  }
  * {
    box-sizing: border-box;
  }
  h1,
  h2,
  h3,
  p,
  ol,
  ul {
    margin: 0;
    padding: 0;
  }
  button,
  input,
  select {
    font: inherit;
    color: inherit;
  }
  button {
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
    text-align: inherit;
    position: relative;
  }
  button:disabled {
    cursor: default;
  }
  :focus-visible {
    outline: var(--wk-line) solid var(--wk-accent);
    outline-offset: var(--wk-line);
    border-radius: var(--wk-radius-s);
  }
  .ic {
    width: var(--wk-icon);
    height: var(--wk-icon);
    flex: none;
  }
  .num {
    font-weight: var(--wk-num-weight);
    font-variant-numeric: tabular-nums;
  }
  .grow {
    flex: 1;
  }
  .vh {
    position: absolute;
    width: var(--wk-hair);
    height: var(--wk-hair);
    opacity: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* ----- frame ----- */
  .app {
    background: var(--wk-bg);
    min-height: 100%;
    padding: 0 var(--wk-s4) var(--wk-s5);
    border-radius: var(--wk-radius);
    overflow: hidden;
  }
  :host([panel]) .app {
    border-radius: 0;
    min-height: 100%;
  }
  .content,
  .form-wrap {
    max-width: var(--wk-content-max);
    margin: 0 auto;
  }
  .form-wrap {
    max-width: var(--wk-form-max);
  }
  .empty {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s3);
    align-items: center;
    padding: var(--wk-s6) var(--wk-s4);
    color: var(--wk-text-2);
    text-align: center;
  }

  /* ----- app bar, person chip, tabs ----- */
  .appbar {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    margin: 0 calc(var(--wk-s4) * -1);
    padding: var(--wk-s2) var(--wk-s4);
    min-height: calc(var(--wk-touch) + var(--wk-s4));
    background: var(--wk-surface);
  }
  .appttl {
    flex: 1;
    font-size: var(--wk-fs-title);
    font-weight: 500;
  }
  .chip-sel {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    padding: var(--wk-s1) var(--wk-s3) var(--wk-s1) var(--wk-s1);
    border-radius: var(--wk-pill);
    font-weight: 500;
  }
  .chip-sel::before {
    content: "";
    position: absolute;
    inset: var(--wk-s1) 0;
    border: var(--wk-hair) solid var(--wk-divider);
    border-radius: var(--wk-pill);
  }
  .chip-sel .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .tabs {
    display: flex;
    margin: 0 calc(var(--wk-s4) * -1);
    padding: 0 var(--wk-s2);
    background: var(--wk-surface);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .tab {
    flex: 1 1 0;
    min-width: 0;
    min-height: var(--wk-tab-h);
    text-align: center;
    padding: 0 var(--wk-s1);
    font-size: var(--wk-fs-tab);
    white-space: nowrap;
    font-weight: 500;
    color: var(--wk-text-2);
    border-bottom: var(--wk-line) solid transparent;
    border-radius: 0;
  }
  :host([tight]) .tab {
    font-size: var(--wk-fs-tab-tight);
    padding: 0;
  }
  .tab.act {
    color: var(--wk-accent);
    border-color: var(--wk-accent);
  }

  /* ----- avatars ----- */
  .av {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-av);
    height: var(--wk-av);
    border-radius: 50%;
    overflow: hidden;
    background: var(--wk-surface-2);
    color: var(--wk-text);
    font-size: var(--wk-fs-2);
    font-weight: 600;
  }
  .av img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .av.big {
    width: var(--wk-av-big);
    height: var(--wk-av-big);
    font-size: var(--wk-fs-big);
  }
  .av.ghost {
    background: transparent;
    border: var(--wk-line) dashed var(--wk-off);
    color: var(--wk-text-2);
  }

  /* ----- sections, cards, rows ----- */
  .sec {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s2);
    margin: var(--wk-s4) var(--wk-s1) var(--wk-s1);
    min-height: var(--wk-touch);
  }
  .sec h3 {
    font-size: var(--wk-fs-2);
    font-weight: 600;
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps);
  }
  .links {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
  }
  .links.su-add {
    gap: var(--wk-s4);
    margin-top: var(--wk-s2);
  }
  .dot-sep {
    color: var(--wk-accent);
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    min-height: var(--wk-touch);
    color: var(--wk-accent);
    font-size: var(--wk-fs-2);
    font-weight: 500;
  }
  .lnk .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .lnk.plain {
    min-height: 0;
  }
  .lnk.strong {
    font-weight: 700;
    font-size: var(--wk-fs-name);
  }
  .lnk.small {
    min-height: var(--wk-chip-h);
    font-size: var(--wk-fs-xs);
    align-self: flex-start;
  }
  .lnk.small::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-chip-h)) / -2) 0;
  }
  .note {
    font-size: var(--wk-fs-2);
    font-weight: 500;
    color: var(--wk-text-2);
  }
  .sheet:focus {
    outline: none;
  }
  .card {
    background: var(--wk-surface);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow);
    overflow: hidden;
  }
  .card.pad {
    padding: var(--wk-s3) var(--wk-s4);
  }
  .card.flat {
    box-shadow: none;
    background: transparent;
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s3) var(--wk-s4);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
    width: 100%;
  }
  .row:last-child {
    border-bottom: none;
  }
  .rl {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .rowbtn {
    min-height: var(--wk-touch);
  }
  .row .rowbtn.rl,
  .devbtn {
    margin: calc(var(--wk-s3) * -1) 0;
    padding: var(--wk-s3) 0;
  }
  .devbtn {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
  }
  .rowbtn:disabled {
    cursor: default;
  }
  .t {
    font-size: var(--wk-fs-alarm);
    line-height: 1.05;
    color: var(--wk-text);
  }
  .t.sm {
    font-size: var(--wk-fs-prayer);
  }
  .row.off .t,
  .row.off .pn {
    color: var(--wk-text-2);
  }
  .pn {
    font-size: var(--wk-fs-name);
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  .s {
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
    margin-top: var(--wk-line);
  }
  .s2 {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    margin-top: var(--wk-line);
  }
  .s2 .ic {
    width: var(--wk-fs-2);
    height: var(--wk-fs-2);
  }
  .warn,
  .s2.warn {
    color: var(--wk-danger);
  }
  .acc {
    color: var(--wk-accent);
  }
  .hint {
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    margin: var(--wk-s3) var(--wk-s1);
  }
  .hint.c {
    text-align: center;
  }
  .warnbox {
    padding: var(--wk-s2) var(--wk-s3);
    margin: 0 0 var(--wk-s2);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    color: var(--wk-text);
    font-size: var(--wk-fs-2);
  }

  /* ----- next alarm ----- */
  .hero {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: var(--wk-s3);
    margin-top: var(--wk-s3);
    padding: var(--wk-s3) var(--wk-s4);
    background: var(--wk-surface);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow);
  }
  .hero-l {
    grid-column: 1 / 3;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps-wide);
  }
  .hero-t {
    font-size: var(--wk-fs-next);
    line-height: 1.05;
  }
  .hero-s {
    align-self: center;
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
  }
  /* v0.6 (P6.S6): a skipped ring under the next alarm ("Skipped: Fajr 04:31 tomorrow  Undo"). */
  .hero-k {
    grid-column: 1 / 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--wk-s2);
    margin-top: var(--wk-s2);
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
  }
  .hero-k .lnk {
    flex: none;
  }
  /* v0.6: a running countdown's chips under the time ("18:42 left", "+ 5 min", "Cancel"). */
  .cdchips {
    grid-column: 1 / 3;
    margin-top: var(--wk-s2);
  }
  .cdleft {
    font-variant-numeric: tabular-nums;
  }
  .cdleft svg {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }

  /* ----- toggles ----- */
  .tg {
    flex: none;
    width: var(--wk-toggle-w);
    height: var(--wk-toggle-h);
    border-radius: var(--wk-pill);
    background: var(--wk-off);
    transition: background 0.15s;
  }
  .tg::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-toggle-h)) / -2) 0;
  }
  .tg i {
    position: absolute;
    top: var(--wk-knob-gap);
    left: var(--wk-knob-gap);
    width: var(--wk-knob-size);
    height: var(--wk-knob-size);
    border-radius: 50%;
    background: var(--wk-knob-off);
    transition: left 0.15s;
  }
  .tg.on {
    background: var(--wk-accent);
  }
  .tg.on i {
    left: calc(var(--wk-toggle-w) - var(--wk-knob-size) - var(--wk-knob-gap));
    background: var(--wk-knob);
  }
  .tg:disabled {
    opacity: 0.5;
  }

  /* ----- buttons ----- */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    padding: 0 var(--wk-s4);
    border-radius: var(--wk-radius-s);
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-size: var(--wk-fs-body);
    font-weight: 600;
    text-decoration: none;
  }
  .btn.ghost {
    background: var(--wk-surface-2);
    color: var(--wk-text);
  }
  .btn.small {
    min-height: var(--wk-touch);
    padding: 0 var(--wk-s3);
    margin: var(--wk-s2) 0;
  }
  .danger-btn {
    background: var(--wk-danger);
    color: var(--wk-accent-text);
  }
  .danger-text {
    color: var(--wk-danger);
  }
  .ib {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-touch);
    height: var(--wk-touch);
    border-radius: 50%;
    color: var(--wk-text-2);
  }
  .ib:hover:not(:disabled) {
    background: var(--wk-hover);
  }
  .ib:disabled {
    opacity: 0.35;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
    margin-top: var(--wk-s4);
  }
  .addrow {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
    align-items: center;
    width: 100%;
    min-height: var(--wk-touch);
    margin-top: var(--wk-s3);
    padding: var(--wk-s3) var(--wk-s4);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
    color: var(--wk-accent);
    font-size: var(--wk-fs-name);
    font-weight: 600;
  }
  .addrow .s {
    margin: 0 0 0 auto;
    font-weight: 400;
    font-size: var(--wk-fs-xs);
  }

  /* ----- forms ----- */
  .form .f {
    padding: var(--wk-s3) var(--wk-s4);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .form .f:last-child {
    border-bottom: none;
  }
  .f.row0 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
  }
  .f.row0.tight {
    padding: var(--wk-s2) 0 0;
    border: none;
  }
  .lbl,
  .f > label {
    display: block;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    margin: var(--wk-s1) 0 var(--wk-s2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps);
  }
  .f.row0 > .lbl {
    margin: 0;
  }
  .in {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--wk-s2);
    width: 100%;
    min-height: var(--wk-touch);
    padding: 0 var(--wk-s3);
    border: var(--wk-hair) solid transparent;
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-name);
  }
  input.in:focus {
    outline: none;
    border-color: var(--wk-accent);
  }
  .in .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    color: var(--wk-text-2);
  }
  .selwrap {
    position: relative;
    min-width: var(--wk-input-min);
  }
  .selwrap select {
    appearance: none;
    width: 100%;
    min-height: var(--wk-touch);
    padding: 0 calc(var(--wk-s3) + var(--wk-icon-s) + var(--wk-s2)) 0 var(--wk-s3);
    border: var(--wk-hair) solid transparent;
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-name);
    cursor: pointer;
  }
  .selwrap select:focus-visible {
    outline: var(--wk-line) solid var(--wk-accent);
  }
  .selwrap .ic {
    position: absolute;
    right: var(--wk-s3);
    top: 50%;
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    transform: translateY(-50%);
    pointer-events: none;
    color: var(--wk-text-2);
  }
  .f .selwrap + .s,
  .f .in + .s {
    margin-top: var(--wk-s2);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
  }
  .chips.pad-l {
    padding: 0 var(--wk-s2) var(--wk-s2) calc(var(--wk-av-big) + var(--wk-s4));
  }
  .rep {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    min-height: var(--wk-chip-h);
    padding: 0 var(--wk-s3);
    border-radius: var(--wk-pill);
    background: var(--wk-surface-2);
    color: var(--wk-text);
    font-size: var(--wk-fs-2);
  }
  button.rep::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-chip-h)) / -2) 0;
  }
  .rep.on {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-weight: 500;
  }
  .rep .x {
    display: inline-flex;
    margin-right: calc(var(--wk-s2) * -1);
    width: var(--wk-chip-h);
    height: var(--wk-chip-h);
    align-items: center;
    justify-content: center;
    color: var(--wk-text-2);
  }
  .rep .x .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .days {
    display: flex;
    justify-content: space-between;
    margin-top: var(--wk-s2);
  }
  .day {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--wk-touch);
    height: var(--wk-touch);
  }
  .day span {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--wk-day);
    height: var(--wk-day);
    border-radius: 50%;
    background: var(--wk-surface-2);
    color: var(--wk-text-2);
    font-size: var(--wk-fs-2);
    font-weight: 500;
  }
  .day.on span {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-weight: 600;
  }
  .segpick {
    display: flex;
    gap: var(--wk-line);
    padding: var(--wk-knob-gap);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
  }
  .segpick button {
    flex: 1;
    min-height: calc(var(--wk-touch) - var(--wk-s1));
    padding: var(--wk-s1) var(--wk-s2);
    border-radius: var(--wk-radius-s);
    text-align: center;
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
    font-weight: 500;
  }
  .segpick button.on {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-weight: 600;
  }
  .segpick button:disabled:not(.on) {
    opacity: 0.5;
  }
  .f .segpick + .s {
    margin-top: var(--wk-s2);
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
    flex: none;
  }
  .stepper .ib {
    background: var(--wk-surface-2);
    color: var(--wk-text);
  }
  .sv {
    min-width: var(--wk-touch);
    text-align: center;
    font-size: var(--wk-fs-name);
  }
  .sv small {
    margin-left: var(--wk-line);
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    font-weight: 400;
  }
  .grid2 {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: var(--wk-s2) var(--wk-s3);
  }
  .slider {
    appearance: none;
    display: block;
    width: 100%;
    height: var(--wk-touch);
    margin: 0;
    background: transparent;
    cursor: pointer;
  }
  .slider::-webkit-slider-runnable-track {
    height: var(--wk-slider-h);
    border-radius: var(--wk-pill);
    background: linear-gradient(to right, var(--wk-accent) var(--val), var(--wk-off) var(--val));
  }
  .slider::-moz-range-track {
    height: var(--wk-slider-h);
    border-radius: var(--wk-pill);
    background: linear-gradient(to right, var(--wk-accent) var(--val), var(--wk-off) var(--val));
  }
  .slider::-webkit-slider-thumb {
    appearance: none;
    width: var(--wk-slider-knob);
    height: var(--wk-slider-knob);
    margin-top: calc((var(--wk-slider-h) - var(--wk-slider-knob)) / 2);
    border-radius: 50%;
    background: var(--wk-knob);
    box-shadow: var(--wk-elevation);
  }
  .slider::-moz-range-thumb {
    width: var(--wk-slider-knob);
    height: var(--wk-slider-knob);
    border: none;
    border-radius: 50%;
    background: var(--wk-knob);
    box-shadow: var(--wk-elevation);
  }

  /* ----- prayer offset, device expansion ----- */
  .exp {
    padding: var(--wk-s1) var(--wk-s4) var(--wk-s4) calc(var(--wk-icon-box) + var(--wk-s4) + var(--wk-s3));
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .exp.inline {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
    padding-left: var(--wk-s4);
  }
  .exp .lbl {
    margin-top: var(--wk-s3);
  }
  .exp-btns {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
    margin-top: var(--wk-s3);
  }
  .f.exp-btns {
    margin: 0;
  }
  /* P5.S3: the device panel's Notification row and sheet, the editor's volume per device. */
  .nrow {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    width: 100%;
    margin-top: var(--wk-s3);
    padding: var(--wk-s3) 0 0;
    border-top: var(--wk-hair) solid var(--wk-divider);
    text-align: left;
    color: var(--wk-text);
  }
  .nrow .rl {
    flex: 1;
    min-width: 0;
  }
  .nrow svg {
    color: var(--wk-text-2);
    flex: none;
  }
  .f0.tw {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--wk-s3);
    margin-top: var(--wk-s2);
  }
  .lbl.m0,
  .s.m0 {
    margin: 0;
  }
  .npv {
    background: var(--wk-surface-2);
    border-radius: var(--wk-radius-s);
    padding: var(--wk-s3);
    font-size: var(--wk-fs-body);
    color: var(--wk-text);
  }
  .npv .nh {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
  }
  .npv .nh b {
    font-weight: 600;
    letter-spacing: var(--wk-caps);
  }
  .npv .nh .s {
    margin-left: auto;
    font-size: var(--wk-fs-xs);
  }
  .npv .ap {
    width: var(--wk-icon);
    height: var(--wk-icon);
    border-radius: var(--wk-s1);
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
  }
  .npv .nt {
    font-weight: 600;
    margin-top: var(--wk-s2);
    overflow-wrap: anywhere;
  }
  .npv .nm {
    margin-top: var(--wk-s1);
    overflow-wrap: anywhere;
  }
  .npv .nb {
    display: flex;
    gap: var(--wk-s2);
    margin-top: var(--wk-s2);
  }
  .npv .nb span {
    flex: 1;
    text-align: center;
    padding: var(--wk-s2);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface);
    font-weight: 500;
  }
  .vol {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .vol .row0 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--wk-s1) var(--wk-s2);
  }
  .dk {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-icon-box);
    height: var(--wk-icon-box);
    border-radius: var(--wk-radius);
    background: var(--wk-surface-2);
    color: var(--wk-accent);
  }
  .row.off .dk {
    color: var(--wk-text-2);
  }
  .picklist .row {
    padding-left: 0;
    padding-right: 0;
  }
  .devlist {
    list-style: none;
    margin: var(--wk-s2) 0;
  }
  .devlist li {
    display: flex;
    justify-content: space-between;
    padding: var(--wk-s1) 0;
    font-size: var(--wk-fs-body);
  }

  /* ----- sounds ----- */
  .up {
    display: flex;
    gap: var(--wk-s3);
    align-items: center;
    margin-top: var(--wk-s4);
    padding: var(--wk-s4);
    border: var(--wk-line) dashed var(--wk-off);
    border-radius: var(--wk-radius);
    cursor: pointer;
  }
  .up.drag,
  .up:focus-within {
    border-color: var(--wk-accent);
  }
  .up > .ic {
    color: var(--wk-accent);
  }
  .up b {
    font-size: var(--wk-fs-name);
    font-weight: 500;
  }
  .pl {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-play);
    height: var(--wk-play);
    border-radius: 50%;
    background: var(--wk-accent);
    color: var(--wk-accent-text);
  }
  .pl::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-play)) / -2);
  }
  .pl .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .snd {
    align-items: flex-start;
  }
  .snd > .pl,
  .snd > .snd-acts {
    margin-top: calc(var(--wk-s1) * -1);
  }
  .snd .rl {
    padding-top: var(--wk-s1);
  }
  .item {
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .item:last-child {
    border-bottom: none;
  }
  .item .row {
    border-bottom: none;
  }
  .help {
    margin: 0 var(--wk-s4) var(--wk-s3) var(--wk-help-indent);
    padding: var(--wk-s3);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-2);
  }
  .help b {
    display: block;
    font-weight: 600;
  }
  .help ol,
  .helptext ol {
    margin: var(--wk-s2) 0 var(--wk-s2) var(--wk-s4);
  }
  .help li {
    margin: var(--wk-s1) 0;
  }
  .help p {
    color: var(--wk-text-2);
    margin-top: var(--wk-s1);
  }
  .help p.warn {
    color: var(--wk-danger);
  }
  .helptext {
    margin-top: var(--wk-s3);
  }
  .addline {
    display: flex;
    gap: var(--wk-s2);
    margin-top: var(--wk-s3);
  }

  /* ----- look of the view ----- */
  .sws {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--wk-s2);
  }
  .sw {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--wk-s1);
    padding: var(--wk-s1) 0;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
  }
  .sw i {
    width: var(--wk-swatch);
    height: var(--wk-swatch);
    border-radius: 50%;
    border: var(--wk-ring-outline) solid transparent;
    background-clip: padding-box;
  }
  .sw.on i {
    border-color: var(--wk-text);
    box-shadow: inset 0 0 0 var(--wk-line) var(--wk-surface);
  }
  .sw b {
    font-weight: 500;
  }
  .sw.on b {
    color: var(--wk-text);
  }
  .custom {
    margin-top: var(--wk-s3);
  }
  .custom.on {
    border-color: var(--wk-text);
  }
  .custom label {
    font-size: var(--wk-fs-name);
  }
  .hex {
    width: calc(var(--wk-input-min) - var(--wk-s5));
    border: 0;
    background: transparent;
    color: var(--wk-text-2);
    font-size: var(--wk-fs-2);
    text-align: right;
  }
  .colorpick {
    width: var(--wk-av);
    height: var(--wk-av);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  /* ----- sheets, snackbar ----- */
  .scrim {
    position: fixed;
    inset: 0;
    z-index: var(--wk-z-sheet);
    background: var(--wk-scrim);
  }
  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: var(--wk-z-sheet);
    max-width: var(--wk-form-max);
    max-height: var(--wk-sheet-max-h);
    margin: 0 auto;
    overflow-y: auto;
    padding: var(--wk-s2) var(--wk-s4) var(--wk-s5);
    border-radius: var(--wk-radius-l) var(--wk-radius-l) 0 0;
    background: var(--wk-surface);
    box-shadow: var(--wk-elevation);
  }
  .grab {
    width: var(--wk-grab-w);
    height: var(--wk-grab-h);
    margin: 0 auto var(--wk-s1);
    border-radius: var(--wk-pill);
    background: var(--wk-off);
  }
  .sh-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .sh-t {
    font-size: var(--wk-fs-sheet);
    font-weight: 600;
  }
  .sheet .segpick {
    margin-bottom: var(--wk-s2);
  }
  .prow2 {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    width: 100%;
    padding: var(--wk-s2) var(--wk-s2);
    border-radius: var(--wk-radius);
  }
  .prow2.sel {
    background: var(--wk-surface-2);
  }
  .dot {
    width: var(--wk-s3);
    height: var(--wk-s3);
    border-radius: 50%;
    background: var(--wk-accent);
  }
  .snack {
    position: fixed;
    left: var(--wk-s4);
    right: var(--wk-s4);
    bottom: var(--wk-s4);
    z-index: var(--wk-z-snack);
    max-width: var(--wk-snack-max);
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s1) var(--wk-s2) var(--wk-s1) var(--wk-s4);
    min-height: var(--wk-touch);
    border-radius: var(--wk-radius-s);
    background: var(--wk-text);
    color: var(--wk-surface);
    box-shadow: var(--wk-elevation);
  }
  .snack span {
    flex: 1;
  }
  .snack .lnk {
    padding: 0 var(--wk-s3);
    color: var(--wk-accent);
    font-size: var(--wk-fs-body);
    font-weight: 600;
  }

  /* ----- alarm editor ----- */
  .editor {
    padding-top: 0;
  }
  .ebar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: var(--wk-form-max);
    margin: 0 auto;
    padding: var(--wk-s1) 0;
  }
  .ebar h2 {
    font-size: var(--wk-fs-name);
    font-weight: 600;
  }
  .tboxes {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--wk-s3);
    margin-top: var(--wk-s3);
    user-select: none;
  }
  .tbox {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--wk-box-w);
    height: var(--wk-box-h);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-box);
    line-height: 1;
    touch-action: none;
    cursor: ns-resize;
  }
  .tsep {
    font-size: var(--wk-fs-box);
    line-height: 1;
    color: var(--wk-text-2);
  }
  .s.c,
  .hint.c {
    text-align: center;
  }
  .danger {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--wk-s2);
    width: 100%;
    min-height: var(--wk-touch);
    margin-top: var(--wk-s3);
    color: var(--wk-danger);
    font-size: var(--wk-fs-name);
    font-weight: 500;
  }
  .danger .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }

  /* ----- ringing ----- */
  .ring {
    position: fixed;
    inset: 0;
    z-index: var(--wk-z-ring);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--wk-s7) var(--wk-s5) var(--wk-s5);
    background: var(--wk-ring-bg);
    color: var(--wk-ring-text);
    overflow: auto;
  }
  .ring.in-panel {
    position: relative;
    inset: auto;
    min-height: 100%;
  }
  .r-top {
    display: flex;
    gap: var(--wk-s2);
    align-items: center;
    font-size: var(--wk-fs-ring-top);
    font-weight: 500;
  }
  .r-time {
    font-size: var(--wk-fs-ring);
    line-height: 1;
    margin-top: var(--wk-s6);
  }
  .r-sub {
    font-size: var(--wk-fs-name);
    margin-top: var(--wk-s3);
    text-align: center;
  }
  /* v0.6: what rang a timer alarm ("Pasta: Kitchen speaker finished"). */
  .r-det {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--wk-s2);
    margin-top: var(--wk-s2);
    font-size: var(--wk-fs-name);
    font-weight: 500;
    text-align: center;
  }
  .r-det svg {
    flex: none;
    width: var(--wk-icon);
    height: var(--wk-icon);
  }
  .r-btns {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s4);
    width: 100%;
    max-width: var(--wk-form-max);
    margin-top: auto;
    padding-top: var(--wk-s5);
  }
  .r-snz,
  .r-stop {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: var(--wk-radius);
    font-size: var(--wk-fs-ring-btn);
    font-weight: 600;
    text-align: center;
  }
  .r-snz {
    height: var(--wk-h-snooze);
    background: var(--wk-snooze-bg);
    color: var(--wk-snooze-text);
  }
  .r-snz small {
    font-size: var(--wk-fs-name);
    font-weight: 500;
  }
  .r-snz:disabled {
    opacity: 0.75;
  }
  .r-stop {
    height: var(--wk-h-stop);
    background: var(--wk-stop-bg);
    border: var(--wk-line) solid var(--wk-stop-border);
    color: var(--wk-ring-text);
  }
  .r-stop.big {
    height: var(--wk-h-snooze);
    background: var(--wk-snooze-bg);
    color: var(--wk-snooze-text);
  }
  .r-foot {
    font-size: var(--wk-fs-xs);
    margin-top: var(--wk-s4);
    text-align: center;
  }
  /* v0.6 (P6.S6): the Ringing dashboard card: the ringing screen inside the card, smaller. */
  .ring.in-card {
    position: relative;
    inset: auto;
    z-index: auto;
    padding: var(--wk-s4);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow);
  }
  .ring.in-card .r-time {
    font-size: var(--wk-fs-ring-card);
    margin-top: var(--wk-s3);
  }
  .ring.in-card .r-btns {
    gap: var(--wk-s3);
    padding-top: var(--wk-s4);
  }
  .ring.in-card .r-snz,
  .ring.in-card .r-stop.big {
    height: var(--wk-h-snooze-card);
  }
  .ring.in-card .r-stop {
    height: var(--wk-h-stop-card);
  }
  .ring.in-card .r-foot {
    margin-top: var(--wk-s3);
  }
  .ring :focus-visible {
    outline-color: var(--wk-ring-text);
  }
  .ring.wide {
    display: grid;
    container-type: inline-size;
    grid-template-columns: minmax(0, 1fr) min(var(--wk-ring-btns-bed), var(--wk-ring-btns-share));
    grid-template-rows: auto 1fr auto auto auto;
    column-gap: var(--wk-s6);
    align-items: center;
    padding: var(--wk-s5) var(--wk-s6);
  }
  .ring.wide .r-top,
  .ring.wide .r-time,
  .ring.wide .r-sub,
  .ring.wide .r-det,
  .ring.wide .r-foot {
    grid-column: 1;
    margin: 0;
    text-align: left;
  }
  .ring.wide .r-time {
    font-size: min(var(--wk-fs-ring-bed), var(--wk-ring-time-fit));
  }
  .ring.wide .r-foot {
    margin-top: var(--wk-s2);
  }
  .ring.wide .r-det {
    justify-content: flex-start;
  }
  .ring.wide .r-btns {
    grid-column: 2;
    grid-row: 1 / 6;
    margin: 0;
    padding: 0;
    justify-content: center;
  }
  .ring.wide .r-snz,
  .ring.wide .r-stop.big {
    height: var(--wk-h-snooze-bed);
  }
  .ring.wide .r-stop {
    height: var(--wk-h-stop-bed);
  }

  /* ----- bedside ----- */
  .bed {
    display: flex;
    gap: var(--wk-s5);
    height: 100%;
    padding: var(--wk-s5);
    background: var(--wk-bg);
  }
  :host(:not([panel])) .bed {
    height: auto;
    min-height: calc(var(--wk-fs-clock-bed) * 2.6);
    border-radius: var(--wk-radius);
  }
  .bl {
    display: flex;
    flex-direction: column;
    flex: none;
    container-type: inline-size;
    width: min(var(--wk-bed-left), var(--wk-bed-left-share));
    padding: var(--wk-s4);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
  }
  .prow {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    flex-wrap: wrap;
  }
  .pc {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    padding: var(--wk-s1) var(--wk-s3) var(--wk-s1) var(--wk-s1);
    border-radius: var(--wk-pill);
    font-size: var(--wk-fs-body);
  }
  .pc b {
    font-weight: 500;
  }
  .pc.sel {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
  }
  .pc.sel .av {
    background: color-mix(in srgb, var(--wk-accent-text) 35%, transparent);
    color: inherit;
  }
  .b-clock {
    font-size: min(var(--wk-fs-clock-bed), var(--wk-clock-fit));
    line-height: 1;
    margin-top: var(--wk-s5);
  }
  .b-next {
    margin-top: var(--wk-s3);
    font-size: var(--wk-fs-big);
    color: var(--wk-accent);
  }
  .b-acts {
    display: flex;
    gap: var(--wk-s2);
    margin-top: auto;
    padding-top: var(--wk-s3);
  }
  .br {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
  }

  /* ----- wide (panel on a large screen) ----- */
  :host([layout="wide"]) .app {
    padding-left: var(--wk-s5);
    padding-right: var(--wk-s5);
  }
  :host([layout="wide"]) .appbar,
  :host([layout="wide"]) .tabs {
    margin-left: calc(var(--wk-s5) * -1);
    margin-right: calc(var(--wk-s5) * -1);
    padding-left: var(--wk-s5);
    padding-right: var(--wk-s5);
  }
  :host([layout="wide"]) .tabs {
    justify-content: center;
  }
  :host([layout="wide"]) .tab {
    flex: 0 1 var(--wk-input-min);
  }

  /* ----- v0.3 pieces (P3.S6) ----- */
  .f.row0 > .pn {
    white-space: nowrap;
  }
  .actions + .card {
    margin-top: var(--wk-s3);
  }
  .al .t {
    font-size: var(--wk-fs-row);
  }
  .al .t.ev,
  .t.ev {
    font-size: var(--wk-fs-big);
  }
  .t small {
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    font-weight: 400;
  }
  .nm {
    font-weight: 500;
    color: var(--wk-text);
  }
  .tag {
    display: inline-flex;
    align-items: center;
    flex: none;
    padding: 0 var(--wk-s2);
    min-height: calc(var(--wk-chip-h) * 0.66);
    border-radius: var(--wk-pill);
    background: var(--wk-surface-2);
    color: var(--wk-text-2);
    font-size: var(--wk-fs-xs);
    font-weight: 500;
    margin-left: var(--wk-s1);
  }
  .lnk.inl {
    display: inline;
    min-height: 0;
    padding: 0;
    font-size: inherit;
  }
  .lnk.small-lnk {
    min-height: var(--wk-touch);
    font-size: var(--wk-fs-2);
    justify-content: flex-start;
  }
  .ib.acc {
    color: var(--wk-accent);
  }
  .pad-v {
    padding: var(--wk-s2) 0;
  }
  .conds {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .conds .segpick {
    margin-bottom: var(--wk-s1);
  }
  .conds.greyed .crow {
    opacity: 0.6;
  }
  .crow {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .crow-b {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    flex: 1;
    min-width: 0;
    min-height: var(--wk-touch);
    padding: var(--wk-s1) 0;
  }
  .crow-b .pn {
    flex: 1;
    min-width: 0;
  }
  .conds > .lnk {
    align-self: flex-start;
  }
  .s.now {
    margin-top: var(--wk-s2);
  }
  .offrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--wk-s2);
    margin: var(--wk-s2) 0;
  }
  .offrow .segpick {
    flex: 1;
    min-width: var(--wk-input-min);
  }
  /* Rings on (DESIGN.md v0.4 13): the name on its own line, the sound select below, full width. */
  .devpick {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .row0 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
  }
  .devpick .selwrap {
    width: 100%;
    min-width: 0;
  }
  .devpick > .s,
  .devpick > .vol {
    margin: 0 0 0 calc(var(--wk-icon-s) + var(--wk-s3));
  }
  .chk {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    min-height: var(--wk-touch);
    flex: 1;
    min-width: 0;
  }
  .devpick.off .pn {
    color: var(--wk-text-2);
  }
  .arow {
    gap: var(--wk-s3);
  }
  .exp.wrap {
    flex-wrap: wrap;
  }
  .in.short {
    width: var(--wk-input-min);
    flex: none;
  }
  .formsheet {
    padding-top: var(--wk-s2);
  }
  .ebar.sh {
    padding-top: 0;
  }
  .form-sheet {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    padding-bottom: var(--wk-s3);
  }
  .form-sheet > .lbl,
  .form-sheet .f > .lbl {
    margin-top: var(--wk-s2);
  }
  /* "Any action" (P4.S8): one field of the action's description per block. */
  .anyf {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .anyf > .lbl {
    margin-top: var(--wk-s2);
  }
  .anyf .f.row0.tight {
    padding-top: var(--wk-s2);
  }
  .numunit {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    flex: none;
  }
  .durrow {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
  }
  .durrow .in.short {
    width: calc(var(--wk-touch) * 1.4);
  }
  .lnk.start {
    align-self: flex-start;
  }
  textarea.in.area {
    min-height: calc(var(--wk-touch) * 2);
    padding: var(--wk-s2) var(--wk-s3);
    font: inherit;
    color: inherit;
    resize: vertical;
  }
  textarea.in:focus {
    outline: none;
    border-color: var(--wk-accent);
  }
  .form-sheet .f:not(.row0) {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .helpsheet p {
    margin: 0 0 var(--wk-s3);
    line-height: 1.45;
  }
  .btn.wide {
    width: 100%;
    justify-content: center;
  }
  .br {
    display: flex;
    flex-direction: column;
  }
  .br .tabs {
    margin: 0 0 var(--wk-s2);
    border-radius: var(--wk-radius) var(--wk-radius) 0 0;
  }
  .br-body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .trow .ic:last-child {
    color: var(--wk-text-2);
  }

  /* ----- v0.4 pieces (P4.S5) ----- */
  .rep.dash {
    background: transparent;
    border: var(--wk-hair) dashed var(--wk-text-2);
  }
  .rep.dash.on {
    background: var(--wk-accent);
    border-color: var(--wk-accent);
  }
  .rep .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .mrow {
    gap: var(--wk-s3);
  }
  .mrow .mi {
    display: flex;
    flex: none;
  }
  .mrow > .lnk {
    flex: none;
  }
  .pn.plain {
    padding: var(--wk-s1) var(--wk-s1) var(--wk-s2);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .s .ic,
  .s.warn .ic {
    width: var(--wk-fs-2);
    height: var(--wk-fs-2);
    vertical-align: -2px;
  }
  .f .stepper + .segpick,
  .f .segpick + .s,
  .f .stepper + .segpick + .s {
    margin-top: var(--wk-s2);
  }
  .f > .lbl + .stepper {
    align-self: flex-start;
  }
  /* Light actions (DESIGN.md v0.5, Action form): swatches, the fade's ramp, the custom colour. */
  .dot {
    display: inline-block;
    flex: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1px solid var(--wk-divider);
  }
  .dot.big {
    width: 28px;
    height: 28px;
    border-radius: var(--wk-s2);
  }
  .sw-l {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
  }
  .ramp {
    position: relative;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    margin: var(--wk-s2) 0;
    border: 1px solid var(--wk-divider);
  }
  .ramp i {
    position: absolute;
    inset: 0;
  }
  .hexrow {
    justify-content: flex-start;
    gap: var(--wk-s3);
  }
  .hexrow .pn {
    flex: 1;
  }
  .hexrow .in.short {
    width: 7.5em;
  }
  /* 24 h number boxes of time windows (DESIGN.md v0.4 17). */
  .trow24 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s1) 0;
  }
  .trow24 > .lbl {
    margin: 0;
  }
  .tboxes.sm {
    margin: 0;
    gap: var(--wk-s2);
  }
  /* v0.6.2: a time box with arrows above and below for a mouse or trackpad (hidden on touch). */
  .tcol {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  .tarrow {
    display: none;
    width: var(--wk-box-w);
    justify-content: center;
    padding: var(--wk-s1) 0;
    color: var(--wk-text-2);
    border-radius: var(--wk-radius-s);
  }
  .tarrow:hover {
    color: var(--wk-text);
    background: var(--wk-surface-2);
  }
  .mouse-only {
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    .tarrow {
      display: flex;
    }
    .mouse-only {
      display: block;
    }
    .touch-only {
      display: none;
    }
  }
  .tbox.sm {
    width: var(--wk-box-s-w);
    height: var(--wk-box-s-h);
    font-size: var(--wk-fs-prayer);
  }
  .tsep.sm {
    font-size: var(--wk-fs-name);
  }
  .up + .card {
    margin-top: var(--wk-s3);
  }
  #wk-sounds {
    scroll-margin-top: var(--wk-s3);
  }
  /* v0.4 View 2 (P4.S6): condition sets, action entries */
  .tag.on {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
  }
  .lnk.below {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    min-height: var(--wk-touch);
    margin: 0 0 var(--wk-s2) var(--wk-s1);
  }
  .ebar h2.clip {
    flex: 1;
    min-width: 0;
    padding: 0 var(--wk-s2);
    text-align: center;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .namerow {
    display: flex;
    gap: var(--wk-s2);
    align-items: center;
  }
  .namerow .in {
    flex: 1;
    min-width: 0;
  }
  .pad-h {
    padding: 0 var(--wk-s1);
  }
  .danger:disabled {
    opacity: 0.45;
    cursor: default;
  }

  /* ----- the setup flow (DESIGN.md v0.4 18 to 23) ----- */
  .setup {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    min-height: var(--wk-full-h);
    padding-top: var(--wk-s4);
    padding-bottom: 0;
    max-width: var(--wk-form-max);
    margin: 0 auto;
    /* .app clips (overflow hidden), which would pin the sticky Back and Next to the page's end. */
    overflow: visible;
  }
  :host(:not([panel])) .setup {
    min-height: 0;
  }
  .su-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s2);
  }
  .su-bars {
    display: flex;
    gap: var(--wk-s1);
  }
  .su-bars i {
    flex: 1;
    height: var(--wk-su-bar-h);
    border-radius: var(--wk-pill);
    background: var(--wk-off);
  }
  .su-bars i.on {
    background: var(--wk-accent);
  }
  .su-t {
    font-size: var(--wk-fs-setup);
    font-weight: 500;
    margin-top: var(--wk-s3);
  }
  .su-sub:empty {
    display: none;
  }
  .su-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--wk-s3);
  }
  .su-opts {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
  }
  .su-opt {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s3);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
    border: var(--wk-line) solid transparent;
    min-height: var(--wk-touch);
  }
  .su-opt.on {
    border-color: var(--wk-accent);
  }
  .su-opt .rl,
  .su-dev .rl {
    min-width: 0;
    flex: 1;
  }
  .su-opt .pn {
    font-weight: 500;
  }
  .su-opt > .ic {
    color: var(--wk-accent);
  }
  .su-note {
    padding: 0 var(--wk-s1);
  }
  .su-form {
    padding-bottom: 0;
  }
  .su-foot {
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
    margin: 0 calc(var(--wk-s4) * -1);
    padding: var(--wk-s3) var(--wk-s4);
    background: var(--wk-bg);
  }
  .setup .btn:disabled,
  .setup .lnk:disabled {
    opacity: 0.45;
  }
  .su-foot .btn {
    min-width: calc(var(--wk-touch) * 2);
  }
  .su-check {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-chip-h);
    height: var(--wk-chip-h);
    border-radius: var(--wk-radius-s);
    border: var(--wk-line) solid var(--wk-off);
    color: var(--wk-accent-text);
  }
  .su-check::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-chip-h)) / -2);
  }
  .su-check.on {
    background: var(--wk-accent);
    border-color: var(--wk-accent);
  }
  .su-val {
    text-align: right;
    min-width: 0;
  }
  .su-over {
    position: relative;
    min-height: var(--wk-full-h);
  }
  :host(:not([panel])) .su-over {
    min-height: calc(var(--wk-su-card-top) * 2);
  }
  .su-dim {
    opacity: var(--wk-su-dim);
    pointer-events: none;
  }
  .su-card {
    position: absolute;
    top: var(--wk-su-card-top);
    left: var(--wk-s3);
    right: var(--wk-s3);
    max-width: var(--wk-form-max);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    padding: var(--wk-s4);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    border: var(--wk-line) solid var(--wk-accent);
  }
  .su-card .pn {
    font-size: var(--wk-fs-name);
    font-weight: 600;
  }
  .su-card p {
    line-height: 1.4;
  }
  .su-cfoot {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    margin-top: var(--wk-s2);
  }
  .su-see {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    padding: var(--wk-s3) var(--wk-s4);
  }

  /* ----- v0.5 fixes (P5.S2) ----- */
  .look-card {
    margin-top: var(--wk-s3);
  }
  .su-see {
    padding-bottom: var(--wk-s4);
  }
  .chips.kinds {
    margin: var(--wk-s3) 0 var(--wk-s4);
  }
  .chips.kinds + .hint {
    margin-top: 0;
  }
  .rep .pe {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    margin-inline-start: var(--wk-s1);
    opacity: 0.8;
  }
  /* 320 px rows line up (v0.4 notes): the next line reads as one text, the sound row keeps its
     name wide with Rename and Delete stacked, the usual-sound select ends with an ellipsis. */
  .trow .s2 {
    display: block;
  }
  .snd-acts {
    display: flex;
    flex: none;
  }
  :host([tight]) .snd-acts {
    flex-direction: column;
  }
  .snd .lnk.small {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    white-space: nowrap;
  }
  .snd .pn {
    overflow-wrap: anywhere;
  }
  .selwrap select {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .anyro {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .anyro .lbl {
    margin-top: var(--wk-s2);
  }
  .pick-help {
    margin-top: var(--wk-s2);
  }
  .sec > .lnk {
    flex: none;
    white-space: nowrap;
  }
  /* ----- v0.5 (P5.S6): folding editor sections (Q17), groups by place, Settings sub-cards ----- */
  .fold {
    margin-top: var(--wk-s3);
    text-align: left;
    color: inherit;
  }
  .fold .ic {
    flex: none;
    color: var(--wk-text-2);
  }
  .fh {
    font-size: var(--wk-fs-2);
    font-weight: 600;
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps);
  }
  .foldh {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    color: var(--wk-text-2);
  }
  .foldh .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  /* v0.6.1: a label that never wraps beside its select */
  .pn.keep {
    flex: none;
    white-space: nowrap;
  }
  /* v0.6.1: sounds only on the devices, each with its length. */
  .typedrows {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    margin-bottom: var(--wk-s2);
  }
  .typedrow {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    min-height: var(--wk-touch);
  }
  .typedrow .pn {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .typedlen {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
  }
  .typedlen .in.num {
    width: 5.5em;
  }
  /* v0.6.1: an open section is one card: its title row, then its body with the inner cards flat. */
  .foldbox {
    margin-top: var(--wk-s3);
  }
  .foldbox > .foldtop {
    padding-top: var(--wk-s2);
    padding-bottom: var(--wk-s2);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .foldbox > .foldtop .foldh {
    justify-content: center;
    align-items: flex-start;
    text-align: left;
    color: inherit;
  }
  .foldbox > .foldtop .foldi {
    flex: none;
    color: var(--wk-text-2);
    background: none;
  }
  .foldbox > .card {
    box-shadow: none;
    border-radius: 0;
    background: transparent;
    margin: 0;
  }
  .foldbox > .card + .card,
  .foldbox > .card + .hint + .card {
    border-top: var(--wk-hair) solid var(--wk-divider);
  }
  .foldbox > .hint {
    margin: var(--wk-s2) var(--wk-s4) var(--wk-s3);
  }
  .row.grp {
    padding-top: var(--wk-s2);
    padding-bottom: var(--wk-s1);
    background: var(--wk-surface-2);
  }
  .row.grp .s {
    margin: 0;
    font-weight: 500;
  }
  .row.grp.off .s {
    color: var(--wk-text-2);
    font-style: italic;
  }
  .card.sub {
    margin-top: var(--wk-s3);
  }
  .row.subh {
    padding-bottom: var(--wk-s2);
  }
  .row > .f.row0 {
    flex: 1;
    min-width: 0;
  }
  .chk.gate {
    align-items: flex-start;
    text-align: left;
    padding: var(--wk-s1) 0;
  }
  .chk.gate .ic {
    flex: none;
    margin-top: var(--wk-line);
  }
  .card .row .lnk {
    align-self: flex-start;
  }

  /* ----- big screens (RULES.md 20, P5.S7): folds and tablets 600 px and up, desktops 1024 px and up ----- */
  /* The content column grows; lists go two columns where the column has room (a container query, so
     the bedside layout's right side follows its own width). Container widths cannot be tokens. */
  .content,
  .br-body {
    container: wk-list / inline-size;
  }
  :host([layout="wide"]) .content {
    max-width: var(--wk-content-wide);
  }
  @container wk-list (min-width: 680px) {
    .card.list2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    /* Lines between the cells: each cell draws its right and bottom edge; the card clips the outer ones. */
    .card.list2 > .row,
    .card.list2 > .item,
    .card.list2 > .exp {
      border-bottom: 0;
      box-shadow: var(--wk-hair) var(--wk-hair) 0 var(--wk-divider);
    }
    .card.list2 > .row.open,
    .card.list2 > .exp,
    .card.list2 > .row.s {
      grid-column: 1 / -1;
    }
  }
  @container wk-list (min-width: 900px) {
    .setcols {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0 var(--wk-s5);
      align-items: start;
    }
  }
  /* The alarm editor: when on the left, the open sections on the right (app.cols, app.desk). */
  :host([cols]) .editor .ebar {
    max-width: var(--wk-content-wide);
  }
  .ecols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--wk-s5);
    align-items: start;
    max-width: var(--wk-content-wide);
    margin: 0 auto;
  }
  .ecols {
    grid-template-rows: auto 1fr;
    row-gap: 0;
  }
  .ecols.desk {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  }
  .ecol-r {
    grid-column: 2;
    grid-row: 1 / span 2;
  }
  .ecol-end {
    grid-column: 1;
    grid-row: 2;
    align-self: start;
  }
  .ecol-r.two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--wk-s5);
    align-items: start;
  }
  .ecol {
    min-width: 0;
  }
  .ecol > .sec:first-child {
    margin-top: 0;
  }
  /* Denser fields in the columns, so a whole alarm fits a desktop screen. */
  :host([cols]) .editor .form .f {
    padding-top: var(--wk-s2);
    padding-bottom: var(--wk-s2);
  }
  :host([cols]) .editor .ecol .sec {
    margin-top: var(--wk-s2);
  }
  /* v0.6.2: a section title followed by a card is that card's header, not text on the background. */
  .sec:has(+ .card) {
    margin: var(--wk-s4) 0 0;
    min-height: 0;
    padding: var(--wk-s2) var(--wk-s4);
    background: var(--wk-surface);
    border-radius: var(--wk-radius) var(--wk-radius) 0 0;
    border-bottom: var(--wk-hair) solid var(--wk-divider);
    box-shadow: var(--wk-shadow);
  }
  :host([cols]) .editor .ecol .sec:has(+ .card) {
    margin-top: var(--wk-s2);
  }
  /* A section title folds its card on a phone (v0.6.2); big screens show every card. */
  .sech {
    flex: 1;
    display: flex;
  }
  .secfold {
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
    flex: 1;
    text-align: left;
    color: inherit;
  }
  .secfold .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    color: var(--wk-text-2);
    transform: rotate(180deg);
    transition: transform 0.15s;
  }
  :host(:not([cols])) .sec:has(+ .card) .secfold {
    min-height: var(--wk-touch);
  }
  .sec.closed .secfold .ic {
    transform: none;
  }
  .sec:not(:has(+ .card)) .secfold .ic,
  .sec:has(+ .card :is(.warn, .mrow, .warnbox)) .secfold .ic {
    display: none;
  }
  .sec.closed:has(+ .card):not(:has(+ .card :is(.warn, .mrow, .warnbox))) {
    border-radius: var(--wk-radius);
    border-bottom: none;
  }
  .sec.closed + .card:not(:has(.warn, .mrow, .warnbox)) {
    display: none;
  }
  .sec + .card {
    margin-top: 0;
    border-top-left-radius: 0;
    border-top-right-radius: 0;
  }
  /* The devices not chosen: the label and its chips flow as one wrapping row. */
  .devmore {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--wk-s2);
  }
  .devmore .chips {
    display: contents;
  }
  .devmore .lbl {
    margin: 0;
  }
  :host([cols]) .editor {
    padding-bottom: var(--wk-s3);
  }
  /* Sheets open as dialogs centred on the view's box (the panel beside Home Assistant's sidebar). */
  :host([layout="wide"]) .sheet,
  :host([layout="bedside"]) .sheet {
    top: 0;
    bottom: 0;
    left: calc(var(--wk-view-l) + (var(--wk-view-w) - var(--wk-dlg-w)) / 2);
    right: auto;
    width: var(--wk-dlg-w);
    height: -webkit-fit-content;
    height: fit-content;
    max-height: var(--wk-dlg-max-h);
    margin: auto 0;
    border-radius: var(--wk-radius-l);
  }
  /* The snackbar follows the view's box too (review 56a, 6). */
  :host([layout="wide"]) .snack,
  :host([layout="bedside"]) .snack {
    left: calc(var(--wk-view-l) + (var(--wk-view-w) - var(--wk-snack-w)) / 2);
    right: auto;
    width: var(--wk-snack-w);
    margin: 0;
  }
  :host([layout="wide"]) .sheet > .grab,
  :host([layout="bedside"]) .sheet > .grab {
    visibility: hidden;
  }
  /* The setup flow: a card centred on the view, its Back and Next at the card's foot. */
  .su-wrap {
    display: flex;
    flex-direction: column;
    min-height: var(--wk-full-h);
    padding: var(--wk-s5);
    background: var(--wk-bg);
  }
  :host(:not([panel])) .su-wrap {
    min-height: 0;
    border-radius: var(--wk-radius);
  }
  :host .su-wrap > .setup.app {
    width: 100%;
    min-height: 0;
    margin: auto;
    padding: var(--wk-s5) var(--wk-s5) 0;
    border-radius: var(--wk-radius-l);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
  }
  .su-wrap .su-foot {
    margin: 0 calc(var(--wk-s5) * -1);
    padding: var(--wk-s3) var(--wk-s5) var(--wk-s4);
    border-radius: 0 0 var(--wk-radius-l) var(--wk-radius-l);
    background: var(--wk-surface);
  }
  .su-wrap .card,
  .su-wrap .su-opt {
    background: var(--wk-bg);
    box-shadow: none;
  }

  /* ----- the small dashboard cards (v0.6, P6.S6; DESIGN.md "v0.6 cards") ----- */
  .sc-next {
    container-type: inline-size;
  }
  .sc-next .hero {
    margin-top: 0;
  }
  /* A narrow card (a half-width column on a phone): the words go under the time. */
  @container (max-width: 300px) {
    .sc-next .hero-s {
      grid-column: 1 / 3;
      margin-top: var(--wk-s1);
    }
  }
  .sc-head {
    padding: var(--wk-s3) var(--wk-s4) 0;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps-wide);
  }
  .sc-warn {
    margin: var(--wk-s2) var(--wk-s4) 0;
  }
  .sc-line {
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
  }
`;
