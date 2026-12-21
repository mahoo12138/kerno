import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

const CHECKERBOARD = `conic-gradient(
  rgba(128, 128, 128, 0.24) 90deg,
  transparent 90deg 180deg,
  rgba(128, 128, 128, 0.24) 180deg 270deg,
  transparent 270deg
)`;

export const colorPickerStyles = css`
  :host {
    --_radius: var(--k-color-picker-radius, ${token('shape.radius.overlay')});
    --_border: var(--k-color-picker-border-color, ${token('color.stroke.control')});
    --_glow: rgba(13, 148, 136, 0.14);

    display: inline-flex;
    width: var(--k-color-picker-width, 304px);
    max-width: 100%;
    font-family: ${token('font.family.sans')};
    color: ${token('color.fg.default')};
    user-select: none;
    box-sizing: border-box;
  }

  :host([full-width]) {
    display: flex;
    width: 100%;
  }

  :host([hidden]),
  [hidden] {
    display: none !important;
  }

  :host([disabled]) {
    opacity: 0.5;
    pointer-events: none;
  }

  :host([shape='chamfer']),
  :host([shape='scallop']),
  :host([shape='notch']) {
    --_radius: ${token('shape.radius.parametric')};
  }

  .shell {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    padding: var(--k-color-picker-padding, 14px);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background:
      radial-gradient(120% 72% at 50% 0%, var(--_glow), transparent 68%),
      var(--k-color-picker-bg, ${token('color.bg.layer')});
    box-shadow: ${token('elevation.2')};
    box-sizing: border-box;
    overflow: hidden;
  }

  :host([bare]) .shell {
    padding: 0;
    border: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    overflow: visible;
  }

  :host([acrylic]:not([bare])) .shell {
    background:
      radial-gradient(120% 72% at 50% 0%, var(--_glow), transparent 68%),
      color-mix(in srgb, ${token('surface.acrylic.tint')} 78%, transparent);
    backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    -webkit-backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    border-color: ${token('surface.acrylic.border')};
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([acrylic]:not([bare])) .shell {
      background:
        radial-gradient(120% 72% at 50% 0%, var(--_glow), transparent 68%),
        var(--k-color-picker-bg, ${token('surface.acrylic.fallback')});
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border-color: var(--_border);
    }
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
    z-index: 3;
  }

  :host([shape='chamfer']) .shell,
  :host([shape='scallop']) .shell,
  :host([shape='notch']) .shell {
    border-color: transparent;
  }

  /* Header & live coordinate telemetry */
  .header-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }

  .header {
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.semibold')};
    line-height: ${token('font.lineHeight.tight')};
    letter-spacing: -0.01em;
  }

  .coord-tag {
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.3xs')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.tertiary')};
    letter-spacing: 0.02em;
    flex-shrink: 0;
  }

  /* 2D Chromatic Stage + 5-Step Interactive Tonal Scale Rail */
  .spectrum-row {
    display: flex;
    align-items: stretch;
    gap: 8px;
    height: var(--k-color-picker-spectrum-height, var(--k-color-picker-saturation-height, 196px));
  }

  .spectrum {
    position: relative;
    flex: 1 1 auto;
    min-width: 0;
    height: 100%;
    cursor: crosshair;
    touch-action: none;
    overflow: hidden;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.control')};
    box-sizing: border-box;
    outline: none;
    background: linear-gradient(
      to right,
      #ff0000 0%,
      #ffff00 17%,
      #00ff00 33%,
      #00ffff 50%,
      #0000ff 67%,
      #ff00ff 83%,
      #ff0000 100%
    );
  }

  .spectrum:focus-visible,
  .tonal-step:focus-visible,
  .specimen-orig:focus-visible,
  .readout-btn:focus-visible,
  .eye-btn:focus-visible,
  .more-btn:focus-visible,
  .seg-btn:focus-visible,
  .harmony-chip:focus-visible,
  .swatch:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: 2px;
  }

  .spectrum-sat,
  .alpha-gradient,
  .swatch-fill {
    position: absolute;
    inset: 0;
  }

  .spectrum-sat,
  .alpha-gradient {
    pointer-events: none;
  }

  .spectrum-sat {
    background: linear-gradient(to top, #ffffff, transparent);
  }

  /* Architectural precision crosshairs */
  .crosshair-x,
  .crosshair-y {
    position: absolute;
    pointer-events: none;
    opacity: 0;
    transition: opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .crosshair-x {
    top: 0;
    bottom: 0;
    width: 1px;
    background: rgba(255, 255, 255, 0.55);
    box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.25);
  }

  .crosshair-y {
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(255, 255, 255, 0.55);
    box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.25);
  }

  .spectrum:hover .crosshair-x,
  .spectrum:hover .crosshair-y,
  .spectrum:focus-visible .crosshair-x,
  .spectrum:focus-visible .crosshair-y,
  .spectrum.dragging .crosshair-x,
  .spectrum.dragging .crosshair-y {
    opacity: 0.72;
  }

  .spectrum-thumb {
    position: absolute;
    width: 16px;
    height: 16px;
    border-radius: ${token('radius.full')};
    border: 2px solid #000000;
    box-shadow:
      0 0 0 1.5px rgba(255, 255, 255, 0.88),
      0 2px 6px rgba(0, 0, 0, 0.35);
    transform: translate(-50%, -50%);
    pointer-events: none;
    box-sizing: border-box;
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .spectrum.dragging .spectrum-thumb {
    transform: translate(-50%, -50%) scale(1.16);
  }

  .spectrum-thumb.light {
    border-color: #ffffff;
    box-shadow:
      0 0 0 1.5px rgba(0, 0, 0, 0.65),
      0 2px 6px rgba(0, 0, 0, 0.38);
  }

  /* 5-Step Interactive Tonal Scale Rail */
  .tonal-rail {
    display: grid;
    grid-template-rows: 1fr 1fr 1.85fr 1fr 1fr;
    gap: 2px;
    width: var(--k-color-picker-preview-width, 40px);
    flex-shrink: 0;
    padding: 2px;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.control')};
    background: ${token('color.bg.layerAlt')};
    box-sizing: border-box;
  }

  .tonal-step {
    all: unset;
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    cursor: pointer;
    box-sizing: border-box;
    overflow: hidden;
    background-image: ${CHECKERBOARD};
    background-size: 6px 6px;
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .tonal-step-fill {
    position: absolute;
    inset: 0;
  }

  .tonal-step:hover {
    transform: scaleX(1.06);
    z-index: 2;
  }

  .tonal-step[data-current] {
    cursor: default;
    box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.85);
  }

  .tonal-step[data-current]::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 4px;
    height: 4px;
    border-radius: ${token('radius.full')};
    background: var(--_center-ink, #ffffff);
    transform: translate(-50%, -50%);
    opacity: 0.85;
  }

  /* Identity & WCAG Telemetry Strip */
  .telemetry {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .specimen {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 34px;
    height: 26px;
    flex-shrink: 0;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.control')};
    overflow: hidden;
    background-image: ${CHECKERBOARD};
    background-size: 6px 6px;
    box-sizing: border-box;
  }

  .specimen-orig {
    all: unset;
    display: block;
    width: 100%;
    height: 100%;
    cursor: pointer;
    position: relative;
  }

  .specimen-orig:hover::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.8);
  }

  .specimen-live {
    width: 100%;
    height: 100%;
  }

  .readout-btn {
    all: unset;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: 1 1 auto;
    min-width: 0;
    height: 26px;
    padding-inline: 8px;
    border: 1px solid ${token('color.stroke.subtle')};
    border-radius: ${token('shape.radius.control')};
    background: ${token('color.bg.layerAlt')};
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.xs')};
    font-weight: ${token('font.weight.medium')};
    color: ${token('color.fg.default')};
    cursor: pointer;
    box-sizing: border-box;
    transition:
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .readout-btn:hover {
    border-color: ${token('color.stroke.control')};
    background: ${token('color.subtle.hover')};
  }

  .readout-btn:active {
    transform: scale(0.97);
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .readout-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .readout-icon {
    display: inline-flex;
    margin-left: auto;
    color: ${token('color.fg.tertiary')};
    flex-shrink: 0;
  }

  .readout-icon svg,
  .eye-btn svg {
    width: 13px;
    height: 13px;
  }

  .readout-btn[data-copied] .readout-icon {
    color: ${token('color.status.success.fg')};
  }

  .contrast-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 7px 0 4px;
    flex-shrink: 0;
    border: 1px solid ${token('color.stroke.subtle')};
    border-radius: ${token('shape.radius.control')};
    background: ${token('color.bg.layerAlt')};
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.3xs')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.secondary')};
    box-sizing: border-box;
  }

  .contrast-sample {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 2px;
    font-family: ${token('font.family.sans')};
    font-size: 9px;
    font-weight: ${token('font.weight.bold')};
    line-height: 1;
    border: 1px solid rgba(128, 128, 128, 0.22);
    box-sizing: border-box;
  }

  .contrast-grade {
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.status.success.fg')};
  }

  .contrast-pill[data-grade='AA+'] .contrast-grade {
    color: ${token('color.status.warning.fg')};
  }

  .eye-btn {
    all: unset;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    flex-shrink: 0;
    border: 1px solid ${token('color.stroke.subtle')};
    border-radius: ${token('shape.radius.control')};
    background: ${token('color.bg.layerAlt')};
    color: ${token('color.fg.secondary')};
    cursor: pointer;
    box-sizing: border-box;
    transition:
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .eye-btn:hover {
    color: ${token('color.fg.default')};
    border-color: ${token('color.stroke.control')};
    background: ${token('color.subtle.hover')};
  }

  .eye-btn:active {
    transform: scale(0.95);
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  /* Precision Sliders */
  .sliders {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .slider-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .slider-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: ${token('font.size.2xs')};
    line-height: 1;
    color: ${token('color.fg.secondary')};
  }

  .slider-val {
    font-family: ${token('font.family.mono')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.tertiary')};
  }

  .alpha-bar,
  .swatch {
    background-image: ${CHECKERBOARD};
    background-size: 8px 8px;
  }

  .bar {
    position: relative;
    height: 10px;
    cursor: pointer;
    touch-action: none;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.control')};
    box-sizing: border-box;
    outline: none;
  }

  .bar:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: 4px;
  }

  .bar-thumb {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 18px;
    border-radius: ${token('radius.full')};
    background: var(--k-color-picker-thumb-bg, ${token('color.fg.default')});
    box-shadow:
      0 0 0 1.5px ${token('color.bg.layer')},
      0 1px 4px rgba(0, 0, 0, 0.36);
    transform: translate(-50%, -50%);
    pointer-events: none;
    box-sizing: border-box;
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .bar:hover .bar-thumb {
    transform: translate(-50%, -50%) scaleY(1.08);
  }

  /* Inspector Toggle Row */
  .more-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-top: 2px;
  }

  .more-rule {
    flex: 1 1 auto;
    height: 1px;
    background: ${token('color.stroke.subtle')};
  }

  .more-btn {
    all: unset;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 6px;
    font-size: ${token('font.size.xs')};
    font-weight: ${token('font.weight.medium')};
    color: ${token('color.fg.secondary')};
    cursor: pointer;
    border-radius: ${token('shape.radius.control')};
    transition:
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .more-btn:hover {
    color: ${token('color.fg.default')};
    background: ${token('color.subtle.hover')};
  }

  .more-btn:active {
    background: ${token('color.subtle.active')};
    transform: scale(0.97);
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .more-chevron {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 13px;
    transition: transform ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .more-chevron svg {
    width: 13px;
    height: 13px;
  }

  .more-btn[aria-expanded='true'] .more-chevron {
    transform: rotate(180deg);
  }

  /* Collapsible Color-Space Inspector */
  .details {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .details-top {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px;
    align-items: center;
  }

  .model-seg {
    display: inline-grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 2px;
    border: 1px solid ${token('color.stroke.subtle')};
    border-radius: ${token('shape.radius.control')};
    background: ${token('color.bg.layerAlt')};
    box-sizing: border-box;
  }

  .seg-btn {
    all: unset;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 20px;
    padding-inline: 7px;
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.3xs')};
    font-weight: ${token('font.weight.semibold')};
    letter-spacing: 0.04em;
    color: ${token('color.fg.secondary')};
    border-radius: ${token('shape.radius.control')};
    cursor: pointer;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .seg-btn:hover:not([aria-checked='true']) {
    color: ${token('color.fg.default')};
  }

  .seg-btn:active {
    transform: scale(0.96);
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .seg-btn[aria-checked='true'] {
    background: ${token('color.accent.default')};
    color: ${token('color.accent.fg')};
  }

  .channels {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }

  .channels.has-alpha {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .channel-cell {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .channel-label {
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.3xs')};
    font-weight: ${token('font.weight.semibold')};
    letter-spacing: 0.04em;
    color: ${token('color.fg.tertiary')};
    text-transform: uppercase;
  }

  .hex-input,
  .channel-input,
  .action-btn {
    min-width: 0;
    width: 100%;
  }

  .hex-prefix {
    color: ${token('color.fg.tertiary')};
    font-family: ${token('font.family.mono')};
  }

  .hex-input::part(input) {
    font-family: ${token('font.family.mono')};
    text-transform: uppercase;
  }

  .channel-input::part(input) {
    font-family: ${token('font.family.mono')};
    font-variant-numeric: tabular-nums;
    text-align: center;
  }

  /* Live Color Harmonies Row */
  .harmonies-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-top: 2px;
  }

  .harmonies-label {
    font-size: ${token('font.size.2xs')};
    color: ${token('color.fg.tertiary')};
    flex-shrink: 0;
  }

  .harmonies {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 5px;
    flex: 1 1 auto;
    max-width: 184px;
  }

  .harmony-chip {
    all: unset;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 20px;
    border: 1px solid rgba(128, 128, 128, 0.28);
    border-radius: ${token('shape.radius.control')};
    cursor: pointer;
    font-family: ${token('font.family.mono')};
    font-size: 9px;
    font-weight: ${token('font.weight.semibold')};
    box-sizing: border-box;
    transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .harmony-chip:hover {
    transform: translateY(-1px);
    z-index: 2;
  }

  .harmony-chip:active {
    transform: scale(0.96);
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  /* Swatches & Action Bar */
  .swatches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(22px, 1fr));
    gap: 6px;
  }

  .swatches:empty {
    display: none;
  }

  .swatch {
    all: unset;
    position: relative;
    box-sizing: border-box;
    height: 22px;
    border: 1px solid rgba(128, 128, 128, 0.26);
    border-radius: ${token('shape.radius.control')};
    cursor: pointer;
    overflow: hidden;
    transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .swatch:hover {
    transform: scale(1.1);
    z-index: 2;
  }

  .swatch:active {
    transform: scale(0.92);
    transition-duration: 70ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }

  .swatch[aria-pressed='true'] {
    box-shadow:
      0 0 0 1px ${token('color.bg.layer')},
      0 0 0 3px ${token('color.accent.default')};
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding-top: 2px;
  }
`;

