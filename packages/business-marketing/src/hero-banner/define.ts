import { defineHeroBanner, KHeroBanner } from './hero-banner.js';

defineHeroBanner();

declare global {
  interface HTMLElementTagNameMap {
    'k-hero-banner': KHeroBanner;
  }
}

export { KHeroBanner };
