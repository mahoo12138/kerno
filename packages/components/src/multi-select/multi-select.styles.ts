import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-multi-select>`:
 *
 * --k-multi-select-radius
 * --k-multi-select-bg
 * --k-multi-select-border-color
 * --k-multi-select-border-color-focus
 */
export const multiSelectStyles = css`
  :host {
    --_min-height: ${token('control.height.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: var(--k-multi-select-radius, ${token('shape.radius.control')});
    --_border: var(--k-multi-select-border-color, ${token('color.stroke.control')});

    display: inline-flex;
    vertical-align: middle;
    min-width: min(240px, 100%);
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
    --_min-height: ${token('control.height.sm')};
    --_font-size: ${token('font.size.xs')};
  }

  :host([size='lg']) {
    --_min-height: ${token('control.height.lg')};
    --_font-size: ${token('font.size.md')};
  }

  .control {
    position: relative;
    box-sizing: border-box;
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
    min-height: var(--_min-height);
    padding: 4px 8px;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--k-multi-select-bg, ${token('color.bg.layer')});
    color: ${token('color.fg.default')};
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    cursor: pointer;
    transition:
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .control:hover:not(.disabled) {
    --_border: var(
      --k-multi-select-border-color,
      color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
    );
  }

  .control:focus-within:not(.disabled),
  :host([open]) .control:not(.disabled) {
    --_border: var(--k-multi-select-border-color-focus, ${token('color.accent.default')});
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
  }

  :host([data-user-invalid]) .control {
    --_border: ${token('color.status.danger.solid')};
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
  }

  .control.disabled {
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

  :host([shape='chamfer']) .control,
  :host([shape='scallop']) .control,
  :host([shape='notch']) .control {
    border-color: transparent;
    box-shadow: none;
  }

  .pills {
    position: relative;
    z-index: 2;
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 100%;
    padding: 1px 4px 1px 7px;
    border-radius: ${token('shape.radius.control')};
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    border: 1px solid color-mix(in srgb, ${token('color.accent.default')} 26%, transparent);
    color: ${token('color.fg.default')};
    font-size: ${token('font.size.xs')};
    line-height: 1.45;
  }

  .pill-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .pill-remove {
    all: unset;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    border-radius: ${token('shape.radius.control')};
    color: ${token('color.fg.secondary')};
    cursor: pointer;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .pill-remove:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .pill-remove svg {
    width: 10px;
    height: 10px;
  }

  .search {
    all: unset;
    flex: 1 1 70px;
    min-width: 48px;
    font-size: var(--_font-size);
    line-height: 1.4;
    color: inherit;
    cursor: text;
  }

  .search[readonly] {
    cursor: pointer;
  }

  .search::placeholder {
    color: ${token('color.fg.tertiary')};
  }

  .trailing {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
  }

  .clear-btn {
    all: unset;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: ${token('shape.radius.control')};
    color: ${token('color.fg.tertiary')};
    cursor: pointer;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .clear-btn:hover {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .clear-btn[hidden] {
    display: none;
  }

  .clear-btn svg {
    width: 12px;
    height: 12px;
  }

  .arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    color: ${token('color.fg.secondary')};
    transition:
      transform ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  :host([open]) .arrow {
    transform: rotate(180deg);
    color: ${token('color.accent.text')};
  }

  .arrow svg {
    width: 13px;
    height: 13px;
  }

  /* Top-Layer listbox panel */
  .panel {
    position: fixed;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 5px;
    min-width: 220px;
    max-height: 260px;
    overflow: auto;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.overlay')};
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.4')};
    z-index: ${token('zIndex.dropdown')};
    box-sizing: border-box;
  }

  .panel:not(:popover-open) {
    display: none;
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

  .option {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 32px;
    padding: 5px 10px 5px 14px;
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    font-size: ${token('font.size.sm')};
    color: ${token('color.fg.default')};
    cursor: pointer;
    will-change: transform;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .option[data-pressing]:not(:disabled) {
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
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.standard')};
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

  .option[data-hovering]:not(:disabled)::after {
    opacity: 1;
  }

  .option > span {
    position: relative;
    z-index: 1;
  }

  .option:hover:not(:disabled),
  .option.active:not(:disabled) {
    background: ${token('color.subtle.hover')};
  }

  .option:hover:not(:disabled)::before,
  .option.active:not(:disabled)::before {
    transform: translateY(-50%) scaleY(0.75);
  }

  .option[aria-selected='true'] {
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    font-weight: ${token('font.weight.medium')};
  }

  .option[aria-selected='true']::before {
    transform: translateY(-50%) scaleY(1);
  }

  .option[aria-selected='true']:hover:not(:disabled),
  .option[aria-selected='true'].active:not(:disabled) {
    background: color-mix(in srgb, ${token('color.accent.default')} 18%, transparent);
  }

  .option:disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
  }

  .option:disabled::before,
  .option:disabled::after {
    display: none;
  }

  .box {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    border: 1.5px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.control')};
    background: transparent;
    color: ${token('color.accent.fg')};
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .option:hover:not(:disabled) .box {
    border-color: color-mix(in srgb, ${token('color.fg.default')} 50%, transparent);
  }

  .option[aria-selected='true'] .box {
    background: ${token('color.accent.default')};
    border-color: ${token('color.accent.default')};
  }

  .option[aria-selected='true']:hover:not(:disabled) .box {
    background: ${token('color.accent.hover')};
    border-color: ${token('color.accent.hover')};
  }

  .box svg {
    width: 10px;
    height: 10px;
    opacity: 0;
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .option[aria-selected='true'] .box svg {
    opacity: 1;
  }

  .option-label {
    flex: 1 1 auto;
    min-width: 0;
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

  .empty {
    padding: 12px 10px;
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
    text-align: center;
  }

  .source-slot {
    display: none;
  }
`;
