import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { defineHabitTracker, KHabitTracker } from './habit-tracker.js';

defineHabitTracker();

declare global {
  interface HTMLElementTagNameMap {
    'k-habit-tracker': KHabitTracker;
  }
}

export { KHabitTracker };
