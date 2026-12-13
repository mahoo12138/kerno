import { define } from '@kerno/core';
import { KSparkline } from './sparkline.js';

define('k-sparkline', KSparkline);

declare global {
  interface HTMLElementTagNameMap {
    'k-sparkline': KSparkline;
  }
}
