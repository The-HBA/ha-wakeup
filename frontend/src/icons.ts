/** Line icons (24 x 24 paths); size and colour come from CSS. */
import { svg, type SVGTemplateResult } from "lit";

const PATHS = {
  plus: svg`<path d="M12 5v14M5 12h14"/>`,
  play: svg`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,
  pause: svg`<path d="M8 5v14M16 5v14"/>`,
  chev: svg`<path d="M9 6l6 6-6 6"/>`,
  down: svg`<path d="M6 9l6 6 6-6"/>`,
  up: svg`<path d="M6 15l6-6 6 6"/>`,
  trash: svg`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,
  edit: svg`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,
  upload: svg`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,
  phone: svg`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,
  bell: svg`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,
  sun: svg`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,
  speaker: svg`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,
  music: svg`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,
  alarm: svg`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,
  siren: svg`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,
  script: svg`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,
  voice: svg`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,
  person: svg`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,
  cog: svg`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,
  info: svg`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,
  download: svg`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,
  close: svg`<path d="M6 6l12 12M18 6L6 18"/>`,
  minus: svg`<path d="M5 12h14"/>`,
  restore: svg`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,
  moon: svg`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`,
};

export type IconName = keyof typeof PATHS;

export function icon(name: IconName, cls = ""): SVGTemplateResult {
  return svg`<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
}
