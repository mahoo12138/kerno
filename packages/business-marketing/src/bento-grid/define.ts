import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { defineBentoGrid, KBentoGrid, KBentoItem } from './bento-grid.js';

defineBentoGrid();

declare global {
  interface HTMLElementTagNameMap {
    'k-bento-grid': KBentoGrid;
    'k-bento-item': KBentoItem;
  }
}

export { KBentoGrid, KBentoItem };
