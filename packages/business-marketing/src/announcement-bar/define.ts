import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { defineAnnouncementBar, KAnnouncementBar } from './announcement-bar.js';

defineAnnouncementBar();

declare global {
  interface HTMLElementTagNameMap {
    'k-announcement-bar': KAnnouncementBar;
  }
}

export { KAnnouncementBar };
