import { KernoElement, css, define, prop, type PropertyValues } from '@kerno/core';
import type { ElevationLevel } from '@kerno/effects/elevation';
import type { CornerKind } from '@kerno/effects/shape';
import type { KSurface } from '@kerno/effects/surface';
import { token } from '@kerno/tokens';

const bentoGridStyles = css`
  :host {
    display: block;
    width: 100%;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--k-bento-cols, 3), minmax(0, 1fr));
    gap: var(--k-bento-gap, ${token('spacing.md')});
  }

  @media (max-width: 760px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
`;

const bentoItemStyles = css`
  :host {
    display: block;
    grid-column: span var(--k-bento-col-span, 1);
    grid-row: span var(--k-bento-row-span, 1);
  }

  @media (max-width: 760px) {
    :host {
      grid-column: span 1;
      grid-row: span 1;
    }
  }

  .surface {
    --k-surface-padding: ${token('spacing.lg')};
    width: 100%;
    height: 100%;
    box-sizing: border-box;
  }

  .inner {
    display: flex;
    flex-direction: column;
    gap: ${token('spacing.xs')};
    height: 100%;
  }

  .eyebrow {
    margin-bottom: 4px;
    align-self: flex-start;
  }

  .title {
    margin: 0;
    font-size: ${token('font.size.md')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.default')};
    line-height: 1.35;
  }

  .desc {
    margin: 0;
    font-size: ${token('font.size.sm')};
    color: ${token('color.fg.secondary')};
    line-height: ${token('font.lineHeight.normal')};
  }

  .extra {
    margin-top: auto;
    padding-top: ${token('spacing.sm')};
  }
`;

/**
 * Asymmetric feature bento grid container.
 *
 * @tag k-bento-grid
 */
export class KBentoGrid extends KernoElement {
  static override styles = bentoGridStyles;
  static override template = /* html */ `<div part="grid" class="grid"><slot></slot></div>`;

  @prop({ type: Number, reflect: true }) accessor columns = 3;
  @prop({ reflect: true }) accessor gap = '16px';

  protected override update(_changed: PropertyValues): void {
    this.style.setProperty('--k-bento-cols', String(Math.max(1, this.columns)));
    this.style.setProperty('--k-bento-gap', this.gap);
  }
}

/**
 * Feature bento tile backed by `<k-surface reveal pressure>`.
 *
 * @tag k-bento-item
 */
export class KBentoItem extends KernoElement {
  static override styles = bentoItemStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" reveal pressure>
      <div class="inner">
        <k-badge part="eyebrow" class="eyebrow" variant="accent"></k-badge>
        <h3 part="title" class="title"></h3>
        <p part="description" class="desc"></p>
        <div part="extra" class="extra"><slot></slot></div>
      </div>
    </k-surface>
  `;

  @prop({ attribute: 'col-span', type: Number, reflect: true }) accessor colSpan = 1;
  @prop({ attribute: 'row-span', type: Number, reflect: true }) accessor rowSpan = 1;
  @prop({ reflect: true }) accessor eyebrow = '';
  @prop({ reflect: true }) override accessor title = '';
  @prop({ reflect: true }) accessor description = '';
  @prop({ reflect: true }) accessor shape: CornerKind = 'chamfer';
  @prop({ reflect: true }) accessor radius = '10';
  @prop({ type: Number, reflect: true }) accessor elevation: ElevationLevel = 1;
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;

  #surface!: KSurface;
  #eyebrowEl!: HTMLElement;
  #titleEl!: HTMLHeadingElement;
  #descEl!: HTMLParagraphElement;

  protected override setup(): void {
    this.#surface = this.renderRoot.querySelector('k-surface') as KSurface;
    this.#eyebrowEl = this.renderRoot.querySelector('.eyebrow') as HTMLElement;
    this.#titleEl = this.renderRoot.querySelector('.title') as HTMLHeadingElement;
    this.#descEl = this.renderRoot.querySelector('.desc') as HTMLParagraphElement;
  }

  protected override update(_changed: PropertyValues): void {
    this.style.setProperty('--k-bento-col-span', String(Math.max(1, this.colSpan)));
    this.style.setProperty('--k-bento-row-span', String(Math.max(1, this.rowSpan)));
    this.#surface.shape = this.shape;
    this.#surface.radius = this.radius;
    this.#surface.elevation = this.elevation;
    this.#surface.acrylic = this.acrylic;

    this.#eyebrowEl.textContent = this.eyebrow;
    this.#eyebrowEl.hidden = !this.eyebrow;
    this.#titleEl.textContent = this.title;
    this.#titleEl.hidden = !this.title;
    this.#descEl.textContent = this.description;
    this.#descEl.hidden = !this.description;
  }
}

export function defineBentoGrid(): void {
  define('k-bento-grid', KBentoGrid);
  define('k-bento-item', KBentoItem);
}
