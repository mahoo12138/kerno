import { css, type CSSInput } from '@kerno/core';
import { token } from '@kerno/tokens';
import { floatingPanelStyles, shapeStrokeStyles, tactileOptionStyles } from '../_shared/styles.js';

/**
 * Public customization surface for `<k-cascader>`:
 *
 * --k-cascader-height
 * --k-cascader-radius
 * --k-cascader-bg
 * --k-cascader-border-color
 * --k-cascader-border-color-focus
 */
export const cascaderStyles: CSSInput = [
  floatingPanelStyles,
  tactileOptionStyles,
  css`
    :host {
      --_height: ${token('control.height.md')};
      --_padding-x: ${token('control.paddingX.md')};
      --_font-size: ${token('font.size.sm')};
      --_radius: ${token('shape.radius.control')};
      --_border: var(--k-cascader-border-color, ${token('color.stroke.control')});

      display: inline-flex;
      vertical-align: middle;
      min-width: min(230px, 100%);
      max-width: 100%;
      font-family: ${token('font.family.sans')};
    }

    :host([size='sm']) {
      --_height: ${token('control.height.sm')};
      --_padding-x: ${token('control.paddingX.sm')};
      --_font-size: ${token('font.size.xs')};
    }

    :host([size='lg']) {
      --_height: ${token('control.height.lg')};
      --_padding-x: ${token('control.paddingX.lg')};
      --_font-size: ${token('font.size.md')};
    }

    .trigger {
      all: unset;
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      flex: 1 1 auto;
      min-width: 0;
      max-width: 100%;
      align-items: center;
      justify-content: space-between;
      gap: ${token('spacing.sm')};
      min-height: var(--k-cascader-height, var(--_height));
      padding-inline: var(--_padding-x);
      border: 1px solid var(--_border);
      border-radius: var(--k-cascader-radius, var(--_radius));
      background: var(--k-cascader-bg, ${token('color.bg.layer')});
      color: ${token('color.fg.default')};
      font-size: var(--_font-size);
      box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
      cursor: pointer;
      user-select: none;
      transition:
        background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    .trigger:hover:not(:disabled) {
      --_border: var(
        --k-cascader-border-color,
        color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
      );
      background: color-mix(
        in srgb,
        ${token('color.bg.layer')} 92%,
        ${token('color.fg.default')} 3%
      );
    }

    :host([open]) .trigger,
    .trigger:focus-visible {
      --_border: var(--k-cascader-border-color-focus, ${token('color.accent.default')});
      box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
      outline: none;
    }

    :host([data-user-invalid]) .trigger {
      --_border: ${token('color.status.danger.solid')};
      box-shadow: 0 0 0 3px
        color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
    }

    .trigger:disabled {
      cursor: default;
      background: ${token('color.control.disabled')};
      color: ${token('color.fg.disabled')};
      --_border: ${token('color.stroke.default')};
      box-shadow: none;
    }

    .display {
      position: relative;
      z-index: 2;
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .display.placeholder {
      color: ${token('color.fg.tertiary')};
    }

    .trailing {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .clear-btn {
      all: unset;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: ${token('shape.radius.control')};
      color: ${token('color.fg.secondary')};
      cursor: pointer;
    }

    .clear-btn[hidden] {
      display: none;
    }

    .clear-btn:hover {
      background: ${token('color.subtle.hover')};
      color: ${token('color.fg.default')};
    }

    .arrow {
      display: inline-flex;
      width: 13px;
      height: 13px;
      color: ${token('color.fg.secondary')};
      transition:
        transform ${token('motion.duration.fast')} ${token('motion.easing.decelerate')},
        color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    :host([open]) .arrow {
      transform: rotate(180deg);
      color: ${token('color.accent.text')};
    }

    .clear-btn svg,
    .arrow svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    :host(:not([open])) .panel:not(.closing) {
      display: none;
    }

    .panel {
      user-select: none;
      max-width: calc(100vw - 24px);
      overflow-x: auto;
    }

    .path-bar {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 6px 10px;
      border-bottom: 1px solid ${token('color.stroke.subtle')};
      font-family: ${token('font.family.mono')};
      font-size: ${token('font.size.3xs')};
      color: ${token('color.fg.tertiary')};
      white-space: nowrap;
    }

    .path-bar[hidden] {
      display: none;
    }

    .path-seg {
      color: ${token('color.fg.secondary')};
    }

    .path-seg:last-child {
      color: ${token('color.accent.text')};
      font-weight: ${token('font.weight.semibold')};
    }

    .menus {
      display: flex;
      align-items: stretch;
    }

    .menu {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 162px;
      max-height: 248px;
      overflow-y: auto;
      padding: 5px;
      box-sizing: border-box;
    }

    .menu + .menu {
      border-inline-start: 1px solid ${token('color.stroke.subtle')};
    }

    .item {
      justify-content: space-between;
      gap: 10px;
    }

    .item > span {
      position: relative;
      z-index: 1;
    }

    .item:focus-visible {
      outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
      outline-offset: -2px;
    }

    .item-chevron,
    .item-check {
      display: inline-flex;
      width: 13px;
      height: 13px;
      flex-shrink: 0;
    }

    .item-chevron {
      color: ${token('color.fg.tertiary')};
    }

    .item-check {
      color: ${token('color.accent.text')};
    }

    .item-chevron svg,
    .item-check svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  `,
  shapeStrokeStyles,
];
