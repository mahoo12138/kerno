import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-distribution-bar>`:
 *
 * --k-dist-bar-radius
 * --k-dist-track-color
 */
export const distributionBarStyles = css`
  :host {
    display: block;
    width: 100%;
    font-family: ${token('font.family.sans')};
    color: ${token('color.fg.default')};
  }

  :host([hidden]) {
    display: none;
  }

  .track {
    display: flex;
    width: 100%;
    overflow: hidden;
    border-radius: var(--k-dist-bar-radius, ${token('radius.full')});
    background: var(--k-dist-track-color, ${token('color.control.default')});
  }

  .segment {
    height: 100%;
    cursor: pointer;
    transition:
      width ${token('motion.duration.normal')} ${token('motion.easing.standard')},
      opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      filter ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .segment:hover,
  .segment.active {
    filter: brightness(1.12);
  }

  .segment.dimmed {
    opacity: 0.28;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin-top: ${token('spacing.sm')};
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.secondary')};
  }

  .legend[hidden] {
    display: none;
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .legend-item.dimmed {
    opacity: 0.4;
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    flex-shrink: 0;
  }

  .val {
    font-family: ${token('font.family.mono')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.default')};
  }

  .pct {
    font-family: ${token('font.family.mono')};
    color: ${token('color.fg.secondary')};
  }
`;
