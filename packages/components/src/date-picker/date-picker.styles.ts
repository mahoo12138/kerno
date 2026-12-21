import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-date-picker>`:
 *
 * --k-date-picker-height
 * --k-date-picker-radius
 * --k-date-picker-bg
 * --k-date-picker-border-color
 * --k-date-picker-border-color-focus
 */
export const datePickerStyles = css`
  :host {
    --_height: ${token('control.height.md')};
    --_padding-x: ${token('control.paddingX.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: ${token('shape.radius.control')};
    --_border: var(--k-date-picker-border-color, ${token('color.stroke.control')});

    display: inline-flex;
    vertical-align: middle;
    min-width: 210px;
    font-family: ${token('font.family.sans')};
  }

  :host([mode='range']) {
    min-width: 260px;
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
    align-items: center;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    min-height: var(--k-date-picker-height, var(--_height));
    padding-inline: var(--_padding-x);
    border: 1px solid var(--_border);
    border-radius: var(--k-date-picker-radius, var(--_radius));
    background: var(--k-date-picker-bg, ${token('color.bg.layer')});
    color: ${token('color.fg.default')};
    font-family: ${token('font.family.sans')};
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
      --k-date-picker-border-color,
      color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
    );
  }

  :host([open]) .trigger,
  .trigger:focus-visible {
    --_border: var(--k-date-picker-border-color-focus, ${token('color.accent.default')});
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
    box-shadow: none;
    --_border: ${token('color.stroke.default')};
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
    font-family: ${token('font.family.mono')};
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .display.placeholder {
    font-family: ${token('font.family.sans')};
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
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .clear-btn[hidden] {
    display: none;
  }

  .clear-btn:hover {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .cal-icon {
    display: inline-flex;
    width: 14px;
    height: 14px;
    color: ${token('color.fg.secondary')};
    transition: color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  :host([open]) .cal-icon {
    color: ${token('color.accent.text')};
  }

  .clear-btn svg,
  .cal-icon svg {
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
    z-index: ${token('zIndex.popover')};
    width: 286px;
    padding: 12px;
    border-radius: ${token('shape.radius.overlay')};
    border: 1px solid ${token('color.stroke.control')};
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.4')};
    font-family: ${token('font.family.sans')};
    user-select: none;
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
      border-color: ${token('color.stroke.control')};
    }
  }

  .cal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    margin-bottom: 10px;
  }

  .nav-btn,
  .view-btn {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 28px;
    border: 1px solid transparent;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    color: ${token('color.fg.default')};
    font-family: ${token('font.family.sans')};
    font-size: ${token('font.size.sm')};
    cursor: pointer;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .nav-btn {
    width: 28px;
    color: ${token('color.fg.secondary')};
  }

  .view-btn {
    flex: 1 1 auto;
    padding-inline: 8px;
    font-weight: ${token('font.weight.semibold')};
  }

  .nav-btn:hover,
  .view-btn:hover {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .nav-btn:active,
  .view-btn:active {
    background: ${token('color.subtle.active')};
  }

  .nav-btn:focus-visible,
  .view-btn:focus-visible,
  .cell:focus-visible,
  .footer-btn:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: 1px;
  }

  .nav-btn svg {
    width: 14px;
    height: 14px;
    display: block;
  }

  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
    margin-bottom: 4px;
  }

  .weekday {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    font-size: ${token('font.size.2xs')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.tertiary')};
    text-transform: uppercase;
  }

  .days-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
  }

  .period-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
  }

  .cell {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 34px;
    border: 1px solid transparent;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    font-size: ${token('font.size.xs')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.default')};
    cursor: pointer;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .period-grid .cell {
    height: 44px;
    font-size: ${token('font.size.sm')};
  }

  .cell[data-outside='true'] {
    color: ${token('color.fg.tertiary')};
  }

  .cell:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
  }

  .cell[data-today='true']:not([aria-selected='true']) {
    border-color: color-mix(in srgb, ${token('color.accent.default')} 65%, transparent);
    background: color-mix(in srgb, ${token('color.accent.default')} 8%, transparent);
    color: ${token('color.accent.text')};
    font-weight: ${token('font.weight.semibold')};
  }

  .cell[data-in-range='true'] {
    background: color-mix(in srgb, ${token('color.accent.default')} 14%, transparent);
    color: ${token('color.fg.default')};
  }

  .cell[aria-selected='true'] {
    background: ${token('color.accent.default')};
    color: ${token('color.accent.fg')};
    border-color: transparent;
    font-weight: ${token('font.weight.semibold')};
  }

  .cell[aria-selected='true']:hover:not(:disabled) {
    background: ${token('color.accent.hover')};
  }

  .cell[aria-selected='true']:active:not(:disabled) {
    background: ${token('color.accent.active')};
  }

  .cell:disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
    background: transparent;
    border-color: transparent;
    text-decoration: line-through;
  }

  .cal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid ${token('color.stroke.subtle')};
  }

  .footer-btn {
    all: unset;
    position: relative;
    box-sizing: border-box;
    padding: 4px 10px;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    font-size: ${token('font.size.xs')};
    font-weight: ${token('font.weight.medium')};
    color: ${token('color.accent.text')};
    cursor: pointer;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .footer-btn:hover {
    background: color-mix(in srgb, ${token('color.accent.default')} 14%, transparent);
  }

  .footer-btn.muted {
    color: ${token('color.fg.secondary')};
  }

  .footer-btn.muted:hover {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .footer-btn[hidden] {
    display: none;
  }

  .nav-btn[data-pressing]:not(:disabled),
  .view-btn[data-pressing]:not(:disabled),
  .cell[data-pressing]:not(:disabled),
  .footer-btn[data-pressing]:not(:disabled) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .nav-btn::after,
  .view-btn::after,
  .cell::after,
  .footer-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      56px circle at var(--_kx, 50%) var(--_ky, 50%),
      color-mix(in srgb, ${token('color.accent.default')} 16%, transparent),
      transparent 72%
    );
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .cell[aria-selected='true']::after {
    background: radial-gradient(
      56px circle at var(--_kx, 50%) var(--_ky, 50%),
      rgba(255, 255, 255, 0.22),
      transparent 72%
    );
  }

  .nav-btn[data-hovering]:not(:disabled)::after,
  .view-btn[data-hovering]:not(:disabled)::after,
  .cell[data-hovering]:not(:disabled)::after,
  .footer-btn[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }
`;
