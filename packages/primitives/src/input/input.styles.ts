import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-input>`:
 *
 * --k-input-height, --k-input-padding-x, --k-input-gap, --k-input-radius,
 * --k-input-font-size, --k-input-bg, --k-input-bg-hover, --k-input-bg-focus,
 * --k-input-fg, --k-input-placeholder-color,
 * --k-input-border-color, --k-input-border-color-focus
 *
 * Kerno structural text input (`<k-input>`):
 * - Crisp `1px` architectural border with subtle inset base shadow
 * - Luminous focus/invalid aura matching `<k-select>` and `<k-autocomplete>`
 */
export const inputStyles = css`
  :host {
    --_height: ${token('control.height.md')};
    --_padding-x: ${token('control.paddingX.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: ${token('shape.radius.control')};
    --_bg: ${token('color.bg.layer')};
    --_bg-hover: ${token('color.bg.layer')};
    --_bg-focus: ${token('color.bg.layer')};
    --_fg: ${token('color.fg.default')};
    --_placeholder: ${token('color.fg.tertiary')};
    --_border-color: ${token('color.stroke.control')};
    --_border-hover: color-mix(in srgb, ${token('color.fg.default')} 42%, transparent);
    --_border-focus: ${token('color.accent.default')};

    display: inline-flex;
    vertical-align: middle;
    min-width: min(180px, 100%);
  }

  :host([hidden]) {
    display: none;
  }

  :host([shape='chamfer']),
  :host([shape='scallop']),
  :host([shape='notch']) {
    --_radius: ${token('shape.radius.parametric')};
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

  :host([data-user-invalid]) {
    --_border-color: ${token('color.status.danger.solid')};
    --_border-hover: ${token('color.status.danger.solid')};
    --_border-focus: ${token('color.status.danger.solid')};
  }

  .base {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    align-items: center;
    gap: var(--k-input-gap, ${token('spacing.xs')});
    min-height: var(--k-input-height, var(--_height));
    padding-inline: var(--k-input-padding-x, var(--_padding-x));
    border: 1px solid var(--k-input-border-color, var(--_border-color));
    border-radius: var(--k-input-radius, var(--_radius));
    background: var(--k-input-bg, var(--_bg));
    color: var(--k-input-fg, var(--_fg));
    font-family: ${token('font.family.sans')};
    font-size: var(--k-input-font-size, var(--_font-size));
    line-height: ${token('font.lineHeight.tight')};
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    cursor: text;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base:hover:not(.disabled) {
    background: var(--k-input-bg-hover, var(--_bg-hover));
    border-color: var(--k-input-border-color, var(--_border-hover));
  }

  .base:focus-within:not(.disabled) {
    background: var(--k-input-bg-focus, var(--_bg-focus));
    border-color: var(--k-input-border-color-focus, var(--_border-focus));
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
  }

  :host([data-user-invalid]) .base {
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
  }

  .base.disabled {
    cursor: default;
    background: ${token('color.control.disabled')};
    color: ${token('color.fg.disabled')};
    border-color: ${token('color.stroke.default')};
    box-shadow: none;
  }

  :host([shape='chamfer']) .base,
  :host([shape='scallop']) .base,
  :host([shape='notch']) .base {
    border-color: transparent;
    box-shadow: none;
    outline: none;
  }

  .shape-stroke {
    position: absolute;
    inset: -1px;
    width: calc(100% + 2px);
    height: calc(100% + 2px);
    pointer-events: none;
    overflow: visible;
    fill: none;
    stroke: var(--k-input-border-color, var(--_border-color));
    stroke-width: 1.5px;
    transition: stroke ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base:hover:not(.disabled) .shape-stroke {
    stroke: var(--k-input-border-color, var(--_border-hover));
  }

  .base:focus-within:not(.disabled) .shape-stroke {
    stroke: var(--k-input-border-color-focus, var(--_border-focus));
    stroke-width: 1.5px;
  }

  .base.disabled .shape-stroke {
    stroke: ${token('color.stroke.default')};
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
    font: inherit;
    cursor: inherit;
  }

  .input::placeholder {
    color: var(--k-input-placeholder-color, var(--_placeholder));
    opacity: 1;
  }

  .input::-webkit-search-decoration,
  .input::-webkit-search-cancel-button {
    -webkit-appearance: none;
  }

  .prefix,
  .suffix {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    color: ${token('color.fg.secondary')};
    flex-shrink: 0;
  }

  .prefix:not(.has-content),
  .suffix:not(.has-content) {
    display: none;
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
    color: ${token('color.fg.default')};
    background: ${token('color.subtle.hover')};
  }

  .action-btn svg {
    width: 14px;
    height: 14px;
    display: block;
  }
`;
