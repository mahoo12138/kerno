import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { defineSleepStageBar, KSleepStageBar } from './sleep-stage-bar.js';

defineSleepStageBar();

declare global {
  interface HTMLElementTagNameMap {
    'k-sleep-stage-bar': KSleepStageBar;
  }
}

export { KSleepStageBar };
