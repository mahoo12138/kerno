import { defineAnnouncementBar, KAnnouncementBar } from './announcement-bar.js';

defineAnnouncementBar();

declare global {
  interface HTMLElementTagNameMap {
    'k-announcement-bar': KAnnouncementBar;
  }
}

export { KAnnouncementBar };
