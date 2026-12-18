import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Kerno structural option row inside `<k-select>`:
 * - Inset geometry with floating 3px left accent pill indicator
 * - Pointer-tracked Reveal hover spotlight (`::after`)
 * - Pointer-originated luminous ripple diffusion (`.k-ripple`)
 * - 3D physical pressure tilt with elastic spring rebound
 */
export const optionStyles = css`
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
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    min-height: 32px;
    padding: 5px 10px 5px 14px;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    color: ${token('color.fg.default')};
    font-family: ${token('font.family.sans')};
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.regular')};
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
      color-mix(in srgb, ${token('color.accent.default')} 14%, transparent),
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

  .base:focus-visible:not(:disabled)::before {
    transform: translateY(-50%) scaleY(0.65);
  }

  .base:active:not(:disabled) {
    background: ${token('color.subtle.active')};
  }

  :host([selected]) .base {
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    color: ${token('color.fg.default')};
    font-weight: ${token('font.weight.medium')};
  }

  :host([selected]) .base::before {
    transform: translateY(-50%) scaleY(1);
  }

  :host([selected]) .base:hover:not(:disabled),
  :host([selected]) .base:focus-visible:not(:disabled) {
    background: color-mix(in srgb, ${token('color.accent.default')} 18%, transparent);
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
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .check {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    color: ${token('color.accent.text')};
    opacity: 0;
    transform: scale(0.75);
    transition:
      opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  :host([selected]) .check {
    opacity: 1;
    transform: scale(1);
  }

  .check svg {
    width: 100%;
    height: 100%;
    display: block;
  }
`;

/**
 * Kerno structural Select control:
 * - Crisp 1px architectural border with luminous focus/open aura
 * - Subtle 3D pressure tilt + spring rebound on trigger press
 * - Smooth rotating chevron indicator
 * - Anchored Top-Layer floating listbox with inset option rows & optional Acrylic glass
 */
export const selectStyles = css`
  :host {
    --_height: ${token('control.height.md')};
    --_padding-x: ${token('control.paddingX.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: ${token('shape.radius.control')};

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

  .combobox {
    all: unset;
    --_border: ${token('color.stroke.control')};
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    min-height: var(--k-select-height, var(--_height));
    padding-inline: var(--_padding-x);
    border-radius: var(--k-select-radius, var(--_radius));
    border: 1px solid var(--_border);
    background: var(--k-select-bg, ${token('color.bg.layer')});
    color: ${token('color.fg.default')};
    font-family: ${token('font.family.sans')};
    font-size: var(--_font-size);
    line-height: ${token('font.lineHeight.tight')};
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    cursor: pointer;
    user-select: none;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .combobox[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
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

  .combobox:hover:not(:disabled) {
    --_border: color-mix(in srgb, ${token('color.fg.default')} 42%, transparent);
    background: color-mix(in srgb, ${token('color.bg.layer')} 92%, ${token('color.fg.default')} 3%);
  }

  .combobox:active:not(:disabled) {
    background: ${token('color.subtle.hover')};
  }

  :host([open]) .combobox,
  .combobox:focus-visible {
    --_border: ${token('color.accent.default')};
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
    outline: none;
  }

  :host([data-user-invalid]) .combobox {
    --_border: ${token('color.status.danger.solid')};
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
  }

  .combobox:disabled {
    cursor: default;
    background: ${token('color.control.disabled')};
    color: ${token('color.fg.disabled')};
    --_border: ${token('color.stroke.default')};
    box-shadow: none;
  }

  :host([shape='chamfer']) .combobox,
  :host([shape='scallop']) .combobox,
  :host([shape='notch']) .combobox {
    border-color: transparent;
    box-shadow: none;
  }

  .display {
    position: relative;
    z-index: 2;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .display.placeholder {
    color: ${token('color.fg.tertiary')};
  }

  .arrow {
    position: relative;
    z-index: 2;
    display: inline-flex;
    flex-shrink: 0;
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

  .combobox:hover:not(:disabled) .arrow {
    color: ${token('color.fg.default')};
  }

  .arrow svg {
    width: 100%;
    height: 100%;
  }

  :host(:not([open])) .listbox:not(.closing) {
    display: none;
  }

  .listbox {
    position: fixed;
    inset: auto;
    margin: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 2px;
    z-index: ${token('zIndex.dropdown')};
    min-width: 180px;
    max-height: 268px;
    overflow: auto;
    padding: 5px;
    border-radius: ${token('shape.radius.overlay')};
    border: 1px solid ${token('color.stroke.control')};
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.4')};
  }

  .listbox.closing {
    pointer-events: none;
  }

  :host([acrylic]) .listbox {
    background: color-mix(in srgb, ${token('surface.acrylic.tint')} 78%, transparent);
    backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    -webkit-backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    border-color: ${token('surface.acrylic.border')};
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([acrylic]) .listbox {
      background: ${token('color.bg.layer')};
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }
`;
