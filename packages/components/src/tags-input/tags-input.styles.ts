import { css, type CSSInput } from '@kerno/core';
import { token } from '@kerno/tokens';
import {
  floatingPanelStyles,
  pillListStyles,
  shapeStrokeStyles,
  tactileOptionStyles,
} from '../_shared/styles.js';

/**
 * Public customization surface for `<k-tags-input>`:
 *
 * --k-tags-input-radius
 * --k-tags-input-bg
 * --k-tags-input-border-color
 * --k-tags-input-border-color-focus
 */
export const tagsInputStyles: CSSInput = [
  floatingPanelStyles,
  tactileOptionStyles,
  pillListStyles,
  css`
    :host {
      --_min-height: ${token('control.height.md')};
      --_font-size: ${token('font.size.sm')};
      --_radius: var(--k-tags-input-radius, ${token('shape.radius.control')});
      --_border: var(--k-tags-input-border-color, ${token('color.stroke.control')});

      display: inline-flex;
      vertical-align: middle;
      min-width: min(240px, 100%);
      max-width: 100%;
      font-family: ${token('font.family.sans')};
    }

    :host([size='sm']) {
      --_min-height: ${token('control.height.sm')};
      --_font-size: ${token('font.size.xs')};
    }

    :host([size='lg']) {
      --_min-height: ${token('control.height.lg')};
      --_font-size: ${token('font.size.md')};
    }

    .control {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      gap: 6px;
      min-width: 0;
      max-width: 100%;
      min-height: var(--_min-height);
      padding: 4px 8px;
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--k-tags-input-bg, ${token('color.bg.layer')});
      color: ${token('color.fg.default')};
      box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
      cursor: text;
      transition:
        border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    .control:hover:not(.disabled) {
      --_border: var(
        --k-tags-input-border-color,
        color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
      );
    }

    .control:focus-within:not(.disabled),
    :host([open]) .control:not(.disabled) {
      --_border: var(--k-tags-input-border-color-focus, ${token('color.accent.default')});
      box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
    }

    :host([data-user-invalid]) .control {
      --_border: ${token('color.status.danger.solid')};
      box-shadow: 0 0 0 3px
        color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
    }

    .control.disabled {
      cursor: default;
      background: ${token('color.control.disabled')};
      color: ${token('color.fg.disabled')};
      box-shadow: none;
      --_border: ${token('color.stroke.default')};
    }

    .input {
      all: unset;
      flex: 1 1 80px;
      min-width: 60px;
      font-size: var(--_font-size);
      line-height: 1.4;
      color: inherit;
    }

    .input::placeholder {
      color: ${token('color.fg.tertiary')};
    }

    .clear-btn {
      position: relative;
      z-index: 2;
      flex-shrink: 0;
    }

    .panel {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 5px;
      min-width: 200px;
      max-height: 220px;
      overflow: auto;
    }

    .panel:not(:popover-open) {
      display: none;
    }
  `,
  shapeStrokeStyles,
];
