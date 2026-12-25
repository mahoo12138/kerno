import { define } from '@kerno/core';
import { KDistributionBar } from './distribution-bar.js';

define('k-distribution-bar', KDistributionBar);

declare global {
  interface HTMLElementTagNameMap {
    'k-distribution-bar': KDistributionBar;
  }
}
