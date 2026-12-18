import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-tags-input>`:
 *
 * --k-tags-input-radius
 * --k-tags-input-bg
 * --k-tags-input-border-color
 * --k-tags-input-border-color-focus
 */
export const tagsInputStyles = css`
  :host {
    --_min-height: ${token('control.height.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: var(--k-tags-input-radius, ${token('shape.radius.control')});
    --_border: var(--k-tags-input-border-color, ${token('color.stroke.control')});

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
    background: var(--k-tags-input-bg, ${token('color.bg.layer')});
    color: ${token('color.fg.default')};
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    cursor: text;
    transition:
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .control:hover:not(.disabled) {
    --_border: var(
      --k-tags-input-border-color,
      color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
    );
  }

  .control:focus-within:not(.disabled),
  :host([open]) .control:not(.disabled) {
    --_border: var(--k-tags-input-border-color-focus, ${token('color.accent.default')});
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

  .tag {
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

  .tag-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tag-remove {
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

  .tag-remove:hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .tag-remove svg {
    width: 10px;
    height: 10px;
  }

  .input {
    all: unset;
    flex: 1 1 80px;
    min-width: 60px;
    font-size: var(--_font-size);
    line-height: 1.4;
    color: inherit;
  }

  .input::placeholder {
    color: ${token('color.fg.tertiary')};
  }

  .clear-btn {
    all: unset;
    position: relative;
    z-index: 2;
    flex-shrink: 0;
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

  /* Top-Layer suggestions panel */
  .panel {
    position: fixed;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 5px;
    min-width: 200px;
    max-height: 220px;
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

  .suggestion {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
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

  .suggestion[data-pressing] {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .suggestion::before {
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

  .suggestion::after {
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

  .suggestion[data-hovering]::after {
    opacity: 1;
  }

  .suggestion:hover,
  .suggestion.active {
    background: ${token('color.subtle.hover')};
  }

  .suggestion:hover::before,
  .suggestion.active::before {
    transform: translateY(-50%) scaleY(0.75);
  }

  .match {
    background: color-mix(in srgb, ${token('color.accent.default')} 20%, transparent);
    color: ${token('color.accent.text')};
    border-radius: 2px;
    padding-inline: 1px;
    font-weight: ${token('font.weight.semibold')};
  }

  .source-slot {
    display: none;
  }
`;
