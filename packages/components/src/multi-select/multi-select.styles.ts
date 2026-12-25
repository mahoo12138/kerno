import { css, type CSSInput } from '@kerno/core';
import { token } from '@kerno/tokens';
import {
  floatingPanelStyles,
  pillListStyles,
  shapeStrokeStyles,
  tactileOptionStyles,
} from '../_shared/styles.js';

/**
 * Public customization surface for `<k-multi-select>`:
 *
 * --k-multi-select-radius
 * --k-multi-select-bg
 * --k-multi-select-border-color
 * --k-multi-select-border-color-focus
 */
export const multiSelectStyles: CSSInput = [
  floatingPanelStyles,
  tactileOptionStyles,
  pillListStyles,
  css`
    :host {
      --_min-height: ${token('control.height.md')};
      --_font-size: ${token('font.size.sm')};
      --_radius: var(--k-multi-select-radius, ${token('shape.radius.control')});
      --_border: var(--k-multi-select-border-color, ${token('color.stroke.control')});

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
      background: var(--k-multi-select-bg, ${token('color.bg.layer')});
      color: ${token('color.fg.default')};
      box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
      cursor: pointer;
      transition:
        border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    .control:hover:not(.disabled) {
      --_border: var(
        --k-multi-select-border-color,
        color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
      );
    }

    .control:focus-within:not(.disabled),
    :host([open]) .control:not(.disabled) {
      --_border: var(--k-multi-select-border-color-focus, ${token('color.accent.default')});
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

    .search {
      all: unset;
      flex: 1 1 70px;
      min-width: 48px;
      font-size: var(--_font-size);
      line-height: 1.4;
      color: inherit;
      cursor: text;
    }

    .search[readonly] {
      cursor: pointer;
    }

    .search::placeholder {
      color: ${token('color.fg.tertiary')};
    }

    .trailing {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }

    .arrow {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      color: ${token('color.fg.secondary')};
      transition:
        transform ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    :host([open]) .arrow {
      transform: rotate(180deg);
      color: ${token('color.accent.text')};
    }

    .arrow svg {
      width: 13px;
      height: 13px;
    }

    .panel {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 5px;
      min-width: 220px;
      max-height: 260px;
      overflow: auto;
    }

    .panel:not(:popover-open) {
      display: none;
    }

    .option {
      gap: 8px;
    }

    .option > span {
      position: relative;
      z-index: 1;
    }

    .box {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      border: 1.5px solid ${token('color.stroke.control')};
      border-radius: ${token('shape.radius.control')};
      background: transparent;
      color: ${token('color.accent.fg')};
      transition:
        background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    .option:hover:not(:disabled) .box {
      border-color: color-mix(in srgb, ${token('color.fg.default')} 50%, transparent);
    }

    .option[aria-selected='true'] .box {
      background: ${token('color.accent.default')};
      border-color: ${token('color.accent.default')};
    }

    .option[aria-selected='true']:hover:not(:disabled) .box {
      background: ${token('color.accent.hover')};
      border-color: ${token('color.accent.hover')};
    }

    .box svg {
      width: 10px;
      height: 10px;
      opacity: 0;
      transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    .option[aria-selected='true'] .box svg {
      opacity: 1;
    }

    .option-label {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
  shapeStrokeStyles,
];
