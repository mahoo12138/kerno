import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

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
export const autocompleteStyles = css`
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
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
  }

  .base.disabled {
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

  :host([shape='chamfer']) .base,
  :host([shape='scallop']) .base,
  :host([shape='notch']) .base {
    border-color: transparent;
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
    font-family: ${token('font.family.sans')};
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

  .option {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    width: 100%;
    min-height: 32px;
    padding: 5px 10px 5px 14px;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    font-size: ${token('font.size.sm')};
    line-height: ${token('font.lineHeight.tight')};
    color: ${token('color.fg.default')};
    cursor: pointer;
    user-select: none;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .option[data-pressing]:not([aria-disabled='true']) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .option::before {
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

  .option::after {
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

  .option[data-hovering]:not([aria-disabled='true'])::after {
    opacity: 1;
  }

  .option[data-active='true'] {
    background: ${token('color.subtle.hover')};
  }

  .option[data-active='true']::before {
    transform: translateY(-50%) scaleY(0.75);
  }

  .option[aria-selected='true'] {
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    font-weight: ${token('font.weight.medium')};
  }

  .option[aria-selected='true']::before {
    transform: translateY(-50%) scaleY(1);
  }

  .option[aria-selected='true'][data-active='true'] {
    background: color-mix(in srgb, ${token('color.accent.default')} 18%, transparent);
  }

  .option[aria-disabled='true'] {
    cursor: default;
    color: ${token('color.fg.disabled')};
    background: transparent;
  }

  .option[aria-disabled='true']::before,
  .option[aria-disabled='true']::after {
    opacity: 0;
    transform: translateY(-50%) scaleY(0);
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

  .match {
    background: color-mix(in srgb, ${token('color.accent.default')} 20%, transparent);
    color: ${token('color.accent.text')};
    border-radius: 2px;
    padding-inline: 1px;
    font-weight: ${token('font.weight.semibold')};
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

  .empty {
    padding: 12px ${token('control.paddingX.md')};
    text-align: center;
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
  }
`;
