import { KernoElement, prop } from '@kerno/core';
import { textStyles } from './text.styles.js';

export type TextVariant =
  | 'display'
  | 'heading-xl'
  | 'heading-lg'
  | 'heading-md'
  | 'heading-sm'
  | 'body-lg'
  | 'body-md'
  | 'body-sm'
  | 'label-md'
  | 'label-sm'
  | 'micro'
  | 'data'
  | 'code';

export type TextWeight = '' | 'regular' | 'medium' | 'strong' | 'stronger';

export type TextTone =
  | 'default'
  | 'secondary'
  | 'tertiary'
  | 'disabled'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'inherit';

export type TextAlign = '' | 'start' | 'center' | 'end';
export type TextMeasure = '' | 'narrow' | 'normal' | 'wide';
export type TextSurface = 'solid' | 'acrylic';

/**
 * Semantic typography primitive implementing the Kerno Typography Standard.
 *
 * Maps directly to `--k-type-*` tokens, supports Productive/Expressive dual
 * modes via `[data-k-type-mode]`, tabular numerals, optical trim, line
 * clamping, and surface-aware legibility compensation on Acrylic panels.
 *
 * @tag k-text
 *
 * @slot - Text content.
 * @csspart base - Inner text container.
 */
export class KText extends KernoElement {
  static override styles = textStyles;
  static override template = /* html */ `<span part="base" class="base"><slot></slot></span>`;

  @prop({ reflect: true }) accessor variant: TextVariant = 'body-md';
  @prop({ reflect: true }) accessor weight: TextWeight = '';
  @prop({ reflect: true }) accessor tone: TextTone = 'default';
  @prop({ reflect: true }) accessor align: TextAlign = '';
  @prop({ reflect: true }) accessor measure: TextMeasure = '';
  @prop({ reflect: true }) accessor surface: TextSurface = 'solid';
  @prop({ type: Boolean, reflect: true }) accessor inline = false;
  @prop({ type: Boolean, reflect: true }) accessor tabular = false;
  @prop({ type: Boolean, reflect: true }) accessor balance = false;
  @prop({ type: Boolean, reflect: true }) accessor pretty = false;
  @prop({ type: Boolean, reflect: true }) accessor trim = false;
  @prop({ type: Number, reflect: true }) accessor truncate = 0;

  protected override update(): void {
    const clamp =
      Number.isFinite(this.truncate) && this.truncate > 1 ? Math.floor(this.truncate) : 0;
    if (clamp > 1) {
      this.style.setProperty('--_clamp', String(clamp));
    } else {
      this.style.removeProperty('--_clamp');
    }
  }
}
