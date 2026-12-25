import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-bar-chart>`:
 *
 * --k-chart-grid-color
 * --k-chart-axis-color
 * --k-chart-bar-radius
 */
export const barChartStyles = css`
  :host {
    display: block;
    position: relative;
    width: 100%;
    font-family: ${token('font.family.sans')};
    color: ${token('color.fg.default')};
  }

  :host([hidden]) {
    display: none;
  }

  .wrap {
    position: relative;
    width: 100%;
  }

  .svg {
    display: block;
    width: 100%;
    overflow: visible;
    user-select: none;
  }

  .grid-line {
    stroke: var(--k-chart-grid-color, ${token('color.stroke.subtle')});
    stroke-width: 1;
  }

  .axis-line {
    stroke: var(--k-chart-axis-color, ${token('color.stroke.default')});
    stroke-width: 1;
  }

  .tick-label {
    fill: ${token('color.fg.secondary')};
    font-size: 11px;
    font-family: ${token('font.family.mono')};
  }

  .bar-group {
    cursor: pointer;
  }

  .bar-rect {
    transition:
      opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      filter ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .bar-group:hover .bar-rect,
  .bar-group.active .bar-rect {
    filter: brightness(1.1);
  }

  .bar-rect.dimmed {
    opacity: 0.22;
  }

  .empty {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 140px;
    color: ${token('color.fg.secondary')};
    font-size: ${token('font.size.sm')};
  }

  .tooltip {
    position: absolute;
    z-index: ${token('zIndex.tooltip')};
    pointer-events: none;
    padding: ${token('spacing.xs')} ${token('spacing.sm')};
    border-radius: ${token('shape.radius.overlay')};
    background: ${token('color.bg.layer')};
    border: 1px solid ${token('color.stroke.default')};
    box-shadow: ${token('elevation.3')};
    color: ${token('color.fg.default')};
    font-size: ${token('font.size.xs')};
    line-height: 1.45;
    white-space: nowrap;
    opacity: 0;
    transform: translate(-50%, -100%);
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .tooltip.visible {
    opacity: 1;
  }

  .tooltip-title {
    font-weight: ${token('font.weight.semibold')};
    font-family: ${token('font.family.mono')};
    margin-bottom: 4px;
  }

  .tooltip-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .tooltip-key {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: ${token('color.fg.secondary')};
  }

  .tooltip-val {
    font-family: ${token('font.family.mono')};
    font-weight: ${token('font.weight.semibold')};
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px;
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
    padding: 2px 4px;
    border-radius: ${token('radius.sm')};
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
`;
