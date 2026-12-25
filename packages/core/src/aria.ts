import {
  ARIA_FORWARDED_ATTRIBUTES,
  setAttr,
  type ReactiveController,
  type ReactiveControllerHost,
} from './element.js';
import { isServer } from './env.js';

/** A host whose shadow root contains the element that actually receives focus. */
export interface AriaForwardingHost extends ReactiveControllerHost, HTMLElement {
  readonly internals?: ElementInternals;
}

export interface AriaForwardingConfig {
  /** The element inside the shadow root that receives focus and carries the ARIA role. */
  getTarget(): Element | null | undefined;
  /**
   * Id, within the same shadow root, of the visible label wrapper (e.g. the one
   * around the default slot). Return `null` while it has no content.
   */
  getInternalLabelId?(): string | null;
  /** Name used when nothing else labels the control, e.g. a `label` property. */
  getFallbackLabel?(): string | null | undefined;
}

type ReflectingElement = Element & {
  ariaLabelledByElements?: readonly Element[] | null;
  ariaDescribedByElements?: readonly Element[] | null;
};

const OBSERVED_ATTRIBUTES = ARIA_FORWARDED_ATTRIBUTES as unknown as string[];

const usesNativeAriaObservation = (host: Element): boolean =>
  Boolean(
    (host.constructor as { observedAttributes?: readonly string[] }).observedAttributes?.includes?.(
      'aria-label',
    ),
  );

const supportsElementReflection: boolean =
  !isServer && typeof Element !== 'undefined' && 'ariaLabelledByElements' in Element.prototype;

function textOf(elements: readonly Element[]): string {
  return elements
    .map((el) => (el.getAttribute('aria-label') ?? el.textContent ?? '').trim())
    .filter(Boolean)
    .join(' ');
}

function sameElements(a: readonly Element[] | null | undefined, b: readonly Element[]): boolean {
  return Boolean(a && a.length === b.length && b.every((el, i) => a[i] === el));
}

/**
 * Forwards a host's accessible name and description to the element inside its
 * shadow root that actually receives focus.
 *
 * ARIA id references and `<label for>` cannot cross a shadow boundary, so
 * without this an `aria-label`, `aria-labelledby` or `<label>` on `<k-input>`,
 * `<k-checkbox>`… never reaches the focused element and assistive technology
 * announces an unnamed control.
 *
 * Name precedence: host `aria-labelledby` › host `aria-label` › the visible
 * slotted label › associated `<label>` elements › `getFallbackLabel()`.
 * Descriptions come from host `aria-describedby` or `aria-description`.
 *
 * Uses ARIA element reflection (`ariaLabelledByElements`) so referenced labels
 * stay live; where unsupported, the referenced text is copied instead.
 *
 * @example
 * constructor() {
 *   super();
 *   new AriaForwardingController(this, { getTarget: () => this.#input });
 * }
 */
export class AriaForwardingController implements ReactiveController {
  readonly host: AriaForwardingHost;
  readonly #cfg: AriaForwardingConfig;
  #obs: MutationObserver | null = null;
  #lblRef = false;
  #dscRef = false;
  #tgt: Element | null = null;

  constructor(host: AriaForwardingHost, config: AriaForwardingConfig) {
    this.host = host;
    this.#cfg = config;
    host.addController(this);
  }

  hostConnected(): void {
    if (!isServer) {
      if (
        !usesNativeAriaObservation(this.host) &&
        !this.#obs &&
        typeof MutationObserver === 'function'
      ) {
        this.#obs = new MutationObserver(() => this.sync());
        this.#obs.observe(this.host, {
          attributes: true,
          attributeFilter: OBSERVED_ATTRIBUTES,
        });
      }
      this.host.addEventListener('focusin', this.#focus);
    }
    this.sync();
  }

  hostDisconnected(): void {
    this.#obs?.disconnect();
    this.#obs = null;
    this.host.removeEventListener('focusin', this.#focus);
    this.#tgt = null;
  }

  hostAttributeChanged(name: string): void {
    if (OBSERVED_ATTRIBUTES.includes(name)) {
      this.sync();
    }
  }

  hostUpdated(): void {
    if (
      (this.#cfg.getTarget() ?? null) !== this.#tgt ||
      this.#cfg.getInternalLabelId ||
      this.#cfg.getFallbackLabel
    ) {
      this.sync();
    }
  }

  /** Re-applies the forwarded name and description, e.g. after label content changed. */
  sync(): void {
    if (isServer) return;
    const target = this.#cfg.getTarget() as ReflectingElement | null | undefined;
    if (!target) {
      this.#tgt = null;
      return;
    }
    this.#tgt = target;
    this.#setName(target);
    this.#setDesc(target);
  }

  #focus = (): void => this.sync();

  #reflectEls(
    target: ReflectingElement,
    prop: 'ariaLabelledByElements' | 'ariaDescribedByElements',
    clearA: string,
    clearB: string,
    elements: Element[] | null,
    wasReflected: boolean,
  ): boolean {
    if (elements && supportsElementReflection) {
      setAttr(target, clearA, null);
      setAttr(target, clearB, null);
      if (!sameElements(target[prop], elements)) target[prop] = elements;
      return true;
    }
    if (wasReflected) target[prop] = null;
    return false;
  }

  #setName(target: ReflectingElement): void {
    const labelledBy = this.#ids(this.host.getAttribute('aria-labelledby'));
    const noIds = !labelledBy.length;
    const label = noIds ? this.host.getAttribute('aria-label')?.trim() : '';
    const internalId = noIds && !label ? this.#cfg.getInternalLabelId?.() : null;
    const native = noIds && !label && !internalId ? this.#labels() : [];
    const els = !noIds ? labelledBy : native.length ? native : null;

    if (
      (this.#lblRef = this.#reflectEls(
        target,
        'ariaLabelledByElements',
        'aria-labelledby',
        'aria-label',
        els,
        this.#lblRef,
      ))
    ) {
      return;
    }
    const text = els
      ? textOf(els)
      : label || (!internalId ? this.#cfg.getFallbackLabel?.()?.trim() : '');
    setAttr(target, 'aria-labelledby', internalId || null);
    setAttr(target, 'aria-label', text || null);
  }

  #setDesc(target: ReflectingElement): void {
    const describedBy = this.#ids(this.host.getAttribute('aria-describedby'));
    const els = describedBy.length ? describedBy : null;
    if (
      (this.#dscRef = this.#reflectEls(
        target,
        'ariaDescribedByElements',
        'aria-describedby',
        'aria-description',
        els,
        this.#dscRef,
      ))
    ) {
      return;
    }
    const text = els ? textOf(els) : this.host.getAttribute('aria-description');
    setAttr(target, 'aria-description', text?.trim() || null);
  }

  #ids(value: string | null): Element[] {
    if (!value) return [];
    const root = this.host.getRootNode() as Document | ShadowRoot;
    if (typeof root.getElementById !== 'function') return [];
    const out: Element[] = [];
    for (const id of value.split(/\s+/)) {
      const el = id ? root.getElementById(id) : null;
      if (el) out.push(el);
    }
    return out;
  }

  #labels(): Element[] {
    try {
      return [...(this.host.internals?.labels ?? [])] as Element[];
    } catch {
      return [];
    }
  }
}
