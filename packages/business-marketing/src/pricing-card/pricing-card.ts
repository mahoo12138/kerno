import { KernoElement, css, define, emit, prop, type PropertyValues } from '@kerno/core';
import '@kerno/effects/surface/define';
import type { CornerKind, ElevationLevel, KSurface } from '@kerno/effects';
import '@kerno/primitives/badge/define';
import '@kerno/primitives/button/define';
import '@kerno/primitives/text/define';
import { token } from '@kerno/tokens';

const pricingCardStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .surface {
    --k-surface-padding: ${token('spacing.xl')};
    width: 100%;
    height: 100%;
    box-sizing: border-box;
  }

  :host([featured]) .surface {
    --k-surface-stroke: ${token('color.accent.default')};
  }

  .wrap {
    display: flex;
    flex-direction: column;
    height: 100%;
    gap: ${token('spacing.md')};
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
  }

  .plan {
    font-size: ${token('font.size.lg')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.default')};
  }

  .desc {
    margin: 0;
    font-size: ${token('font.size.sm')};
    line-height: ${token('font.lineHeight.normal')};
    color: ${token('color.fg.secondary')};
  }

  .price-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: ${token('spacing.xs')} 0;
  }

  .price {
    font-size: 2rem;
    font-weight: ${token('font.weight.bold')};
    line-height: 1.1;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums lining-nums;
    color: ${token('color.fg.default')};
  }

  .period {
    font-size: ${token('font.size.sm')};
    color: ${token('color.fg.tertiary')};
  }

  .features {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: ${token('spacing.xs')};
    padding-top: ${token('spacing.sm')};
    border-top: 1px solid ${token('color.stroke.subtle')};
    font-size: ${token('font.size.sm')};
    color: ${token('color.fg.secondary')};
  }

  .features ::slotted(li) {
    list-style: none;
    position: relative;
    padding-left: 18px;
    line-height: 1.55;
  }

  .cta {
    width: 100%;
    margin-top: ${token('spacing.xs')};
  }
`;

export interface PricingSelectDetail {
  plan: string;
  billing: 'monthly' | 'annual';
  price: string;
}

/**
 * Marketing pricing plan card with monthly/annual billing toggle support,
 * tabular numerals, featured elevation, and parametric `<k-surface>`.
 *
 * @tag k-pricing-card
 * @fires k-select - Dispatched when the CTA button is clicked.
 */
export class KPricingCard extends KernoElement {
  static override styles = pricingCardStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" reveal pressure>
      <div class="wrap">
        <div class="head">
          <span part="plan" class="plan"></span>
          <k-badge part="badge" class="badge" variant="accent"></k-badge>
        </div>
        <p part="description" class="desc"></p>
        <div class="price-row">
          <span part="price" class="price"></span>
          <span part="period" class="period"></span>
        </div>
        <div part="features" class="features">
          <slot></slot>
        </div>
        <div part="footer" class="footer">
          <slot name="footer">
            <k-button class="cta" part="cta"></k-button>
          </slot>
        </div>
      </div>
    </k-surface>
  `;

  @prop({ reflect: true }) accessor plan = 'Pro';
  @prop({ reflect: true }) accessor price = '$29';
  @prop({ attribute: 'annual-price', reflect: true }) accessor annualPrice = '';
  @prop({ reflect: true }) accessor period = '/mo';
  @prop({ reflect: true }) accessor billing: 'monthly' | 'annual' = 'monthly';
  @prop({ reflect: true }) accessor description = '';
  @prop({ reflect: true }) accessor badge = '';
  @prop({ attribute: 'cta-text', reflect: true }) accessor ctaText = 'Get started';
  @prop({ type: Boolean, reflect: true }) accessor featured = false;
  @prop({ reflect: true }) accessor shape: CornerKind = 'chamfer';
  @prop({ reflect: true }) accessor radius = '12';
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;

  #surface!: KSurface;
  #planEl!: HTMLSpanElement;
  #badgeEl!: HTMLElement;
  #descEl!: HTMLParagraphElement;
  #priceEl!: HTMLSpanElement;
  #periodEl!: HTMLSpanElement;
  #ctaEl!: HTMLElement;

  protected override setup(): void {
    this.#surface = this.renderRoot.querySelector('k-surface') as KSurface;
    this.#planEl = this.renderRoot.querySelector('.plan') as HTMLSpanElement;
    this.#badgeEl = this.renderRoot.querySelector('.badge') as HTMLElement;
    this.#descEl = this.renderRoot.querySelector('.desc') as HTMLParagraphElement;
    this.#priceEl = this.renderRoot.querySelector('.price') as HTMLSpanElement;
    this.#periodEl = this.renderRoot.querySelector('.period') as HTMLSpanElement;
    this.#ctaEl = this.renderRoot.querySelector('.cta') as HTMLElement;

    this.#ctaEl.addEventListener('click', () => {
      const activePrice =
        this.billing === 'annual' && this.annualPrice ? this.annualPrice : this.price;
      emit<PricingSelectDetail>(this, 'k-select', {
        plan: this.plan,
        billing: this.billing,
        price: activePrice,
      });
    });
  }

  protected override update(_changed: PropertyValues): void {
    this.#surface.shape = this.shape;
    this.#surface.radius = this.radius;
    this.#surface.elevation = (this.featured ? 3 : 1) as ElevationLevel;
    this.#surface.acrylic = this.acrylic;

    this.#planEl.textContent = this.plan;
    this.#badgeEl.textContent = this.badge;
    this.#badgeEl.hidden = !this.badge;

    this.#descEl.textContent = this.description;
    this.#descEl.hidden = !this.description;

    const activePrice =
      this.billing === 'annual' && this.annualPrice ? this.annualPrice : this.price;
    this.#priceEl.textContent = activePrice;
    this.#periodEl.textContent = this.period;

    this.#ctaEl.textContent = this.ctaText;
    this.#ctaEl.setAttribute('variant', this.featured ? 'accent' : 'standard');
    this.#ctaEl.setAttribute('shape', this.shape);
  }
}

export function definePricingCard(): void {
  define('k-pricing-card', KPricingCard);
}
