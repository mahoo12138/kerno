import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-copy-button>`:
 *
 * --k-copy-button-radius
 */
export const copyButtonStyles = css`
  :host {
    --_height: ${token('control.height.md')};
    --_pad-x: ${token('control.paddingX.md')};
    --_font-size: ${token('font.size.sm')};

    display: inline-flex;
    vertical-align: middle;
    font-family: ${token('font.family.sans')};
  }

  :host([hidden]) {
    display: none;
  }

  :host([size='sm']) {
    --_height: ${token('control.height.sm')};
    --_pad-x: ${token('control.paddingX.sm')};
    --_font-size: ${token('font.size.xs')};
  }

  :host([size='lg']) {
    --_height: ${token('control.height.lg')};
    --_pad-x: ${token('control.paddingX.lg')};
    --_font-size: ${token('font.size.md')};
  }

  .btn {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: var(--_height);
    padding-inline: var(--_pad-x);
    border: 1px solid ${token('color.stroke.control')};
    border-radius: var(--k-copy-button-radius, ${token('shape.radius.control')});
    overflow: hidden;
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.04),
      inset 0 -1px 0 ${token('color.stroke.subtle')};
    font-size: var(--_font-size);
    font-weight: ${token('font.weight.medium')};
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .btn[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .btn::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      110px circle at var(--_kx, 50%) var(--_ky, 50%),
      color-mix(in srgb, ${token('color.accent.default')} 12%, transparent),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .btn[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  .icon,
  .text {
    position: relative;
    z-index: 1;
  }

  .btn:hover:not(:disabled) {
    background: color-mix(in srgb, ${token('color.fg.default')} 4%, ${token('color.bg.layer')});
    border-color: color-mix(in srgb, ${token('color.fg.default')} 26%, transparent);
  }

  .btn:active:not(:disabled) {
    background: color-mix(in srgb, ${token('color.fg.default')} 8%, ${token('color.bg.layer')});
    border-color: ${token('color.stroke.control')};
    box-shadow: none;
  }

  :host([variant='accent']) .btn {
    background: ${token('color.accent.default')};
    border-color: transparent;
    color: ${token('color.accent.fg')};
    box-shadow:
      0 1px 2px color-mix(in srgb, ${token('color.accent.default')} 24%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.16);
  }

  :host([variant='accent']) .btn:hover:not(:disabled) {
    background: ${token('color.accent.hover')};
    border-color: transparent;
  }

  :host([variant='accent']) .btn:active:not(:disabled) {
    background: ${token('color.accent.active')};
    border-color: transparent;
    box-shadow: none;
  }

  :host([variant='subtle']) .btn {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
  }

  :host([variant='subtle']) .btn:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
    border-color: transparent;
  }

  :host([variant='subtle']) .btn:active:not(:disabled) {
    background: ${token('color.subtle.active')};
    border-color: transparent;
  }

  :host([copied]) .btn {
    background: ${token('color.status.success.bg')};
    border-color: ${token('color.status.success.solid')};
    color: ${token('color.status.success.fg')};
    box-shadow: none;
  }

  .btn:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: 2px;
  }

  .btn:disabled {
    cursor: default;
    opacity: 0.5;
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
  }

  .icon svg {
    width: 14px;
    height: 14px;
    display: block;
  }
`;
