import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import '@kerno/primitives/button/define';
import { definePricingCard, KPricingCard } from './pricing-card.js';

definePricingCard();

declare global {
  interface HTMLElementTagNameMap {
    'k-pricing-card': KPricingCard;
  }
}

export { KPricingCard };
