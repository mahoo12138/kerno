import '@kerno/effects/surface/define';
import { defineActivityRings, KActivityRings } from './activity-rings.js';

defineActivityRings();

declare global {
  interface HTMLElementTagNameMap {
    'k-activity-rings': KActivityRings;
  }
}

export { KActivityRings };
