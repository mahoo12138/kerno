import { KernoElement, prop, type PropertyValues } from '@kerno/core';
import { iconStyles } from './icon.styles.js';
import { loadExtendedIcons, onIconRegistered, setIcon, type BuiltinIconName } from './registry.js';

export type IconSize = 'sm' | 'md' | 'lg' | (string & {});
export type IconName = BuiltinIconName | (string & {});

/**
 * Unified vector icon component. Renders a named icon from the registry or
 * custom slotted `<svg>` content.
 *
 * @tag k-icon
 *
 * @slot - Optional custom `<svg>` element overriding `name`.
 *
 * @csspart base - Outer icon wrapper.
 * @csspart svg - Rendered `<svg>` element when using `name`.
 *
 * @cssprop --k-icon-size
 * @cssprop --k-icon-color
 */
export class KIcon extends KernoElement {
  static override styles = iconStyles;
  static override template = /* html */ `<span part="base" class="base"><slot></slot><span class="glyph"></span></span>`;

  /** Registered icon name (e.g. `'home'`, `'mesh'`, `'bluetooth'`, `'settings'`). */
  @prop({ reflect: true }) accessor name: IconName = '';

  /**Preset size (`'sm' | 'md' | 'lg'`) or raw CSS length (e.g. `'24px'`). */
  @prop({ reflect: true }) accessor size: IconSize = '';

  /** Accessible label. When empty, the icon is treated as decorative (`aria-hidden="true"`). */
  @prop({ reflect: true }) accessor label = '';

  /** Continuously rotates the icon. */
  @prop({ type: Boolean, reflect: true }) accessor spin = false;

  #glyph!: HTMLSpanElement;
  #slot!: HTMLSlotElement;
  #unsubscribe: (() => void) | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.#unsubscribe = onIconRegistered((registeredName) => {
      if (registeredName === this.name) this.#renderGlyph();
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#unsubscribe?.();
    this.#unsubscribe = null;
  }

  protected override setup(): void {
    this.#glyph = this.renderRoot.querySelector('.glyph') as HTMLSpanElement;
    this.#slot = this.renderRoot.querySelector('slot') as HTMLSlotElement;
    this.#slot.addEventListener('slotchange', () => {
      this.#glyph.hidden = this.#slot.assignedElements().length > 0;
    });
  }

  protected override update(changed: PropertyValues): void {
    if (changed.has('name')) {
      this.#renderGlyph();
    }
    if (changed.has('size')) {
      if (this.size && this.size !== 'sm' && this.size !== 'md' && this.size !== 'lg') {
        this.style.setProperty('--_size', this.size);
      } else {
        this.style.removeProperty('--_size');
      }
    }
    if (changed.has('label')) {
      if (this.label) {
        this.setAttribute('role', 'img');
        this.setAttribute('aria-label', this.label);
        this.removeAttribute('aria-hidden');
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.setAttribute('aria-hidden', 'true');
      }
    }
  }

  #renderGlyph(): void {
    const svg = setIcon(this.#glyph, this.name);
    if (svg) {
      svg.setAttribute('part', 'svg');
    } else if (this.name) {
      void loadExtendedIcons();
    }
  }
}
