import { css, type CSSInput } from '@kerno/core';
import { token } from '@kerno/tokens';
import { floatingPanelStyles } from '../_shared/styles.js';

/**
 * Public customization surface for `<k-hover-card>`:
 *
 * --k-hover-card-width
 * --k-hover-card-padding
 * --k-hover-card-radius
 */
export const hoverCardStyles: CSSInput = [
  floatingPanelStyles,
  css`
    :host {
      display: inline-flex;
      vertical-align: middle;
      font-family: ${token('font.family.sans')};
    }

    :host([hidden]) {
      display: none;
    }

    .trigger {
      display: inline-flex;
      align-items: center;
    }

    .card {
      padding: var(--k-hover-card-padding, 14px);
      width: var(--k-hover-card-width, 280px);
      max-width: min(360px, calc(100vw - 24px));
      border-radius: var(--k-hover-card-radius, ${token('shape.radius.overlay')});
      box-shadow: ${token('elevation.4')};
      z-index: ${token('zIndex.popover')};
      font-size: ${token('font.size.sm')};
      line-height: 1.5;
    }

    .card:not(:popover-open) {
      display: none;
    }
  `,
];
