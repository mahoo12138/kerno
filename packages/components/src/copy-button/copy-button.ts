import {
  AriaForwardingController,
  KernoElement,
  LocalizeController,
  emit,
  prop,
  type PropertyValues,
} from '@kerno/core';
import { attachTactileFeedback } from '@kerno/effects/pressure';
import { getIcon } from '@kerno/primitives/icon';
import { copyButtonStyles } from './copy-button.styles.js';

export type CopyButtonVariant = 'standard' | 'accent' | 'subtle';
export type CopyButtonSize = 'sm' | 'md' | 'lg';

export interface CopyEventDetail {
  value: string;
  copied: boolean;
}

/**
 * Clipboard copy button with automatic `copied` feedback state, timed reset,
 * Fluent status styling, and graceful fallback when `navigator.clipboard` is
 * unavailable.
 *
 * @tag k-copy-button
 *
 * @slot - Optional custom label overriding `label` / `copied-label`.
 * @csspart button - Inner interactive copy button.
 *
 * @fires k-copy - Fired after copying (`{ value, copied }`).
 */
export class KCopyButton extends KernoElement {
  static override styles = copyButtonStyles;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override template = /* html */ `<button part="button" class="btn" type="button"><span class="icon" aria-hidden="true"></span><span class="text"><slot></slot></span></button>`;
  readonly #localize = new LocalizeController(this);

  @prop({ reflect: true }) accessor value = '';
  @prop({ type: Number, reflect: true }) accessor timeout = 2000;
  @prop({ reflect: true }) accessor label = '';
  @prop({ attribute: 'copied-label', reflect: true }) accessor copiedLabel = '';
  @prop({ reflect: true }) accessor variant: CopyButtonVariant = 'standard';
  @prop({ reflect: true }) accessor size: CopyButtonSize = 'md';
  @prop({ type: Boolean, reflect: true }) accessor copied = false;
  @prop({ type: Boolean, reflect: true }) accessor disabled = false;

  #btn!: HTMLButtonElement;
  #iconEl!: HTMLSpanElement;
  #textEl!: HTMLSpanElement;
  #slot!: HTMLSlotElement;
  #timer: ReturnType<typeof setTimeout> | null = null;
  #cleanupTactile: (() => void) | null = null;

  constructor() {
    super();
    // Forward host aria-label / aria-labelledby / aria-describedby; fall back to default copy label when unslotted.
    new AriaForwardingController(this, {
      getTarget: () => this.#btn,
      getFallbackLabel: () => (this.#hasSlotted() ? null : this.#text),
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#cleanupTactile?.();
    this.#cleanupTactile = null;
    if (this.#timer !== null) {
      clearTimeout(this.#timer);
      this.#timer = null;
    }
  }

  /** Programmatically copies `value` to the clipboard and activates `copied` state. */
  async copy(): Promise<boolean> {
    if (this.disabled) return false;
    let ok = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(this.value);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok && typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = this.value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }

    if (this.#timer !== null) clearTimeout(this.#timer);
    this.copied = true;
    const ms = Math.max(200, Number(this.timeout) || 2000);
    this.#timer = setTimeout(() => {
      this.#timer = null;
      this.copied = false;
    }, ms);

    emit<CopyEventDetail>(this, 'k-copy', { value: this.value, copied: ok });
    return ok;
  }

  protected override setup(): void {
    this.#btn = this.renderRoot.querySelector('.btn') as HTMLButtonElement;
    this.#iconEl = this.renderRoot.querySelector('.icon') as HTMLSpanElement;
    this.#textEl = this.renderRoot.querySelector('.text') as HTMLSpanElement;
    this.#slot = this.renderRoot.querySelector('slot') as HTMLSlotElement;

    this.#cleanupTactile = attachTactileFeedback(this.#btn, {
      maxTilt: 3.5,
      pressScale: 0.975,
      isDisabled: () => this.disabled,
    });

    this.#btn.addEventListener('click', () => {
      void this.copy();
    });
    this.#slot.addEventListener('slotchange', () => {
      this.#syncText();
      this.requestUpdate();
    });
  }

  get #text(): string {
    return this.copied
      ? this.copiedLabel || this.#localize.term('copied')
      : this.label || this.#localize.term('copy');
  }

  protected override update(_changed: PropertyValues): void {
    this.#btn.disabled = this.disabled;
    const iconName = this.copied ? 'check' : 'copy';
    this.#iconEl.innerHTML = `<svg viewBox="0 0 16 16">${getIcon(iconName) ?? ''}</svg>`;
    this.#syncText();
  }

  #hasSlotted(): boolean {
    if (!this.#slot) return false;
    return this.#slot
      .assignedNodes({ flatten: true })
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent?.trim().length ?? 0) > 0);
  }

  #syncText(): void {
    if (!this.#hasSlotted()) {
      let fallback = this.#textEl.querySelector<HTMLSpanElement>('.fallback');
      if (!fallback) {
        fallback = document.createElement('span');
        fallback.className = 'fallback';
        this.#textEl.append(fallback);
      }
      fallback.textContent = this.#text;
    } else {
      this.#textEl.querySelector('.fallback')?.remove();
    }
  }
}
