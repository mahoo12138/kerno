import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface (all optional):
 *
 * --k-button-height, --k-button-padding-x, --k-button-gap, --k-button-radius,
 * --k-button-font-size, --k-button-font-weight,
 * --k-button-bg, --k-button-bg-hover, --k-button-bg-active,
 * --k-button-fg, --k-button-border-color, --k-button-border-hover
 *
 * Kerno architectural button (`<k-button>`):
 * - Crisp `1px` architectural border with subtle surface elevation at rest
 * - Smooth tonal shift and pointer-tracked spotlight on `:hover`
 * - Decisive tactile compression on `:active` with no heavy frame jump
 */
export const buttonStyles = css`
  :host {
    --_height: ${token('control.height.md')};
    --_padding-x: ${token('control.paddingX.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: ${token('shape.radius.control')};
    --_bg: ${token('color.bg.layer')};
    --_bg-hover: color-mix(in srgb, ${token('color.fg.default')} 4%, ${token('color.bg.layer')});
    --_bg-active: color-mix(in srgb, ${token('color.fg.default')} 8%, ${token('color.bg.layer')});
    --_fg: ${token('color.fg.default')};
    --_fg-active: ${token('color.fg.default')};
    --_border-color: ${token('color.stroke.control')};
    --_border-hover: color-mix(in srgb, ${token('color.fg.default')} 26%, transparent);
    --_border-active: ${token('color.stroke.control')};
    --_shadow: 0 1px 2px rgba(0, 0, 0, 0.04), inset 0 -1px 0 ${token('color.stroke.subtle')};

    display: inline-flex;
    vertical-align: middle;
    -webkit-tap-highlight-color: transparent;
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

  :host([variant='accent']) {
    --_bg: ${token('color.accent.default')};
    --_bg-hover: ${token('color.accent.hover')};
    --_bg-active: ${token('color.accent.active')};
    --_fg: ${token('color.accent.fg')};
    --_fg-active: ${token('color.accent.fg')};
    --_border-color: transparent;
    --_border-hover: transparent;
    --_border-active: transparent;
    --_shadow:
      0 1px 2px color-mix(in srgb, ${token('color.accent.default')} 24%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.16);
  }

  :host([variant='subtle']) {
    --_bg: ${token('color.subtle.default')};
    --_bg-hover: ${token('color.subtle.hover')};
    --_bg-active: ${token('color.subtle.active')};
    --_border-color: transparent;
    --_border-hover: transparent;
    --_border-active: transparent;
    --_shadow: none;
  }

  .base {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: var(--k-button-gap, ${token('spacing.sm')});
    min-height: var(--k-button-height, var(--_height));
    padding-inline: var(--k-button-padding-x, var(--_padding-x));
    border: 1px solid var(--k-button-border-color, var(--_border-color));
    border-radius: var(--k-button-radius, var(--_radius));
    background: var(--k-button-bg, var(--_bg));
    color: var(--k-button-fg, var(--_fg));
    box-shadow: var(--_shadow);
    font-family: ${token('font.family.sans')};
    font-size: var(--k-button-font-size, var(--_font-size));
    font-weight: var(--k-button-font-weight, ${token('font.weight.medium')});
    line-height: ${token('font.lineHeight.tight')};
    white-space: nowrap;
    user-select: none;
    cursor: pointer;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1),
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .base::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      110px circle at var(--_kx, 50%) var(--_ky, 50%),
      var(--_spot, color-mix(in srgb, ${token('color.accent.default')} 12%, transparent)),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  :host([variant='accent']) .base {
    --_spot: rgba(255, 255, 255, 0.22);
  }

  .base[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  :host([shape='chamfer']) .base,
  :host([shape='scallop']) .base,
  :host([shape='notch']) .base {
    border-color: transparent;
    box-shadow: none;
  }

  .shape-stroke {
    position: absolute;
    inset: -1px;
    width: calc(100% + 2px);
    height: calc(100% + 2px);
    pointer-events: none;
    overflow: visible;
    fill: none;
    stroke: var(--k-button-border-color, var(--_border-color));
    stroke-width: 1.5px;
    transition: stroke ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base:hover:not(:disabled) {
    background: var(--k-button-bg-hover, var(--_bg-hover));
    border-color: var(--k-button-border-hover, var(--k-button-border-color, var(--_border-hover)));
  }

  :host([shape='chamfer']) .base:hover:not(:disabled),
  :host([shape='scallop']) .base:hover:not(:disabled),
  :host([shape='notch']) .base:hover:not(:disabled) {
    border-color: transparent;
  }

  .base:hover:not(:disabled) .shape-stroke {
    stroke: var(--k-button-border-hover, var(--k-button-border-color, var(--_border-hover)));
  }

  .base:active:not(:disabled) {
    background: var(--k-button-bg-active, var(--_bg-active));
    border-color: var(--k-button-border-color, var(--_border-active));
    color: var(--k-button-fg, var(--_fg-active));
    box-shadow: none;
  }

  .base:active:not(:disabled) .shape-stroke {
    stroke: var(--k-button-border-color, var(--_border-active));
  }

  .base:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: ${token('focus.ringOffset')};
    box-shadow: 0 0 0 1px ${token('color.stroke.focusInner')};
  }

  .base:disabled {
    cursor: default;
    background: ${token('color.control.disabled')};
    color: ${token('color.fg.disabled')};
    border-color: ${token('color.stroke.default')};
    box-shadow: none;
  }

  .base:disabled .shape-stroke {
    stroke: ${token('color.stroke.default')};
  }

  :host([variant='accent']) .base:disabled {
    background: ${token('color.accent.disabled')};
    color: ${token('color.accent.fgDisabled')};
    border-color: transparent;
  }

  :host([variant='subtle']) .base:disabled {
    background: ${token('color.subtle.disabled')};
    border-color: transparent;
  }

  .label,
  .prefix,
  .suffix,
  .spinner {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
  }

  .spinner svg {
    width: 1em;
    height: 1em;
    animation: k-button-spin ${token('motion.loop.spin')} linear infinite;
  }

  :host([loading]) .base {
    cursor: wait;
    opacity: 0.85;
  }

  @keyframes k-button-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .prefix:not(.has-content),
  .suffix:not(.has-content) {
    display: none;
  }

  ::slotted(svg),
  ::slotted(img) {
    width: 1em;
    height: 1em;
  }

  @media (forced-colors: active) {
    .base {
      border-color: ButtonText;
    }
    .base:disabled {
      border-color: GrayText;
      color: GrayText;
    }
  }
`;
