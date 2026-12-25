import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Shared Top-Layer floating surface rules (`.panel`, `.listbox`, `.card`),
 * `.closing` pointer lock, Acrylic material blur, and reduced-transparency fallback.
 * Parsed once into a single shared `CSSStyleSheet` across all overlay components.
 */
export const floatingPanelStyles = css`
  :is(.panel, .listbox, .card) {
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
  }

  :is(.panel, .listbox, .card).closing {
    pointer-events: none;
  }

  :host([acrylic]) :is(.panel, .listbox, .card) {
    background: color-mix(in srgb, ${token('surface.acrylic.tint')} 78%, transparent);
    backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    -webkit-backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    border-color: ${token('surface.acrylic.border')};
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([acrylic]) :is(.panel, .listbox, .card) {
      background: ${token('color.bg.layer')};
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border-color: ${token('color.stroke.control')};
    }
  }
`;

/**
 * Shared tactile option / menu row rules featuring Kerno's 3px vertical accent
 * indicator pill, pointer-tracked `120px` Reveal spotlight, physical spring
 * rebound, `<mark class="match">` highlight, and `.empty` state.
 */
export const tactileOptionStyles = css`
  :is(.option, .item, .suggestion) {
    all: unset;
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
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

  :is(.option, .item, .suggestion)[data-pressing]:not(:disabled):not([aria-disabled='true']) {
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  :is(.option, .item, .suggestion)::before {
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

  :is(.option, .item, .suggestion)::after {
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

  :is(.option, .item, .suggestion)[data-hovering]:not(:disabled):not(
      [aria-disabled='true']
    )::after {
    opacity: 1;
  }

  button:is(.option, .item, .suggestion):hover:not(:disabled),
  :is(.option, .item, .suggestion):is(.active, [data-active='true']):not(:disabled):not(
      [aria-disabled='true']
    ) {
    background: ${token('color.subtle.hover')};
  }

  button:is(.option, .suggestion):hover:not(:disabled)::before,
  :is(.option, .item, .suggestion):is(.active, [data-active='true']):not(:disabled):not(
      [aria-disabled='true']
    )::before {
    transform: translateY(-50%) scaleY(0.75);
  }

  :is(.option, .item)[aria-selected='true'] {
    background: color-mix(in srgb, ${token('color.accent.default')} 12%, transparent);
    font-weight: ${token('font.weight.medium')};
  }

  :is(.option, .item)[aria-selected='true']::before {
    transform: translateY(-50%) scaleY(1);
  }

  button:is(.option, .item)[aria-selected='true']:hover:not(:disabled),
  :is(.option, .item)[aria-selected='true']:is(.active, [data-active='true']):not(:disabled):not(
      [aria-disabled='true']
    ) {
    background: color-mix(in srgb, ${token('color.accent.default')} 18%, transparent);
  }

  :is(.option, .item):is(:disabled, [aria-disabled='true']) {
    cursor: default;
    color: ${token('color.fg.disabled')};
    background: transparent;
  }

  :is(.option, .item):is(:disabled, [aria-disabled='true'])::before,
  :is(.option, .item):is(:disabled, [aria-disabled='true'])::after {
    opacity: 0;
    transform: translateY(-50%) scaleY(0);
  }

  .match {
    background: color-mix(in srgb, ${token('color.accent.default')} 20%, transparent);
    color: ${token('color.accent.text')};
    border-radius: 2px;
    padding-inline: 1px;
    font-weight: ${token('font.weight.semibold')};
  }

  .empty {
    padding: 12px ${token('control.paddingX.md')};
    text-align: center;
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
  }
`;

/**
 * Shared removable pill/tag token list rules used by `<k-multi-select>` and `<k-tags-input>`.
 */
export const pillListStyles = css`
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

  :is(.pill, .tag) {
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

  :is(.pill-label, .tag-label) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :is(.pill-remove, .tag-remove) {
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

  :is(.pill-remove, .tag-remove):hover:not(:disabled) {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  :is(.pill-remove, .tag-remove) svg {
    width: 10px;
    height: 10px;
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

  .source-slot {
    display: none;
  }
`;

/**
 * Shared parametric shape SVG outline rules (`.shape-stroke`).
 * Place after component control styles so parametric border suppression wins on focus.
 */
export const shapeStrokeStyles = css`
  :host([hidden]) {
    display: none;
  }

  :host([shape='chamfer']),
  :host([shape='scallop']),
  :host([shape='notch']) {
    --_radius: ${token('shape.radius.parametric')};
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

  :host([shape='chamfer']) :is(.base, .control, .trigger),
  :host([shape='scallop']) :is(.base, .control, .trigger),
  :host([shape='notch']) :is(.base, .control, .trigger) {
    border-color: transparent;
    box-shadow: none;
  }
`;
