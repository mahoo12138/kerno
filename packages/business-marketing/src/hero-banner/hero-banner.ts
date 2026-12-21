import { KernoElement, css, define, prop, type PropertyValues } from '@kerno/core';
import '@kerno/effects/surface/define';
import type { CornerKind, KSurface } from '@kerno/effects';
import '@kerno/primitives/badge/define';
import { token } from '@kerno/tokens';

const heroBannerStyles = css`
  :host {
    display: block;
    width: 100%;
  }

  .surface {
    --k-surface-padding: ${token('spacing.2xl')};
    width: 100%;
    box-sizing: border-box;
    position: relative;
    overflow: hidden;
  }

  .layout {
    display: grid;
    gap: ${token('spacing.xl')};
    align-items: center;
  }

  .layout.center {
    text-align: center;
    justify-items: center;
  }

  .layout.split {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    text-align: left;
  }

  @media (max-width: 760px) {
    .layout.split {
      grid-template-columns: 1fr;
    }
  }

  .copy {
    display: flex;
    flex-direction: column;
    gap: ${token('spacing.md')};
    max-width: 620px;
  }

  .layout.center .copy {
    align-items: center;
  }

  .heading {
    margin: 0;
    font-family: var(--k-font-family-display, ${token('font.family.sans')});
    font-size: clamp(1.75rem, 3.2vw, 2.75rem);
    font-weight: ${token('font.weight.bold')};
    line-height: 1.12;
    letter-spacing: -0.025em;
    text-wrap: balance;
    color: ${token('color.fg.default')};
  }

  .desc {
    margin: 0;
    font-size: ${token('font.size.md')};
    line-height: 1.65;
    color: ${token('color.fg.secondary')};
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: ${token('spacing.sm')};
    margin-top: ${token('spacing.xs')};
  }

  .media:not(.has-media) {
    display: none;
  }
`;

/**
 * Expressive product hero showcase banner with centered or split layout
 * and parametric `<k-surface>` framing.
 *
 * @tag k-hero-banner
 */
export class KHeroBanner extends KernoElement {
  static override styles = heroBannerStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" elevation="2" reveal data-k-type-mode="expressive">
      <div part="layout" class="layout center">
        <div class="copy">
          <slot name="eyebrow"><k-badge part="eyebrow" class="eyebrow" variant="accent"></k-badge></slot>
          <h1 part="heading" class="heading"></h1>
          <p part="description" class="desc"></p>
          <div part="actions" class="actions"><slot name="actions"></slot></div>
        </div>
        <div part="media" class="media"><slot name="media"></slot></div>
      </div>
    </k-surface>
  `;

  @prop({ reflect: true }) accessor eyebrow = '';
  @prop({ reflect: true }) accessor heading = '';
  @prop({ reflect: true }) accessor description = '';
  @prop({ reflect: true }) accessor align: 'center' | 'split' = 'center';
  @prop({ reflect: true }) accessor shape: CornerKind = 'chamfer';
  @prop({ reflect: true }) accessor radius = '14';
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;

  #surface!: KSurface;
  #layoutEl!: HTMLDivElement;
  #eyebrowEl!: HTMLElement;
  #headingEl!: HTMLHeadingElement;
  #descEl!: HTMLParagraphElement;
  #mediaWrap!: HTMLDivElement;
  #mediaSlot!: HTMLSlotElement;

  protected override setup(): void {
    this.#surface = this.renderRoot.querySelector('k-surface') as KSurface;
    this.#layoutEl = this.renderRoot.querySelector('.layout') as HTMLDivElement;
    this.#eyebrowEl = this.renderRoot.querySelector('.eyebrow') as HTMLElement;
    this.#headingEl = this.renderRoot.querySelector('.heading') as HTMLHeadingElement;
    this.#descEl = this.renderRoot.querySelector('.desc') as HTMLParagraphElement;
    this.#mediaWrap = this.renderRoot.querySelector('.media') as HTMLDivElement;
    this.#mediaSlot = this.renderRoot.querySelector('slot[name="media"]') as HTMLSlotElement;

    const syncMedia = (): void => {
      this.#mediaWrap.classList.toggle('has-media', this.#mediaSlot.assignedNodes().length > 0);
    };
    this.#mediaSlot.addEventListener('slotchange', syncMedia);
    syncMedia();
  }

  protected override update(_changed: PropertyValues): void {
    this.#surface.shape = this.shape;
    this.#surface.radius = this.radius;
    this.#surface.acrylic = this.acrylic;

    this.#layoutEl.classList.toggle('split', this.align === 'split');
    this.#layoutEl.classList.toggle('center', this.align !== 'split');

    this.#eyebrowEl.textContent = this.eyebrow;
    this.#eyebrowEl.hidden = !this.eyebrow;
    this.#headingEl.textContent = this.heading;
    this.#descEl.textContent = this.description;
    this.#descEl.hidden = !this.description;
  }
}

export function defineHeroBanner(): void {
  define('k-hero-banner', KHeroBanner);
}
