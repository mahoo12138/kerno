import { define } from '@kerno/core';
import { KText } from './text.js';

define('k-text', KText);

declare global {
  interface HTMLElementTagNameMap {
    'k-text': KText;
  }
}
