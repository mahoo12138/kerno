import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-cascader>`:
 *
 * --k-cascader-height
 * --k-cascader-radius
 * --k-cascader-bg
 * --k-cascader-border-color
 * --k-cascader-border-color-focus
 */
export const cascaderStyles = css`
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
    background: color-mix(in srgb, ${token('color.bg.layer')} 92%, ${token('color.fg.default')} 3%);
  }

  :host([open]) .trigger,
  .trigger:focus-visible {
    --_border: var(--k-cascader-border-color-focus, ${token('color.accent.default')});
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
    outline: none;
  }

  :host([data-user-invalid]) .trigger {
    --_border: ${token('color.status.danger.solid')};
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
  }

  .trigger:disabled {
    cursor: default;
    background: ${token('color.control.disabled')};
    color: ${token('color.fg.disabled')};
    --_border: ${token('color.stroke.default')};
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
    stroke: var(--_border);
    stroke-width: 1.5px;
    transition: stroke ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  :host([shape='chamfer']) .trigger,
  :host([shape='scallop']) .trigger,
  :host([shape='notch']) .trigger {
    border-color: transparent;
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
    position: fixed;
    inset: auto;
    margin: 0;
    box-sizing: border-box;
    z-index: ${token('zIndex.dropdown')};
    border-radius: ${token('shape.radius.overlay')};
    border: 1px solid ${token('color.stroke.control')};
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.4')};
    font-family: ${token('font.family.sans')};
    user-select: none;
    max-width: calc(100vw - 24px);
    overflow-x: auto;
  }

  .panel.closing {
    pointer-events: none;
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
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    min-height: 32px;
    padding: 5px 10px 5px 14px;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    font-size: ${token('font.size.sm')};
    line-height: ${token('font.lineHeight.tight')};
    color: ${token('color.fg.default')};
    cursor: pointer;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .item[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .item::before {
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

  .item::after {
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

  .item[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  .item > span {
    position: relative;
    z-index: 1;
  }

  .item:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
  }

  .item[data-active='true'] {
    background: ${token('color.subtle.hover')};
  }

  .item[data-active='true']::before {
    transform: translateY(-50%) scaleY(0.75);
  }

  .item[aria-selected='true'] {
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    font-weight: ${token('font.weight.medium')};
  }

  .item[aria-selected='true']::before {
    transform: translateY(-50%) scaleY(1);
  }

  .item[aria-selected='true']:hover:not(:disabled) {
    background: color-mix(in srgb, ${token('color.accent.default')} 18%, transparent);
  }

  .item:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: -2px;
  }

  .item:disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
    background: transparent;
  }

  .item:disabled::before,
  .item:disabled::after {
    opacity: 0;
    transform: translateY(-50%) scaleY(0);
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

  .empty {
    padding: 14px 16px;
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
  }
`;
