import { KernoElement, prop, type PropertyValues } from '@kerno/core';
import { inputGroupStyles } from './input-group.styles.js';

const SIZABLE_TAGS = new Set([
  'K-INPUT',
  'K-SELECT',
  'K-NUMBER-INPUT',
  'K-BUTTON',
  'K-COPY-BUTTON',
  'K-DATE-PICKER',
  'K-TIME-PICKER',
  'K-AUTOCOMPLETE',
]);

/**
 * Compact horizontal container that seamlessly joins adjacent form controls
 * (`<k-select>`, `<k-input>`, `<k-number-input>`, `<k-button>`, etc.) into a
 * single unified input bar with collapsed borders and coordinated focus/invalid
 * z-index layering.
 *
 * Works standalone or inside `<k-form-field>` for unified label and validation
 * error reporting.
 *
 * @tag k-input-group
 *
 * @slot - Adjacent form controls and optional `[data-addon]` elements.
 *
 * @csspart base - Inner flex container (`role="group"`).
 */
export class KInputGroup extends KernoElement {
  static override styles = inputGroupStyles;
  static override template = /* html */ `<div part="base" class="group" role="group"><slot></slot></div>`;

  @prop({ reflect: true }) accessor size: 'sm' | 'md' | 'lg' | '' = '';
  @prop({ type: Boolean, reflect: true }) accessor disabled = false;

  #slot!: HTMLSlotElement;

  protected override setup(): void {
    this.#slot = this.renderRoot.querySelector('slot') as HTMLSlotElement;
    this.#slot.addEventListener('slotchange', () => {
      this.#syncChildren();
    });
  }

  protected override update(_changed: PropertyValues): void {
    this.#syncChildren();
  }

  /**
   * Returns `true` if any slotted child control is marked `required`.
   */
  get required(): boolean {
    return this.#getVisibleChildren().some(
      (el) => el.hasAttribute('required') || Boolean((el as { required?: boolean }).required),
    );
  }

  /**
   * Delegates focus to the first enabled focusable child control.
   */
  override focus(options?: FocusOptions): void {
    const target = this.#getVisibleChildren().find(
      (el) => !el.hasAttribute('data-addon') && !el.hasAttribute('disabled'),
    );
    if (target) {
      target.focus(options);
    } else {
      super.focus(options);
    }
  }

  #getVisibleChildren(): HTMLElement[] {
    if (!this.#slot) return [];
    return this.#slot
      .assignedElements({ flatten: true })
      .filter((el): el is HTMLElement => el instanceof HTMLElement && !el.hasAttribute('hidden'));
  }

  #syncChildren(): void {
    const items = this.#getVisibleChildren();
    const len = items.length;

    items.forEach((el, idx) => {
      let pos: string;
      if (len === 1) {
        pos = 'only';
      } else if (idx === 0) {
        pos = 'first';
      } else if (idx === len - 1) {
        pos = 'last';
      } else {
        pos = 'middle';
      }

      if (el.getAttribute('data-group-pos') !== pos) {
        el.setAttribute('data-group-pos', pos);
      }

      if (this.size && SIZABLE_TAGS.has(el.tagName)) {
        if (el.getAttribute('size') !== this.size) {
          el.setAttribute('size', this.size);
        }
      }

      if (this.disabled && SIZABLE_TAGS.has(el.tagName)) {
        el.setAttribute('disabled', '');
        if ('disabled' in el) (el as { disabled: boolean }).disabled = true;
      }
    });
  }
}
