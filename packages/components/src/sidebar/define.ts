import { define } from '@kerno/core';
import { KSidebar } from './sidebar.js';

define('k-sidebar', KSidebar);

declare global {
  interface HTMLElementTagNameMap {
    'k-sidebar': KSidebar;
  }
}

export { KSidebar };
