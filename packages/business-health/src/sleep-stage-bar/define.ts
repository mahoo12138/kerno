import { defineSleepStageBar, KSleepStageBar } from './sleep-stage-bar.js';

defineSleepStageBar();

declare global {
  interface HTMLElementTagNameMap {
    'k-sleep-stage-bar': KSleepStageBar;
  }
}

export { KSleepStageBar };
