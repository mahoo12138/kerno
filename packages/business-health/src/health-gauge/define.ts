import { defineHealthGauge, KHealthGauge } from './health-gauge.js';

defineHealthGauge();

declare global {
  interface HTMLElementTagNameMap {
    'k-health-gauge': KHealthGauge;
  }
}

export { KHealthGauge };
