import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

export const treeStyles = css`
  :host {
    display: block;
    font-family: ${token('font.family.sans')};
  }

  :host([hidden]) {
    display: none;
  }

  .base {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 2px 0;
  }
`;

export const treeItemStyles = css`
  :host {
    display: block;
    font-family: ${token('font.family.sans')};
  }

  :host([hidden]) {
    display: none;
  }

  .row {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 4px 10px;
    border-radius: ${token('radius.sm')};
    color: ${token('color.fg.default')};
    font-size: ${token('font.size.sm')};
    line-height: ${token('font.lineHeight.tight')};
    cursor: pointer;
    user-select: none;
    outline: none;
    overflow: hidden;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .row[data-pressing] {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  /* Floating 3px architectural accent pill */
  .row::before {
    content: '';
    position: absolute;
    inset-inline-start: 4px;
    top: 50%;
    z-index: 2;
    width: 3px;
    height: 14px;
    border-radius: ${token('radius.full')};
    background: ${token('color.accent.default')};
    transform: translateY(-50%) scaleY(0);
    transition:
      transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1),
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  /* Pointer-tracked Reveal hover spotlight */
  .row::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      140px circle at var(--_kx, 50%) var(--_ky, 50%),
      color-mix(in srgb, ${token('color.accent.default')} 13%, transparent),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .row[data-hovering]::after {
    opacity: 1;
  }

  .row:hover {
    background: ${token('color.subtle.hover')};
  }

  .row:active {
    background: ${token('color.subtle.active')};
  }

  :host([selected]) > .row {
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    font-weight: ${token('font.weight.semibold')};
  }

  :host([selected]) > .row::before {
    transform: translateY(-50%) scaleY(1);
  }

  :host([selected]) > .row:hover {
    background: color-mix(in srgb, ${token('color.accent.hover')} 16%, transparent);
  }

  :host([selected]) > .row:hover::before {
    background: ${token('color.accent.hover')};
  }

  :host([selected]) > .row:active {
    background: color-mix(in srgb, ${token('color.accent.active')} 20%, transparent);
  }

  :host([selected]) > .row .icon {
    color: ${token('color.accent.text')};
  }

  .row:focus-visible {
    box-shadow: inset 0 0 0 1.5px ${token('color.accent.default')};
  }

  :host([disabled]) > .row {
    cursor: default;
    color: ${token('color.fg.disabled')};
    background: transparent;
  }

  :host([disabled]) > .row::before {
    transform: translateY(-50%) scaleY(0);
  }

  :host([disabled]) > .row::after {
    display: none;
  }

  .toggle,
  .check,
  .icon,
  .label {
    position: relative;
    z-index: 1;
  }

  .toggle {
    all: unset;
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    border-radius: 4px;
    color: ${token('color.fg.secondary')};
    cursor: pointer;
    transition:
      transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .toggle:hover:not(.leaf) {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .toggle:active:not(.leaf) {
    background: ${token('color.subtle.active')};
    transform: scale(0.9);
  }

  .toggle.leaf {
    visibility: hidden;
    pointer-events: none;
  }

  :host([expanded]) > .row .toggle:not(.spinning) {
    transform: rotate(90deg);
    color: ${token('color.fg.default')};
  }

  :host([expanded]) > .row .toggle:not(.spinning):active {
    transform: rotate(90deg) scale(0.9);
  }

  .toggle.spinning svg {
    animation: k-tree-spin ${token('motion.loop.spin')} linear infinite;
    color: ${token('color.accent.text')};
  }

  @keyframes k-tree-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .toggle svg {
    width: 12px;
    height: 12px;
    display: block;
  }

  .check {
    all: unset;
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    border: 1.5px solid ${token('color.stroke.strong')};
    border-radius: 4px;
    background: transparent;
    color: ${token('color.accent.fg')};
    cursor: pointer;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .check[hidden] {
    display: none;
  }

  .check:hover:not(:disabled) {
    border-color: ${token('color.accent.default')};
  }

  .check:active:not(:disabled) {
    transform: scale(0.88);
  }

  .check[aria-checked='true'],
  .check[aria-checked='mixed'] {
    background: ${token('color.accent.default')};
    border-color: transparent;
  }

  .check[aria-checked='true']:hover:not(:disabled),
  .check[aria-checked='mixed']:hover:not(:disabled) {
    background: ${token('color.accent.hover')};
    box-shadow: 0 0 0 2px color-mix(in srgb, ${token('color.accent.default')} 20%, transparent);
  }

  .check[aria-checked='true']:active:not(:disabled),
  .check[aria-checked='mixed']:active:not(:disabled) {
    background: ${token('color.accent.active')};
  }

  .check:disabled {
    cursor: default;
    border-color: ${token('color.fg.disabled')};
  }

  .check[aria-checked='true']:disabled,
  .check[aria-checked='mixed']:disabled {
    background: ${token('color.accent.disabled')};
    color: ${token('color.accent.fgDisabled')};
    border-color: transparent;
  }

  .check svg {
    width: 12px;
    height: 12px;
    display: block;
  }

  .icon {
    display: inline-flex;
    align-items: center;
    color: ${token('color.fg.secondary')};
    flex-shrink: 0;
    transition: color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .icon:not(.has-content) {
    display: none;
  }

  .label {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .children {
    position: relative;
    display: none;
    flex-direction: column;
    gap: 2px;
    padding-top: 2px;
    padding-inline-start: calc(var(--k-tree-indent, 20px) + 4px);
  }

  /* Subtle architectural indent guide line aligned under parent chevron */
  .children::before {
    content: '';
    position: absolute;
    inset-inline-start: 18.5px;
    top: 2px;
    bottom: 6px;
    width: 1px;
    background: color-mix(in srgb, ${token('color.stroke.subtle')} 75%, transparent);
    pointer-events: none;
    transition: background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  :host(:hover) > .children::before {
    background: color-mix(in srgb, ${token('color.stroke.strong')} 55%, transparent);
  }

  :host([selected]) > .children::before {
    background: color-mix(in srgb, ${token('color.accent.default')} 38%, transparent);
  }

  :host([expanded]) > .children {
    display: flex;
    animation: k-tree-branch-in 180ms cubic-bezier(0.2, 0, 0, 1);
  }

  @keyframes k-tree-branch-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .row,
    .row::before,
    .row::after,
    .toggle,
    .check,
    .icon,
    .children::before {
      transition: none;
    }

    :host([expanded]) > .children,
    .toggle.spinning svg {
      animation: none;
    }
  }
`;
