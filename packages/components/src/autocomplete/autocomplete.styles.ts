import { css, type CSSInput } from '@kerno/core';
import { token } from '@kerno/tokens';
import { floatingPanelStyles, shapeStrokeStyles, tactileOptionStyles } from '../_shared/styles.js';

/**
 * Public customization surface for `<k-autocomplete>`:
 *
 * --k-autocomplete-height
 * --k-autocomplete-radius
 * --k-autocomplete-bg
 * --k-autocomplete-fg
 * --k-autocomplete-border-color
 * --k-autocomplete-border-color-focus
 */
export const autocompleteStyles: CSSInput = [
  floatingPanelStyles,
  tactileOptionStyles,
  css`
    :host {
      --_height: ${token('control.height.md')};
      --_padding-x: ${token('control.paddingX.md')};
      --_font-size: ${token('font.size.sm')};
      --_radius: ${token('shape.radius.control')};
      --_border: var(--k-autocomplete-border-color, ${token('color.stroke.control')});

      display: inline-flex;
      vertical-align: middle;
      min-width: 220px;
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

    .hidden-slot {
      display: none;
    }

    .base {
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      flex: 1 1 auto;
      align-items: center;
      gap: ${token('spacing.xs')};
      min-height: var(--k-autocomplete-height, var(--_height));
      padding-inline: var(--_padding-x);
      border: 1px solid var(--_border);
      border-radius: var(--k-autocomplete-radius, var(--_radius));
      background: var(--k-autocomplete-bg, ${token('color.bg.layer')});
      color: var(--k-autocomplete-fg, ${token('color.fg.default')});
      box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
      cursor: text;
      transition:
        background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
        box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    .base:hover:not(.disabled) {
      --_border: var(
        --k-autocomplete-border-color,
        color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
      );
    }

    :host([open]) .base,
    .base:focus-within:not(.disabled) {
      --_border: var(--k-autocomplete-border-color-focus, ${token('color.accent.default')});
      box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
    }

    :host([data-user-invalid]) .base {
      --_border: ${token('color.status.danger.solid')};
      box-shadow: 0 0 0 3px
        color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
    }

    .base.disabled {
      cursor: default;
      background: ${token('color.control.disabled')};
      color: ${token('color.fg.disabled')};
      --_border: ${token('color.stroke.default')};
      box-shadow: none;
    }

    .lead-icon {
      position: relative;
      z-index: 2;
      display: inline-flex;
      width: 14px;
      height: 14px;
      color: ${token('color.fg.tertiary')};
      flex-shrink: 0;
      transition: color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
    }

    :host([open]) .lead-icon,
    .base:focus-within:not(.disabled) .lead-icon {
      color: ${token('color.accent.text')};
    }

    .lead-icon svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .input {
      all: unset;
      position: relative;
      z-index: 2;
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
      height: 100%;
      color: inherit;
      font-family: inherit;
      font-size: var(--_font-size);
      line-height: ${token('font.lineHeight.tight')};
    }

    .input::placeholder {
      color: ${token('color.fg.tertiary')};
      opacity: 1;
    }

    .action-btn {
      all: unset;
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: ${token('shape.radius.control')};
      color: ${token('color.fg.secondary')};
      cursor: pointer;
      flex-shrink: 0;
    }

    .action-btn[hidden] {
      display: none;
    }

    .action-btn:hover {
      background: ${token('color.subtle.hover')};
      color: ${token('color.fg.default')};
    }

    .action-btn svg,
    .spinner svg {
      width: 13px;
      height: 13px;
      display: block;
    }

    .spinner {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      color: ${token('color.accent.text')};
      flex-shrink: 0;
    }

    .spinner[hidden] {
      display: none;
    }

    .spinner svg {
      animation: k-ac-spin ${token('motion.loop.spin')} linear infinite;
    }

    @keyframes k-ac-spin {
      to {
        transform: rotate(360deg);
      }
    }

    :host(:not([open])) .listbox:not(.closing) {
      display: none;
    }

    .listbox {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 180px;
      max-height: 268px;
      overflow: auto;
      padding: 5px;
    }

    .option {
      justify-content: space-between;
      gap: ${token('spacing.sm')};
    }

    .opt-body {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
      flex: 1 1 auto;
    }

    .opt-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .opt-desc {
      font-size: ${token('font.size.xs')};
      font-weight: ${token('font.weight.regular')};
      color: ${token('color.fg.tertiary')};
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .opt-check {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      color: ${token('color.accent.text')};
    }

    .opt-check svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  `,
  shapeStrokeStyles,
];
