import { css, type CSSInput } from '@kerno/core';
import { token } from '@kerno/tokens';
import { floatingPanelStyles } from '../_shared/styles.js';

/**
 * Public customization surface for `<k-popover>`:
 *
 * --k-popover-width
 * --k-popover-max-width
 * --k-popover-padding
 * --k-popover-radius
 * --k-popover-bg
 */
export const popoverStyles: CSSInput = [
  floatingPanelStyles,
  css`
    :host {
      display: inline-block;
    }

    .trigger {
      display: inline-flex;
    }

    :host(:not([open])) .panel:not(.closing) {
      display: none;
    }

    .panel {
      z-index: ${token('zIndex.popover')};
      width: var(--k-popover-width, auto);
      max-width: var(--k-popover-max-width, 320px);
      padding: var(--k-popover-padding, ${token('spacing.md')});
      border-radius: var(--k-popover-radius, ${token('radius.lg')});
      border: ${token('control.borderWidth')} solid ${token('color.stroke.default')};
      background: var(--k-popover-bg, ${token('color.bg.layer')});
      font-size: ${token('font.size.sm')};
      line-height: ${token('font.lineHeight.normal')};
      box-shadow: ${token('elevation.4')};
      overflow: visible;
    }

    @media (prefers-reduced-transparency: reduce) {
      :host([acrylic]) .panel {
        background: var(--k-popover-bg, ${token('surface.acrylic.fallback')});
      }
    }
  `,
];
