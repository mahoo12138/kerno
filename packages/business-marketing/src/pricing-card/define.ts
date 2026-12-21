import { definePricingCard, KPricingCard } from './pricing-card.js';

definePricingCard();

declare global {
  interface HTMLElementTagNameMap {
    'k-pricing-card': KPricingCard;
  }
}

export { KPricingCard };
