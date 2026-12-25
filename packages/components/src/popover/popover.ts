import { KernoElement, emit, prop, type Placement, type PropertyValues } from '@kerno/core';
import { FloatingOverlayController, scaleIn, scaleOut } from '@kerno/effects/motion';
import { popoverStyles } from './popover.styles.js';

export type PopoverTrigger = 'click' | 'manual';

/**
 * Floating non-modal popover panel anchored to a trigger element, coordinated
 * by `overlayManager` and `autoPosition`.
 *
 * @tag k-popover
 *
 * @slot trigger - Anchor element that toggles the popover.
 * @slot - Popover content.
 *
 * @csspart trigger - Trigger wrapper.
 * @csspart panel - Floating popover panel.
 *
 * @fires k-open - Fired when the popover opens.
 * @fires k-close - Fired when the popover closes.
 */
export class KPopover extends KernoElement {
  static override styles = popoverStyles;
  static override template = /* html */ `<span part="trigger" class="trigger"><slot name="trigger"></slot></span><div part="panel" class="panel" role="dialog"><slot></slot></div>`;

  @prop({ type: Boolean, reflect: true }) accessor open = false;
  @prop({ reflect: true }) accessor placement: Placement = 'bottom';
  @prop({ type: Number }) accessor offset = 8;
  @prop({ reflect: true }) accessor trigger: PopoverTrigger = 'click';
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;

  #triggerEl!: HTMLSpanElement;
  #triggerSlot!: HTMLSlotElement;
  #panel!: HTMLDivElement;

  readonly #overlay = new FloatingOverlayController(this, {
    getPanel: () => this.#panel,
    getAnchor: () => this.#getAnchorElement(),
    getTrigger: () => this.#triggerEl,
    getPlacement: () => this.placement,
    getOffset: () => this.offset,
    restoreFocus: true,
    onRequestClose: () => {
      this.open = false;
    },
    enter: (panel) => {
      scaleIn(panel, { duration: 'fast' });
    },
    exit: (panel) => scaleOut(panel, { duration: 'fast' }),
  });

  show(): void {
    this.open = true;
  }

  hide(): void {
    this.open = false;
  }

  toggle(): void {
    this.open = !this.open;
  }

  protected override setup(): void {
    this.#triggerEl = this.renderRoot.querySelector('.trigger') as HTMLSpanElement;
    this.#triggerSlot = this.renderRoot.querySelector('slot[name="trigger"]') as HTMLSlotElement;
    this.#panel = this.renderRoot.querySelector('.panel') as HTMLDivElement;

    this.#triggerEl.addEventListener('click', () => {
      if (this.trigger === 'click') {
        this.toggle();
      }
    });

    this.#triggerSlot.addEventListener('slotchange', () => this.#syncAriaExpanded());
  }

  protected override update(_changed: PropertyValues): void {
    this.#syncAriaExpanded();

    const state = this.#overlay.sync(this.open);
    if (state === 'opened') {
      emit(this, 'k-open');
    } else if (state === 'closed') {
      emit(this, 'k-close');
    } else if (this.open) {
      this.#overlay.reposition();
    }
  }

  #getAnchorElement(): Element {
    return this.#triggerSlot.assignedElements({ flatten: true })[0] ?? this.#triggerEl;
  }

  #syncAriaExpanded(): void {
    const target = this.#triggerSlot.assignedElements({ flatten: true })[0];
    if (target) {
      target.setAttribute('aria-expanded', this.open ? 'true' : 'false');
      target.setAttribute('aria-haspopup', 'dialog');
    }
  }
}
