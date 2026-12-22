import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-checkbox>`:
 *
 * --k-checkbox-size
 * --k-checkbox-radius
 * --k-checkbox-bg
 * --k-checkbox-checked-bg
 * --k-checkbox-checked-bg-hover
 * --k-checkbox-checked-bg-active
 * --k-checkbox-checked-border-hover
 * --k-checkbox-fg
 * --k-checkbox-border-color
 *
 * Kerno architectural checkbox (`<k-checkbox>`):
 * - Crisp `1px` architectural border with elevated layer fill at rest
 * - Solid Accent fill when checked/indeterminate with smooth hover ramp (no 2px frame jump)
 */
export const checkboxStyles = css`
  :host {
    --_size: 20px;
    --_font-size: ${token('font.size.sm')};
    --_radius: ${token('shape.radius.control')};

    display: inline-flex;
    vertical-align: middle;
    -webkit-tap-highlight-color: transparent;
  }

  :host([hidden]) {
    display: none;
  }

  :host([shape='chamfer']),
  :host([shape='scallop']),
  :host([shape='notch']) {
    --_radius: 4px;
  }

  :host([size='sm']) {
    --_size: 16px;
    --_font-size: ${token('font.size.xs')};
  }

  :host([size='lg']) {
    --_size: 24px;
    --_font-size: ${token('font.size.md')};
  }

  .base {
    display: inline-flex;
    align-items: center;
    gap: ${token('spacing.sm')};
    font-family: ${token('font.family.sans')};
    font-size: var(--_font-size);
    line-height: ${token('font.lineHeight.tight')};
    color: ${token('color.fg.default')};
    cursor: pointer;
    user-select: none;
  }

  .base.disabled {
    cursor: default;
    color: ${token('color.fg.disabled')};
  }

  .control {
    all: unset;
    --_border: var(
      --k-checkbox-border-color,
      color-mix(in srgb, ${token('color.fg.default')} 32%, transparent)
    );
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--k-checkbox-size, var(--_size));
    height: var(--k-checkbox-size, var(--_size));
    border-radius: var(--k-checkbox-radius, var(--_radius));
    border: 1px solid var(--_border);
    background: var(--k-checkbox-bg, ${token('color.bg.layer')});
    color: var(--k-checkbox-fg, ${token('color.accent.fg')});
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    flex-shrink: 0;
    transition:
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      border-color ${token('motion.duration.fast')} ${token('motion.easing.standard')},
      box-shadow ${token('motion.duration.fast')} ${token('motion.easing.standard')};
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

  .base:hover:not(.disabled) .control {
    --_border: var(
      --k-checkbox-border-color,
      color-mix(in srgb, ${token('color.fg.default')} 48%, transparent)
    );
  }

  .base:active:not(.disabled) .control {
    background: color-mix(in srgb, ${token('color.fg.default')} 8%, ${token('color.bg.layer')});
    box-shadow: none;
  }

  :host([checked]) .control,
  :host([indeterminate]) .control {
    background: var(--k-checkbox-checked-bg, ${token('color.accent.default')});
    --_border: transparent;
    box-shadow: none;
  }

  :host([checked]) .base:hover:not(.disabled) .control,
  :host([indeterminate]) .base:hover:not(.disabled) .control {
    background: var(
      --k-checkbox-checked-bg-hover,
      var(--k-checkbox-checked-bg, ${token('color.accent.hover')})
    );
    --_border: var(--k-checkbox-checked-border-hover, transparent);
  }

  :host([checked]) .base:active:not(.disabled) .control,
  :host([indeterminate]) .base:active:not(.disabled) .control {
    background: var(--k-checkbox-checked-bg-active, ${token('color.accent.active')});
    --_border: transparent;
  }

  :host([data-user-invalid]) .control {
    --_border: ${token('color.status.danger.solid')};
  }

  .control:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: ${token('focus.ringOffset')};
    box-shadow: 0 0 0 1px ${token('color.stroke.focusInner')};
  }

  .control:disabled {
    background: ${token('color.control.disabled')};
    --_border: ${token('color.stroke.default')};
    color: ${token('color.fg.disabled')};
    box-shadow: none;
  }

  :host([checked]) .control:disabled,
  :host([indeterminate]) .control:disabled {
    background: ${token('color.accent.disabled')};
    color: ${token('color.accent.fgDisabled')};
    --_border: transparent;
  }

  :host([shape='chamfer']) .control,
  :host([shape='scallop']) .control,
  :host([shape='notch']) .control {
    border-color: transparent;
    box-shadow: none;
  }

  .indicator {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 80%;
    height: 80%;
    opacity: 0;
    transform: scale(0.75);
    transition:
      opacity ${token('motion.duration.fast')} ${token('motion.easing.decelerate')},
      transform ${token('motion.duration.fast')} ${token('motion.easing.decelerate')};
  }

  :host([checked]) .indicator,
  :host([indeterminate]) .indicator {
    opacity: 1;
    transform: scale(1);
  }

  .indicator svg {
    width: 100%;
    height: 100%;
    display: block;
  }

  .label:not(.has-content) {
    display: none;
  }
`;
