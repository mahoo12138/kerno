import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { defineChangelogItem, KChangelogItem } from './changelog-item.js';

defineChangelogItem();

declare global {
  interface HTMLElementTagNameMap {
    'k-changelog-item': KChangelogItem;
  }
}

export { KChangelogItem };
