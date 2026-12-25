import {
  KernoElement,
  LocalizeController,
  css,
  define,
  emit,
  prop,
  setLabels,
  type PropertyValues,
} from '@kerno/core';
import type { KSurface } from '@kerno/effects/surface';
import { token } from '@kerno/tokens';

function isSafeHref(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  ) {
    return true;
  }
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://example.com';
    const parsed = new URL(trimmed, base);
    return (
      parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

const announcementBarStyles = css`
  :host {
    display: block;
    width: 100%;
  }

  :host([hidden]),
  :host([dismissed]) {
    display: none;
  }

  .surface {
    --k-surface-padding: 10px 16px;
    width: 100%;
    box-sizing: border-box;
  }

  :host(:not([variant='neutral'])) .surface,
  :host([variant='accent']) .surface {
    --k-surface-border-color: ${token('color.accent.default')};
  }

  .inner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${token('spacing.sm')};
    flex-wrap: wrap;
    position: relative;
    padding-right: 28px;
    font-size: ${token('font.size.sm')};
    color: ${token('color.fg.default')};
  }

  .action {
    appearance: none;
    border: none;
    background: transparent;
    color: ${token('color.accent.text')};
    font: inherit;
    font-weight: ${token('font.weight.semibold')};
    cursor: pointer;
    text-decoration: none;
    padding: 0 2px;
  }

  .action:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .close {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    appearance: none;
    border: none;
    background: transparent;
    color: ${token('color.fg.tertiary')};
    width: 24px;
    height: 24px;
    border-radius: 4px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
  }

  .close:hover {
    color: ${token('color.fg.default')};
    background: ${token('color.bg.layerAlt')};
  }
`;

/**
 * Top announcement banner backed by `<k-surface acrylic>` with optional CTA
 * link/action and dismissible state.
 *
 * @tag k-announcement-bar
 * @fires k-action - Dispatched when the action button/link is clicked.
 * @fires k-dismiss - Dispatched when dismissed.
 */
export class KAnnouncementBar extends KernoElement {
  static override styles = announcementBarStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" shape="rounded" radius="0" elevation="1">
      <div part="inner" class="inner">
        <k-badge part="badge" class="badge" variant="accent" pill></k-badge>
        <span part="message" class="message"><slot></slot><span class="message-fallback"></span></span>
        <button type="button" part="action" class="action" hidden></button>
        <button type="button" part="close" class="close" aria-label="Dismiss" hidden>✕</button>
      </div>
    </k-surface>
  `;
  readonly #localize = new LocalizeController(this);

  @prop({ reflect: true }) accessor badge = '';
  @prop({ reflect: true }) accessor message = '';
  @prop({ attribute: 'action-label', reflect: true }) accessor actionLabel = '';
  @prop({ reflect: true }) accessor href = '';
  @prop({ type: Boolean, reflect: true }) accessor dismissible = false;
  @prop({ type: Boolean, reflect: true }) accessor dismissed = false;
  @prop({ type: Boolean, reflect: true }) accessor acrylic = true;
  @prop({ reflect: true }) accessor variant: 'accent' | 'neutral' = 'accent';

  #surface!: KSurface;
  #badgeEl!: HTMLElement;
  #slotEl!: HTMLSlotElement;
  #msgFallbackEl!: HTMLSpanElement;
  #actionEl!: HTMLButtonElement;
  #closeEl!: HTMLButtonElement;

  protected override setup(): void {
    this.#surface = this.renderRoot.querySelector('k-surface') as KSurface;
    this.#badgeEl = this.renderRoot.querySelector('.badge') as HTMLElement;
    this.#slotEl = this.renderRoot.querySelector('slot') as HTMLSlotElement;
    this.#msgFallbackEl = this.renderRoot.querySelector('.message-fallback') as HTMLSpanElement;
    this.#actionEl = this.renderRoot.querySelector('.action') as HTMLButtonElement;
    this.#closeEl = this.renderRoot.querySelector('.close') as HTMLButtonElement;

    const syncSlot = (): void => {
      const hasSlotted = this.#slotEl
        .assignedNodes({ flatten: true })
        .some((n) => n.nodeType === Node.ELEMENT_NODE || Boolean(n.textContent?.trim()));
      this.#msgFallbackEl.hidden = hasSlotted;
    };
    this.#slotEl.addEventListener('slotchange', syncSlot);
    syncSlot();

    this.#actionEl.addEventListener('click', () => {
      emit(this, 'k-action', { href: this.href, label: this.actionLabel });
      if (isSafeHref(this.href)) {
        window.open(this.href.trim(), '_blank', 'noopener,noreferrer');
      }
    });

    this.#closeEl.addEventListener('click', () => {
      this.dismissed = true;
      emit(this, 'k-dismiss');
    });
  }

  protected override update(_changed: PropertyValues): void {
    setLabels(this.renderRoot, [['.close', this.#localize.term('dismiss')]]);
    this.#surface.acrylic = this.acrylic;
    this.#badgeEl.textContent = this.badge;
    this.#badgeEl.hidden = !this.badge;
    this.#badgeEl.setAttribute('variant', this.variant === 'accent' ? 'accent' : 'neutral');

    this.#msgFallbackEl.textContent = this.message;

    this.#actionEl.textContent = this.actionLabel ? `${this.actionLabel} →` : '';
    this.#actionEl.hidden = !this.actionLabel;
    this.#closeEl.hidden = !this.dismissible;
  }
}

export function defineAnnouncementBar(): void {
  define('k-announcement-bar', KAnnouncementBar);
}
