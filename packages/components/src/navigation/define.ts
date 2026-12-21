import { define } from '@kerno/core';
import { KNav, KNavGroup, KNavItem } from './navigation.js';

define('k-nav', KNav);
define('k-nav-group', KNavGroup);
define('k-nav-item', KNavItem);

declare global {
  interface HTMLElementTagNameMap {
    'k-nav': KNav;
    'k-nav-group': KNavGroup;
    'k-nav-item': KNavItem;
  }
}

export { KNav, KNavGroup, KNavItem };