export const colorInputStyles = css`
  :host {
    --_height: ${token('control.height.md')};
    --_padding-x: ${token('control.paddingX.md')};
    --_font-size: ${token('font.size.sm')};
    --_radius: var(--k-color-input-radius, ${token('shape.radius.control')});
    --_border: var(--k-color-input-border-color, ${token('color.stroke.control')});

    display: inline-flex;
    vertical-align: middle;
    min-width: min(210px, 100%);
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

  .control {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 auto;
    min-width: 0;
    max-width: 100%;
    align-items: center;
    gap: 8px;
    min-height: var(--_height);
    padding-inline: 8px;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--k-color-input-bg, ${token('color.bg.layer')});
    color: ${token('color.fg.default')};
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    transition:
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .control:hover:not(.disabled) {
    --_border: var(
      --k-color-input-border-color,
      color-mix(in srgb, ${token('color.fg.default')} 42%, transparent)
    );
  }

  .control:focus-within:not(.disabled),
  :host([open]) .control:not(.disabled) {
    --_border: ${token('color.accent.default')};
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.accent.default')} 16%, transparent);
  }

  :host([data-user-invalid]) .control {
    --_border: ${token('color.status.danger.solid')};
    box-shadow: 0 0 0 3px color-mix(in srgb, ${token('color.status.danger.solid')} 14%, transparent);
  }

  .control.disabled {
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

  .swatch-btn {
    all: unset;
    position: relative;
    z-index: 2;
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.control')};
    background-image: ${CHECKERBOARD};
    background-size: 8px 8px;
    cursor: pointer;
    overflow: hidden;
  }

  .swatch-btn-fill {
    position: absolute;
    inset: 0;
  }

  .input {
    all: unset;
    position: relative;
    z-index: 2;
    flex: 1 1 auto;
    min-width: 0;
    font-family: ${token('font.family.mono')};
    font-size: var(--_font-size);
    color: inherit;
  }

  .input::placeholder {
    color: ${token('color.fg.tertiary')};
    font-family: ${token('font.family.sans')};
  }

  .icon-btn {
    all: unset;
    position: relative;
    z-index: 2;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: ${token('shape.radius.control')};
    color: ${token('color.fg.secondary')};
    cursor: pointer;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .icon-btn:hover {
    background: ${token('color.subtle.hover')};
    color: ${token('color.fg.default')};
  }

  .icon-btn[hidden] {
    display: none;
  }

  .icon-btn svg {
    width: 14px;
    height: 14px;
  }

  .panel {
    position: fixed;
    margin: 0;
    padding: 14px;
    border: 1px solid ${token('color.stroke.control')};
    border-radius: ${token('shape.radius.overlay')};
    background: ${token('color.bg.layer')};
    color: ${token('color.fg.default')};
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      ${token('elevation.4')};
    z-index: ${token('zIndex.dropdown')};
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
`;
