import { define } from '@kerno/core';
import { KInputGroup } from './input-group.js';

define('k-input-group', KInputGroup);

declare global {
  interface HTMLElementTagNameMap {
    'k-input-group': KInputGroup;
  }
}

export { KInputGroup };
