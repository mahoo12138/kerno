import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-switch>`:
 *
 * --k-switch-width
 * --k-switch-height
 * --k-switch-thumb-size
 * --k-switch-track-bg
 * --k-switch-track-checked-bg
 * --k-switch-track-checked-bg-hover
 * --k-switch-track-checked-bg-active
 * --k-switch-checked-border-hover
 * --k-switch-thumb-bg
 *
 * Kerno architectural toggle switch (`<k-switch>`):
 * - Unchecked: crisp `1px` architectural border with elevated layer track
 * - Checked: solid Accent track with smooth hover ramp (no 2px frame jump) and crisp thumb
 */
export const switchStyles = css`
  :host {
    --_width: 44px;
    --_height: 20px;
    --_thumb: 12px;
    --_radius: ${token('radius.full')};
    --_font-size: ${token('font.size.sm')};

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
    --_radius: 5px;
  }

  :host([size='sm']) {
    --_width: 36px;
    --_height: 16px;
    --_thumb: 8px;
    --_font-size: ${token('font.size.xs')};
  }

  :host([size='lg']) {
    --_width: 52px;
    --_height: 24px;
    --_thumb: 16px;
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

  .track {
    all: unset;
    --_border: color-mix(in srgb, ${token('color.fg.default')} 32%, transparent);
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    width: var(--k-switch-width, var(--_width));
    height: var(--k-switch-height, var(--_height));
    padding: 3px;
    border-radius: var(--_radius);
    border: 1px solid var(--_border);
    background: var(--k-switch-track-bg, ${token('color.bg.layer')});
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

  .base:hover:not(.disabled) .track {
    --_border: color-mix(in srgb, ${token('color.fg.default')} 48%, transparent);
  }

  .base:active:not(.disabled) .track {
    background: color-mix(in srgb, ${token('color.fg.default')} 8%, ${token('color.bg.layer')});
    box-shadow: none;
  }

  :host([checked]) .track {
    background: var(--k-switch-track-checked-bg, ${token('color.accent.default')});
    --_border: transparent;
    box-shadow: none;
  }

  :host([checked]) .base:hover:not(.disabled) .track {
    background: var(
      --k-switch-track-checked-bg-hover,
      var(--k-switch-track-checked-bg, ${token('color.accent.hover')})
    );
    --_border: var(--k-switch-checked-border-hover, transparent);
  }

  :host([checked]) .base:active:not(.disabled) .track {
    background: var(--k-switch-track-checked-bg-active, ${token('color.accent.active')});
    --_border: transparent;
  }

  :host([data-user-invalid]) .track {
    --_border: ${token('color.status.danger.solid')};
  }

  .track:focus-visible {
    outline: ${token('focus.ringWidth')} solid ${token('color.stroke.focusOuter')};
    outline-offset: ${token('focus.ringOffset')};
    box-shadow: 0 0 0 1px ${token('color.stroke.focusInner')};
  }

  .track:disabled {
    background: ${token('color.control.disabled')};
    --_border: ${token('color.stroke.default')};
    box-shadow: none;
  }

  :host([checked]) .track:disabled {
    background: ${token('color.accent.disabled')};
    --_border: transparent;
  }

  :host([shape='chamfer']) .track,
  :host([shape='scallop']) .track,
  :host([shape='notch']) .track {
    border-color: transparent;
    box-shadow: none;
  }

  .thumb {
    position: relative;
    z-index: 2;
    width: var(--k-switch-thumb-size, var(--_thumb));
    height: var(--k-switch-thumb-size, var(--_thumb));
    border-radius: var(--_radius);
    background: var(--k-switch-thumb-bg, ${token('color.fg.secondary')});
    transform: translateX(0);
    transition:
      transform ${token('motion.duration.normal')} ${token('motion.easing.decelerate')},
      background-color ${token('motion.duration.fast')} ${token('motion.easing.standard')};
  }

  .base:hover:not(.disabled) .thumb {
    background: var(--k-switch-thumb-bg, ${token('color.fg.default')});
  }

  :host([checked]) .thumb,
  :host([checked]) .base:hover:not(.disabled) .thumb {
    background: var(--k-switch-thumb-bg, ${token('color.accent.fg')});
    transform: translateX(
      calc(var(--k-switch-width, var(--_width)) - var(--k-switch-thumb-size, var(--_thumb)) - 8px)
    );
  }

  .track:disabled .thumb {
    background: ${token('color.fg.disabled')};
  }

  :host([checked]) .track:disabled .thumb {
    background: ${token('color.accent.fgDisabled')};
  }

  .label:not(.has-content) {
    display: none;
  }
`;
