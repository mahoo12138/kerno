import { isServer } from './env.js';

const supportsAdoptedStyleSheets =
  !isServer &&
  'adoptedStyleSheets' in Document.prototype &&
  'replaceSync' in CSSStyleSheet.prototype;

/**
 * A parsed-once stylesheet. Shared by every instance of a component through
 * `adoptedStyleSheets`, so each style rule exists once per document.
 */
export class KernoCSS {
  readonly cssText: string;
  #sheet: CSSStyleSheet | undefined;

  constructor(cssText: string) {
    this.cssText = cssText;
  }

  /** Lazily constructed sheet; `undefined` where constructable sheets are unsupported. */
  get styleSheet(): CSSStyleSheet | undefined {
    if (!supportsAdoptedStyleSheets) return undefined;
    if (!this.#sheet) {
      this.#sheet = new CSSStyleSheet();
      this.#sheet.replaceSync(this.cssText);
    }
    return this.#sheet;
  }

  toString(): string {
    return this.cssText;
  }
}

/** Trusted, developer-authored values only (tokens, other `css` blocks, numbers). */
export type CSSValue = KernoCSS | string | number;

/**
 * Tagged template for component styles.
 *
 * Interpolations are inserted verbatim — use them for `token()` references and
 * composition, never for user input.
 */
export function css(strings: TemplateStringsArray, ...values: CSSValue[]): KernoCSS {
  let text = strings[0] ?? '';
  values.forEach((value, i) => {
    text += String(value) + (strings[i + 1] ?? '');
  });
  return new KernoCSS(text);
}

/** Wraps an arbitrary string as CSS. The caller is responsible for its safety. */
export const unsafeCSS = (cssText: string): KernoCSS => new KernoCSS(cssText);

export type CSSInput = KernoCSS | CSSStyleSheet | readonly CSSInput[];

export type ExtraCSSInput = CSSInput;

export function flattenStyles(styles: CSSInput | null | undefined): (KernoCSS | CSSStyleSheet)[] {
  if (!styles) return [];
  return Array.isArray(styles)
    ? (styles as CSSInput[]).flatMap(flattenStyles)
    : [styles as KernoCSS | CSSStyleSheet];
}

/** Applies styles to a shadow root, falling back to `<style>` elements. */
export function adoptStyles(
  root: ShadowRoot,
  styles: CSSInput | null | undefined,
  extra = false,
): void {
  const list = flattenStyles(styles);
  if (list.length === 0) return;
  if (supportsAdoptedStyleSheets) {
    const sheets = list
      .map((s) => (s instanceof KernoCSS ? s.styleSheet : s))
      .filter((s): s is CSSStyleSheet => s !== undefined);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, ...sheets];
    return;
  }
  for (const s of list) {
    if (s instanceof KernoCSS) {
      const style = document.createElement('style');
      if (extra) style.dataset.kExtra = '';
      style.textContent = s.cssText;
      root.append(style);
    }
  }
}

/** Replaces dynamic instance-level stylesheets while preserving base component styles. */
export function setExtraStyles(
  root: ShadowRoot,
  baseStyles: CSSInput | undefined,
  extraStyles: ExtraCSSInput | null | undefined,
): void {
  if (supportsAdoptedStyleSheets) {
    root.adoptedStyleSheets = [];
    adoptStyles(root, baseStyles);
  } else {
    root.querySelectorAll('style[data-k-extra]').forEach((el) => el.remove());
  }
  adoptStyles(root, extraStyles, true);
}
