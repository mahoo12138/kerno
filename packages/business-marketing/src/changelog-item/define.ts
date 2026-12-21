import { defineChangelogItem, KChangelogItem } from './changelog-item.js';

defineChangelogItem();

declare global {
  interface HTMLElementTagNameMap {
    'k-changelog-item': KChangelogItem;
  }
}

export { KChangelogItem };
