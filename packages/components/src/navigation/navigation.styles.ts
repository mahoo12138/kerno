import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

export const navItemStyles = css`
  :host {
    display: inline-flex;
  }

  :host([hidden]) {
    display: none;
  }

  .base {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    gap: ${token('spacing.sm')};
    min-height: ${token('control.height.md')};
    padding: 4px ${token('spacing.md')};
    border-radius: ${token('radius.md')};
    overflow: hidden;
    color: ${token('color.fg.secondary')};
    font-family: ${token('font.family.sans')};
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.regular')};
    cursor: pointer;
    user-select: none;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .base[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .base::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      120px circle at var(--_kx, 50%) var(--_ky, 50%),
      color-mix(in srgb, ${token('color.accent.default')} 14%, transparent),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  .base:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .base:active:not(:disabled) {
    background: ${token('color.subtle.active')};
  }

  :host([active]) .base {
    background: color-mix(in srgb, ${token('color.accent.default')} 14%, transparent);
    color: ${token('color.fg.default')};
    font-weight: ${token('font.weight.semibold')};
  }

  :host([active]) .base:hover:not(:disabled) {
    background: color-mix(in srgb, ${token('color.accent.hover')} 22%, transparent);
  }

  :host([active]) .base:active:not(:disabled) {
    background: color-mix(in srgb, ${token('color.accent.active')} 28%, transparent);
  }

  .base::before {
    content: '';
    position: absolute;
    left: 2px;
    top: 25%;
    bottom: 25%;
    z-index: 2;
    width: 3px;
    border-radius: ${token('radius.full')};
    background: ${token('color.accent.default')};
    transform: scaleY(0);
    transition:
      transform ${token('motion.duration.fast')} ${token('motion.easing.decelerate')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  :host([active]) .base::before {
    transform: scaleY(1);
  }

  :host([active]) .base:hover:not(:disabled)::before {
    background: ${token('color.accent.hover')};
  }

  :host([active]) .base:active:not(:disabled)::before {
    background: ${token('color.accent.active')};
  }

  .base:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: ${token('focus.ringOffset')};
  }

  .base:disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
  }

  .base:disabled::after {
    opacity: 0;
  }

  .label {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    text-align: start;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .prefix,
  .suffix {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .prefix:not(.has-content),
  .suffix:not(.has-content) {
    display: none;
  }
`;

export const navGroupStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .trigger {
    all: unset;
    position: relative;
    box-sizing: border-box;
    width: 100%;
    display: inline-flex;
    align-items: center;
    gap: ${token('spacing.sm')};
    min-height: ${token('control.height.md')};
    padding: 4px ${token('spacing.md')};
    border-radius: ${token('radius.md')};
    overflow: hidden;
    color: ${token('color.fg.secondary')};
    font-family: ${token('font.family.sans')};
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.medium')};
    cursor: pointer;
    user-select: none;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .trigger[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .trigger::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      120px circle at var(--_kx, 50%) var(--_ky, 50%),
      color-mix(in srgb, ${token('color.accent.default')} 14%, transparent),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .trigger[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  :host([variant='subtle']) .trigger {
    font-weight: ${token('font.weight.regular')};
  }

  .trigger:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .trigger:active:not(:disabled) {
    background: ${token('color.subtle.active')};
  }

  .trigger:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: ${token('focus.ringOffset')};
  }

  .trigger:disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
  }

  .trigger:disabled::after {
    opacity: 0;
  }

  .chevron {
    position: relative;
    z-index: 1;
    width: 14px;
    height: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: ${token('color.fg.tertiary')};
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.decelerate')};
  }

  :host([open]) .chevron {
    transform: rotate(90deg);
  }

  :host(:not([collapsible])) .chevron {
    display: none;
  }

  :host(:not([collapsible])) .trigger {
    cursor: default;
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${token('color.fg.tertiary')};
  }

  :host(:not([collapsible])) .trigger::after {
    display: none;
  }

  :host(:not([collapsible])) .trigger:hover,
  :host(:not([collapsible])) .trigger:active {
    background: transparent;
    color: ${token('color.fg.tertiary')};
  }

  .label {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    text-align: start;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .prefix,
  .suffix {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .prefix:not(.has-content),
  .suffix:not(.has-content) {
    display: none;
  }

  .panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows ${token('motion.duration.normal')}
      ${token('motion.easing.decelerate')};
  }

  :host([open]) .panel,
  :host(:not([collapsible])) .panel {
    grid-template-rows: 1fr;
  }

  .panel-inner {
    overflow: hidden;
  }

  .items {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 2px 0 4px var(--k-nav-group-indent, 14px);
  }

  ::slotted(k-nav-item) {
    display: flex;
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron,
    .panel {
      transition: none;
    }
  }
`;

export const navStyles = css`
  :host {
    display: block;
  }

  .base {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${token('spacing.xs')};
  }

  :host([orientation='vertical']) .base {
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
  }

  :host([orientation='vertical']) ::slotted(k-nav-item) {
    display: flex;
    width: 100%;
  }

  :host([acrylic]) .base {
    padding: ${token('spacing.xs')};
    border-radius: ${token('shape.radius.overlay')};
    border: 1px solid ${token('surface.acrylic.border')};
    background: color-mix(in srgb, ${token('surface.acrylic.tint')} 78%, transparent);
    backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    -webkit-backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([acrylic]) .base {
      background: ${token('surface.acrylic.fallback')};
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }
`;
