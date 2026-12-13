import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-sparkline>`:
 *
 * --k-sparkline-color
 */
export const sparklineStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    color: var(--k-sparkline-color, ${token('color.accent.default')});
  }

  :host([hidden]) {
    display: none;
  }

  .svg {
    display: block;
    overflow: visible;
  }

  .line {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .area {
    stroke: none;
    opacity: 0.16;
  }

  .bar {
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .bar:hover {
    opacity: 1 !important;
  }
`;
