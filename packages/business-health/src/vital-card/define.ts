import { defineVitalCard, KVitalCard } from './vital-card.js';

defineVitalCard();

declare global {
  interface HTMLElementTagNameMap {
    'k-vital-card': KVitalCard;
  }
}

export { KVitalCard };
