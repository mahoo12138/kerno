import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Kerno structural menu item inside `<k-menu>` / `<k-dropdown>`:
 * - Inset control row with floating 3px left accent pill on hover/focus
 * - Supports `variant="danger"` for destructive actions
 */
export const menuItemStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .base {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: flex;
    width: 100%;
    align-items: center;
    gap: ${token('spacing.sm')};
    min-height: 32px;
    padding: 5px 10px 5px 14px;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    color: ${token('color.fg.default')};
    font-family: ${token('font.family.sans')};
    font-size: ${token('font.size.sm')};
    line-height: ${token('font.lineHeight.tight')};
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

  .base::before {
    content: '';
    position: absolute;
    left: 4px;
    top: 50%;
    z-index: 2;
    width: 3px;
    height: 14px;
    border-radius: ${token('radius.full')};
    background: ${token('color.accent.default')};
    transform: translateY(-50%) scaleY(0);
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.decelerate')};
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
      color-mix(in srgb, var(--_ripple, ${token('color.accent.default')}) 14%, transparent),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  .base:hover:not(:disabled),
  .base:focus-visible:not(:disabled) {
    background: ${token('color.subtle.hover')};
    outline: none;
  }

  .base:hover:not(:disabled)::before,
  .base:focus-visible:not(:disabled)::before {
    transform: translateY(-50%) scaleY(0.85);
  }

  .base:active:not(:disabled) {
    background: ${token('color.subtle.active')};
  }

  :host([variant='danger']) .base {
    --_ripple: ${token('color.status.danger.solid')};
    color: ${token('color.status.danger.fg')};
  }

  :host([variant='danger']) .base::before {
    background: ${token('color.status.danger.solid')};
  }

  :host([variant='danger']) .base:hover:not(:disabled),
  :host([variant='danger']) .base:focus-visible:not(:disabled) {
    background: ${token('color.status.danger.bg')};
  }

  .base:disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
  }

  .base:disabled::before,
  .base:disabled::after {
    opacity: 0;
    transform: translateY(-50%) scaleY(0);
  }

  .label {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    text-align: start;
  }

  .prefix,
  .suffix {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    color: ${token('color.fg.secondary')};
    flex-shrink: 0;
  }

  .suffix {
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.2xs')};
    color: ${token('color.fg.tertiary')};
  }

  .prefix:not(.has-content),
  .suffix:not(.has-content) {
    display: none;
  }
`;

export const menuStyles = css`
  :host {
    display: block;
    min-width: 172px;
  }

  .base {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: var(--_menu-padding, 5px);
    border-radius: var(--_menu-radius, ${token('shape.radius.overlay')});
    border: var(--_menu-border, 1px solid ${token('color.stroke.control')});
    background: var(--_menu-bg, ${token('color.bg.layer')});
    box-shadow: var(
      --_menu-shadow,
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.3')}
    );
  }
`;

export const dropdownStyles = css`
  :host {
    --_radius: ${token('shape.radius.overlay')};
    --_border: ${token('color.stroke.control')};
    display: inline-block;
  }

  :host([shape='chamfer']),
  :host([shape='scallop']),
  :host([shape='notch']) {
    --_radius: ${token('shape.radius.parametric')};
  }

  .trigger {
    display: inline-flex;
  }

  :host(:not([open])) .panel:not(.closing) {
    display: none;
  }

  .panel {
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: ${token('zIndex.dropdown')};
    min-width: 172px;
    border-radius: var(--_radius);
    border: 1px solid var(--_border);
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.4')};
    padding: 5px;
    box-sizing: border-box;
  }

  .panel.closing {
    pointer-events: none;
  }

  .shape-stroke {
    position: absolute;
    inset: -1px;
    width: calc(100% + 2px);
    height: calc(100% + 2px);
    pointer-events: none;
    overflow: visible;
    fill: none;
    stroke: var(--_border);
    stroke-width: 1.5px;
  }

  :host([shape='chamfer']) .panel,
  :host([shape='scallop']) .panel,
  :host([shape='notch']) .panel {
    border-color: transparent;
  }

  :host([acrylic]) .panel {
    background: color-mix(in srgb, ${token('surface.acrylic.tint')} 78%, transparent);
    backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    -webkit-backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    border-color: ${token('surface.acrylic.border')};
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([acrylic]) .panel {
      background: ${token('color.bg.layer')};
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  ::slotted(k-menu) {
    --_menu-padding: 0;
    --_menu-border: none;
    --_menu-bg: transparent;
    --_menu-shadow: none;
    --_menu-radius: 0;
  }
`;
