import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { defineHeroBanner, KHeroBanner } from './hero-banner.js';

defineHeroBanner();

declare global {
  interface HTMLElementTagNameMap {
    'k-hero-banner': KHeroBanner;
  }
}

export { KHeroBanner };
