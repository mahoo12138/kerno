import { registerIcons } from './registry.js';

/**
 * Extended Kerno SVG icon pack — 67 icons crafted in the Kerno design language:
 * - Precision 16×16 optical grid with unified 1.5px stroke weight.
 * - Signature 45° chamfered geometry on enclosures, panels, chips, and badges.
 * - Crisp structural anchor nodes and faceted silhouettes.
 *
 * Automatically lazy-loaded by `<k-icon>` on first reference, or eagerly
 * registered via `registerKernoIcons()` from `@kerno/primitives/icons`.
 */

const s = (d: string, w = 1.5): string =>
  `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

const c = (cx: number, cy: number, r: number, w = 1.5): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;

const dot = (cx: number, cy: number, r = 1.15): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;

export const KERNO_ICONS = {
  // ── Navigation & Structure (Kerno 45° chamfered geometry) ────────────────
  home: s('M2.4 7.4L8 2.4l5.6 5M4 6.2v6.2l1.2 1.2h5.6l1.2-1.2V6.2M6.8 13.6v-3.4h2.4v3.4'),
  dashboard: s(
    'M2.3 3.4l1.1-1.1h2.8l1 1v4.2l-1 1H3.4l-1.1-1.1zM8.8 3.3l1-1h2.8l1.1 1.1v1.9l-1.1 1.1H9.8l-1-1zM2.3 11l1.1-1.1h2.8l1 1v1.7l-1 1H3.4l-1.1-1.1zM8.8 8.8l1-1h2.8l1.1 1.1v3.7l-1.1 1.1H9.8l-1-1z',
    1.4,
  ),
  menu: s('M2.5 4.2h11M2.5 8h8.5M2.5 11.8h11'),
  sidebar: s('M3.4 2.4h9.2l1.4 1.4v8.4l-1.4 1.4H3.4L2 12.2V3.8zM6 2.4v11.2'),
  grid: s(
    'M2.4 2.4h4.4v4.4H2.4zM9.2 2.4h4.4v4.4H9.2zM2.4 9.2h4.4v4.4H2.4zM9.2 9.2h4.4v4.4H9.2z',
    1.4,
  ),
  list:
    dot(3, 4.2, 0.95) + dot(3, 8, 0.95) + dot(3, 11.8, 0.95) + s('M6 4.2h7.6M6 8h7.6M6 11.8h7.6'),
  layers: s('M8 2.2l6 3-6 3-6-3 6-3zM2 8.2l6 3 6-3M2 11.2l6 3 6-3', 1.45),
  'arrow-up': s('M8 13V3.2M4 7l4-4 4 4'),
  'arrow-down': s('M8 3v9.8M4 9l4 4 4-4'),
  'arrow-left': s('M13 8H3.2M7 4L3 8l4 4'),
  'arrow-right': s('M3 8h9.8M9 4l4 4-4 4'),

  // ── Actions & System Controls ────────────────────────────────────────────
  settings:
    s(
      'M6.3 3.8h3.4l2.5 2.5v3.4l-2.5 2.5H6.3L3.8 9.7V6.3zM8 2v1.8M8 12.2V14M2 8h1.8M12.2 8H14M3.7 3.7l1.3 1.3M11 11l1.3 1.3M12.3 3.7L11 5M5 11l-1.3 1.3',
      1.4,
    ) + c(8, 8, 2, 1.4),
  sliders:
    s('M2.2 4.2h3.3M8.5 4.2h5.3M2.2 8h6.8M12 8h1.8M2.2 11.8h2.3M7.5 11.8h6.3') +
    c(7, 4.2, 1.4, 1.4) +
    c(10.5, 8, 1.4, 1.4) +
    c(6, 11.8, 1.4, 1.4),
  filter: s('M2.2 3h11.6L9.4 8.2v4.4l-2.8 1.2V8.2z', 1.45),
  download: s('M8 2.6v8M4.8 7.6L8 10.8l3.2-3.2M2.5 11.2v1.6l1 1h9l1-1v-1.6'),
  share:
    c(12, 3.5, 1.7, 1.4) +
    c(4, 8, 1.7, 1.4) +
    c(12, 12.5, 1.7, 1.4) +
    s('M5.5 7.1l5-2.7M5.5 8.9l5 2.7', 1.4),
  link: s(
    'M6.8 9.2l2.4-2.4M5.4 6.4L3.2 8.6a2.8 2.8 0 004 4l2.2-2.2M10.6 9.6l2.2-2.2a2.8 2.8 0 00-4-4L6.6 5.6',
  ),
  save: s(
    'M2.6 2.4h8.6l2.2 2.2v8l-1 1H3.6l-1-1V2.4zM5.2 2.4v3.4h4.8V2.4M5.2 13.6V9.4h5.6v4.2',
    1.4,
  ),
  'more-vertical': dot(8, 3.5, 1.25) + dot(8, 8, 1.25) + dot(8, 12.5, 1.25),
  power: s('M8 2.2v5.2M4.7 4.2a5.2 5.2 0 106.6 0'),
  lock: s('M3.8 7.2h8.4l1 1v4.4l-1 1H3.8l-1-1V8.2zM5.4 7.2V5a2.6 2.6 0 015.2 0v2.2M8 10v1.2', 1.45),
  unlock: s('M3.8 7.2h8.4l1 1v4.4l-1 1H3.8l-1-1V8.2zM5.4 7.2V5a2.6 2.6 0 014.8-1.4M8 10v1.2', 1.45),
  key: s('M4.5 5.2h2.6l1.5 1.5v2.6l-1.5 1.5H4.5L3 9.3V6.7zM8.6 8h5.2M11.6 8v2.2M13.6 8v1.6', 1.45),
  shield: s('M8 2.1l5.2 2v3.8c0 3-2.2 5.2-5.2 6.1-3-.9-5.2-3.1-5.2-6.1V4.1z', 1.45),
  bell: s(
    'M4.2 7a3.8 3.8 0 017.6 0c0 2.6.9 3.6 1.5 4.2H2.7c.6-.6 1.5-1.6 1.5-4.2zM6.6 13.2a1.6 1.6 0 002.8 0',
    1.45,
  ),
  bookmark: s('M4.2 2.2h7.6l.8.8v10.8L8 11l-4.6 2.8V3z', 1.45),
  tag: s('M2.4 3.4l1-1h4.2l5.8 5.8-4.2 4.2-5.8-5.8V3.4z', 1.45) + dot(5.6, 5.6, 0.9),
  folder: s('M2.2 4.2l1-1h3.4l1.4 1.4h4.8l1 1v6.2l-1 1H3.2l-1-1z', 1.45),
  code: s('M5.4 4.5L2.2 8l3.2 3.5M10.6 4.5L13.8 8l-3.2 3.5M9 3.2L7 12.8'),
  wrench: s(
    'M12.6 4.7a3.2 3.2 0 01-4.3 3.9l-4.1 4.1a1.2 1.2 0 01-1.7-1.7l4.1-4.1a3.2 3.2 0 013.9-4.3L8.8 4.3l1.7 1.7 2.1-1.3z',
    1.45,
  ),

  // ── Voice, Audio & Media (LX04 VoiceHook / Navidrome) ────────────────────
  mic: s(
    'M6.2 2.2h3.6l1 1v4.4l-1 1H6.2l-1-1V3.2zM3.4 7.5a4.6 4.6 0 009.2 0M8 12.1v1.9M5.6 14h4.8',
    1.45,
  ),
  'mic-off': s(
    'M2.2 2.2l11.6 11.6M6.2 2.2h3.6l1 1v3.8M5.2 5.4v2.2l1 1h2.2M3.4 7.5a4.6 4.6 0 007.2 3.8M8 12.1v1.9M5.6 14h4.8',
    1.45,
  ),
  waveform: s('M2.4 6.6v2.8M5.2 4.2v7.6M8 2.2v11.6M10.8 4.6v6.8M13.6 6.6v2.8', 1.55),
  play: s('M4.5 2.7l8.6 5.3-8.6 5.3V2.7z'),
  pause: s('M4.2 3h2.4v10H4.2zM9.4 3h2.4v10H9.4z', 1.45),
  stop: s('M4.2 3.2h7.6l1 1v7.6l-1 1H4.2l-1-1V4.2z', 1.45),
  'skip-back': s('M3.4 3.4v9.2M12.6 3.6L6 8l6.6 4.4V3.6z', 1.45),
  'skip-forward': s('M12.6 3.4v9.2M3.4 3.6L10 8l-6.6 4.4V3.6z', 1.45),
  volume: s(
    'M2.4 6h2.6l3.4-2.8v9.6L5 10H2.4zM10.8 5.8a3.2 3.2 0 010 4.4M12.6 4a5.6 5.6 0 010 8',
    1.45,
  ),
  'volume-mute': s('M2.4 6h2.6l3.4-2.8v9.6L5 10H2.4zM10.6 6l3.4 4M14 6l-3.4 4', 1.45),
  music:
    s('M6 11.8V3.6l7-1.4v8.2M6 6.2l7-1.4', 1.45) +
    c(4.4, 12, 1.65, 1.45) +
    c(11.4, 10.6, 1.65, 1.45),
  disc: c(8, 8, 5.8, 1.45) + c(8, 8, 1.8, 1.45) + s('M8 4.4a3.6 3.6 0 012.8 1.4', 1.3),
  speaker:
    s('M4.6 2.2h6.8l1.2 1.2v9.2l-1.2 1.2H4.6l-1.2-1.2V3.4z', 1.45) +
    dot(8, 5, 0.9) +
    c(8, 9.8, 2.2, 1.45),

  // ── Gateway, Mesh, IoT & Diagnostics (LX04 / Hardware) ───────────────────
  bluetooth: s('M4.4 4.8l7.1 6.4-3.5 2.8V2l3.5 2.8-7.1 6.4'),
  wifi:
    s('M2.1 6.2a8.4 8.4 0 0111.8 0M4.3 8.8a5.2 5.2 0 017.4 0M6.4 11.2a2.3 2.3 0 013.2 0') +
    dot(8, 13.2, 0.95),
  radio:
    dot(8, 8, 1.3) +
    s(
      'M5.4 5.4a3.7 3.7 0 000 5.2M10.6 5.4a3.7 3.7 0 010 5.2M3.4 3.4a6.5 6.5 0 000 9.2M12.6 3.4a6.5 6.5 0 010 9.2',
      1.4,
    ),
  gateway:
    s(
      'M3.2 10.3l1-1h7.6l1 1v2.3l-1 1H4.2l-1-1zM8 9.3V6.8M5.4 5.2a3.7 3.7 0 015.2 0M3.4 3.4a6.3 6.3 0 019.2 0',
      1.4,
    ) + dot(10.4, 11.4, 0.8),
  mesh:
    s('M8 3L3.1 11.8h9.8zM8 3v5.6M3.1 11.8l4.9-3.2 4.9 3.2', 1.35) +
    dot(8, 3, 1.4) +
    dot(3.1, 11.8, 1.4) +
    dot(12.9, 11.8, 1.4) +
    dot(8, 8.6, 1.45),
  waves: s('M2 4.6q2-1.8 4 0t4 0 4 0M2 8q2-1.8 4 0t4 0 4 0M2 11.4q2-1.8 4 0t4 0 4 0', 1.45),
  activity: s('M1.8 8h2.6l1.8-4.8 3.2 9.6 2-4.8h2.8'),
  bolt: s('M9 2L3.4 9h4.4L7 14l5.6-7H8.2L9 2z', 1.45),
  spark: s('M8 1.8l1.6 4.6L14.2 8l-4.6 1.6L8 14.2l-1.6-4.6L1.8 8l4.6-1.6z', 1.45),
  sparkles: s(
    'M6.5 4l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6L1.7 8.8l3.6-1.2zM12 1.8l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z',
    1.35,
  ),
  terminal: s(
    'M3.4 2.4h9.2l1.4 1.4v8.4l-1.4 1.4H3.4L2 12.2V3.8zM4.8 6l2.4 2-2.4 2M8.4 10h2.8',
    1.45,
  ),
  bug: s(
    'M5.6 5.8h4.8l1 1v4.4L10 13H6l-1.4-1.8V6.8zM6.2 5.8V5a1.8 1.8 0 013.6 0v.8M6.4 3.4L5 2M9.6 3.4L11 2M8 5.8V13M2.2 8.4h2.4M11.4 8.4h2.4M2.8 5.6l1.8 1M13.2 5.6l-1.8 1M2.8 11.4l1.8-1M13.2 11.4l-1.8-1',
    1.35,
  ),
  cpu: s(
    'M5.2 4h5.6L12 5.2v5.6L10.8 12H5.2L4 10.8V5.2zM6.5 6.5h3v3h-3zM6.2 2v2M9.8 2v2M6.2 12v2M9.8 12v2M2 6.2h2M2 9.8h2M12 6.2h2M12 9.8h2',
    1.4,
  ),
  usb:
    s('M8 12.4V2.8M6.2 4.6L8 2.4l1.8 2.2M8 9.6L4.6 7.4V5.8M8 8.4l3.4-2V5', 1.4) +
    dot(8, 12.8, 1.35) +
    dot(4.6, 5.4, 1.05) +
    '<rect x="10.4" y="4" width="2" height="2" fill="currentColor"/>',
  plug: s('M5.8 2.2v3.4M10.2 2.2v3.4M4.2 5.6h7.6v2.6L9.6 10.4H6.4L4.2 8.2zM8 10.4v3.4', 1.45),
  server:
    s('M3.2 2.4h9.6l1 1v2.8l-1 1H3.2l-1-1V3.4zM3.2 8.8h9.6l1 1v2.8l-1 1H3.2l-1-1V9.8z', 1.4) +
    dot(4.8, 4.8, 0.85) +
    dot(4.8, 11.2, 0.85),
  database: s(
    'M3 4.2c0-1.1 2.2-2 5-2s5 .9 5 2-2.2 2-5 2-5-.9-5-2zM3 4.2v7.6c0 1.1 2.2 2 5 2s5-.9 5-2V4.2M3 8c0 1.1 2.2 2 5 2s5-.9 5-2',
    1.4,
  ),
  device: s('M4.4 2.2h7.2l1 1v9.6l-1 1H4.4l-1-1V3.2zM6.8 11.4h2.4', 1.45),

  // ── Communication & Theme ────────────────────────────────────────────────
  message: s(
    'M3.4 2.4h9.2l1.4 1.4v6l-1.4 1.4H6.4L3.2 13.8v-2.6l-1.2-1.2V3.8zM5.2 5.8h5.6M5.2 8.4h3.6',
    1.45,
  ),
  send: s('M13.8 2.2L6.8 9.2M13.8 2.2l-4.2 11.6-2.8-4.6-4.6-2.8z', 1.45),
  mail: s('M3.2 3.2h9.6l1.2 1.2v7.2l-1.2 1.2H3.2L2 11.6V4.4zM2.6 4.2L8 8.4l5.4-4.2', 1.45),
  globe:
    c(8, 8, 5.8, 1.4) +
    s(
      'M2.2 8h11.6M8 2.2c1.7 1.6 2.5 3.6 2.5 5.8S9.7 12.2 8 13.8C6.3 12.2 5.5 10.2 5.5 8S6.3 3.8 8 2.2z',
      1.4,
    ),
  sun:
    c(8, 8, 2.6, 1.45) +
    s(
      'M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1',
      1.45,
    ),
  moon: s('M12.8 9.6A5.2 5.2 0 016.4 3.2a5.5 5.5 0 106.4 6.4z', 1.45),
} as const satisfies Readonly<Record<string, string>>;

/** Union of icon names in the extended Kerno icon pack. */
export type KernoIconName = keyof typeof KERNO_ICONS;

let registered = false;

/** Synchronously registers all extended Kerno icons into the global `<k-icon>` registry. */
export function registerKernoIcons(): void {
  if (registered) return;
  registered = true;
  registerIcons(KERNO_ICONS);
}
