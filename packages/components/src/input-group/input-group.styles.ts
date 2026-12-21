import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-input-group>`:
 *
 * --k-input-group-radius
 * --k-input-group-overlap  (defaults to 1px to collapse Kerno's 1px control borders)
 */
export const inputGroupStyles = css`
  :host {
    --_radius: var(--k-input-group-radius, ${token('shape.radius.control')});
    --_overlap: var(--k-input-group-overlap, 1px);

    display: flex;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .group {
    display: flex;
    flex: 1 1 auto;
    align-items: stretch;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  ::slotted(*) {
    position: relative;
    min-width: 0;
    box-sizing: border-box;
    z-index: 0;
  }

  /* Collapse adjacent 1px borders seamlessly */
  ::slotted([data-group-pos='middle']),
  ::slotted([data-group-pos='last']) {
    margin-inline-start: calc(var(--_overlap) * -1);
  }

  /* Corner radius joining for rounded themes */
  ::slotted([data-group-pos='first']) {
    --k-input-radius: var(--_radius) 0 0 var(--_radius);
    --k-select-radius: var(--_radius) 0 0 var(--_radius);
    --k-number-input-radius: var(--_radius) 0 0 var(--_radius);
    --k-button-radius: var(--_radius) 0 0 var(--_radius);
  }

  ::slotted([data-group-pos='middle']) {
    --k-input-radius: 0;
    --k-select-radius: 0;
    --k-number-input-radius: 0;
    --k-button-radius: 0;
  }

  ::slotted([data-group-pos='last']) {
    --k-input-radius: 0 var(--_radius) var(--_radius) 0;
    --k-select-radius: 0 var(--_radius) var(--_radius) 0;
    --k-number-input-radius: 0 var(--_radius) var(--_radius) 0;
    --k-button-radius: 0 var(--_radius) var(--_radius) 0;
  }

  /* Elevate active / invalid / focused borders above neighboring siblings */
  ::slotted(*:hover) {
    z-index: 1;
  }

  ::slotted([data-user-invalid]) {
    z-index: 2;
  }

  ::slotted(*:focus-within),
  ::slotted(*:focus),
  ::slotted([open]) {
    z-index: 3;
  }

  /* Optional static addon element (e.g. <span data-addon>:</span>) */
  ::slotted([data-addon]) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    padding-inline: ${token('spacing.sm')};
    border: 1px solid ${token('color.stroke.control')};
    box-shadow: inset 0 -1px 0 ${token('color.stroke.subtle')};
    background: ${token('color.bg.layerAlt')};
    color: ${token('color.fg.secondary')};
    font-family: ${token('font.family.sans')};
    font-size: ${token('font.size.sm')};
    user-select: none;
  }
`;
