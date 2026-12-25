import type { KernoIconName } from './kerno-icons.js';

/**
 * Global SVG icon registry for `<k-icon>`.
 *
 * Each entry is an SVG string (either a full `<svg>...</svg>` element or inner
 * SVG markup rendered inside a standard `0 0 16 16` viewBox).
 *
 * Core UI icons used internally by Kerno components are registered eagerly to
 * keep standalone bundles minimal. Extended Kerno icons (`@kerno/primitives/icons`)
 * are automatically lazy-loaded by `<k-icon>` on first reference, or can be
 * eagerly registered via `registerKernoIcons()`.
 */

const s = (d: string, w = 1.5): string =>
  `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

const c = (cx: number, cy: number, r: number, w = 1.5): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;

export const CORE_ICONS = {
  check: s('M3 8.5l3.2 3.2L13 4.8', 2),
  minus: s('M3.5 8h9', 2),
  plus: s('M8 3.5v9M3.5 8h9', 2),
  close: s('M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6', 1.75),
  search: c(7, 7, 4.2, 1.6) + s('M10.2 10.2L13.5 13.5', 1.6),
  eye: s('M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8s-2.4 4.2-6.5 4.2S1.5 8 1.5 8z') + c(8, 8, 2),
  'eye-off': s(
    'M2.2 2.2l11.6 11.6M6.6 6.7a2 2 0 002.7 2.7M3.6 4.9C2.2 6 1.5 8 1.5 8s2.4 4.2 6.5 4.2c1.4 0 2.6-.4 3.6-1M6.3 3.9c.5-.1 1.1-.1 1.7-.1 4.1 0 6.5 4.2 6.5 4.2a10.4 10.4 0 01-1.9 2.6',
  ),
  'chevron-down': s('M3.8 6l4.2 4.2L12.2 6', 1.75),
  'chevron-up': s('M3.8 10.2L8 6l4.2 4.2', 1.75),
  'chevron-left': s('M10.2 3.8L6 8l4.2 4.2', 1.75),
  'chevron-right': s('M6 3.8L10.2 8 6 12.2', 1.75),
  'chevrons-left': s('M8.5 3.8L4.3 8l4.2 4.2M12.5 3.8L8.3 8l4.2 4.2', 1.65),
  'chevrons-right': s('M3.5 3.8L7.7 8l-4.2 4.2M7.5 3.8L11.7 8l-4.2 4.2', 1.65),
  loader: s('M8 2.2a5.8 5.8 0 1 1-4.1 1.7', 1.75),
  info: c(8, 8, 6) + s('M8 7.2v3.8M8 5h.01'),
  success: c(8, 8, 6) + s('M5.4 8.2l1.8 1.8 3.6-3.8'),
  warning: s('M8 2.2l6.2 11H1.8L8 2.2zM8 6.4v3.2M8 11.4h.01'),
  danger: c(8, 8, 6) + s('M5.7 5.7l4.6 4.6M10.3 5.7l-4.6 4.6'),
  user: c(8, 5.5, 2.7) + s('M3 13.5c.8-2.4 2.7-3.7 5-3.7s4.2 1.3 5 3.7'),
  'more-horizontal':
    '<circle cx="3.5" cy="8" r="1.25" fill="currentColor"/><circle cx="8" cy="8" r="1.25" fill="currentColor"/><circle cx="12.5" cy="8" r="1.25" fill="currentColor"/>',
  calendar:
    '<rect x="2.2" y="3.5" width="11.6" height="10.3" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    s('M5.2 2v2.4M10.8 2v2.4M2.5 6.8h11', 1.4),
  clock: c(8, 8, 5.8, 1.4) + s('M8 4.6V8l2.5 1.5'),
  upload: s('M8 10.8V2.8M4.8 5.8L8 2.6l3.2 3.2M2.5 11.2v1.6l1 1h9l1-1v-1.6'),
  file: s('M4 2.2h5.2L12.5 5.5v8.3H4V2.2zM9 2.2v3.5h3.5', 1.4),
  trash: s('M2.8 4.4h10.4M6 4.4V3h4v1.4M4.5 4.4l.6 8.8h5.8l.6-8.8', 1.4),
  copy:
    '<rect x="5.5" y="5.5" width="8" height="8.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    s('M10.5 5.5V3a.8.8 0 00-.8-.8H3a.8.8 0 00-.8.8v7.2a.8.8 0 00.8.8h2.5', 1.4),
  pipette: s(
    'M10.6 2.6l2.8 2.8-1.6 1.6-2.8-2.8 1.6-1.6zM9.2 4.4l2.4 2.4-5.4 5.4-3.2.8.8-3.2 5.4-5.4z',
    1.4,
  ),
  star: '<path fill="currentColor" d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z"/>',
  edit: s('M10.8 2.5l2.7 2.7-7.7 7.7-3.3.7.7-3.3z'),
  refresh: s(
    'M13.4 3.5v3.2h-3.2M2.6 12.5V9.3h3.2M3.3 6.2a5.3 5.3 0 019.4-1.2l.7.9M12.7 9.8a5.3 5.3 0 01-9.4 1.2l-.7-.9',
  ),
  external: s('M9.5 2.5h4v4M13.2 2.8L7.5 8.5M11.5 9.2v3.3l-1 1h-7l-1-1v-7l1-1h3.3'),
} as const satisfies Readonly<Record<string, string>>;

/** Union of eagerly registered core icon names. */
export type CoreIconName = keyof typeof CORE_ICONS;

/** Union of all built-in Kerno SVG icon names (core + extended Kerno pack). */
export type BuiltinIconName = CoreIconName | KernoIconName;

const registry = new Map<string, string>(Object.entries(CORE_ICONS));
const svgProtoCache = new Map<string, SVGSVGElement>();
const listeners = new Set<(name: string) => void>();
let svgParseBox: HTMLDivElement | null = null;

let extendedLoadPromise: Promise<void> | null = null;

/**
 * Lazily loads and registers the extended Kerno icon pack (`@kerno/primitives/icons`).
 * Called automatically by `<k-icon>` when an icon name is not in the core set.
 */
export function loadExtendedIcons(): Promise<void> {
  if (!extendedLoadPromise) {
    extendedLoadPromise = import('./kerno-icons.js').then(({ registerKernoIcons }) => {
      registerKernoIcons();
    });
  }
  return extendedLoadPromise;
}

/**
 * Registers or overrides a named SVG icon.
 *
 * `svg` may be either full `<svg ...>...</svg>` markup or inner SVG elements
 * (which `<k-icon>` wraps in a `0 0 16 16` `<svg>`).
 */
export function registerIcon(name: string, svg: string): void {
  const key = name.trim();
  if (!key) return;
  svgProtoCache.delete(key);
  registry.set(key, svg.trim());
  for (const fn of listeners) fn(key);
}

/** Batch-registers multiple named SVG icons. */
export function registerIcons(icons: Readonly<Record<string, string>>): void {
  for (const [name, svg] of Object.entries(icons)) {
    registerIcon(name, svg);
  }
}

/** Retrieves the SVG markup registered for `name`. */
export function getIcon(name: string): string | undefined {
  return registry.get(name.trim());
}

/** Checks whether `name` is registered. */
export function hasIcon(name: string): boolean {
  return registry.has(name.trim());
}

/** Lists all registered icon names. */
export function listIcons(): string[] {
  return [...registry.keys()];
}

/** Internal subscription hook so mounted `<k-icon>` instances update when an icon is registered late. */
export function onIconRegistered(listener: (name: string) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Returns a fresh `<svg>` element cloned from a parsed-once prototype for
 * `name`, avoiding repeated HTML/SVG string parsing across lists, tables, and
 * control chrome. Returns `null` when `name` is unregistered or in SSR.
 */
export function createIconSvg(name: string): SVGSVGElement | null {
  const key = name.trim();
  if (!key || typeof document === 'undefined') return null;
  let proto = svgProtoCache.get(key);
  if (!proto) {
    const raw = registry.get(key);
    if (!raw) return null;
    if (raw.startsWith('<svg')) {
      svgParseBox ??= document.createElement('div');
      svgParseBox.innerHTML = raw;
      const parsed = svgParseBox.firstElementChild;
      svgParseBox.textContent = '';
      if (!(parsed instanceof SVGSVGElement)) return null;
      if (!parsed.hasAttribute('aria-hidden')) parsed.setAttribute('aria-hidden', 'true');
      if (!parsed.hasAttribute('focusable')) parsed.setAttribute('focusable', 'false');
      proto = parsed;
    } else {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.innerHTML = raw;
      proto = svg;
    }
    svgProtoCache.set(key, proto);
  }
  return proto.cloneNode(true) as SVGSVGElement;
}

/**
 * Replaces `target`'s children with a cloned `<svg>` for `name` (or clears
 * `target` when `name` is empty or unregistered).
 */
export function setIcon(target: Element, name: string | null | undefined): SVGSVGElement | null {
  const svg = name ? createIconSvg(name) : null;
  if (svg) target.replaceChildren(svg);
  else target.replaceChildren();
  return svg;
}
