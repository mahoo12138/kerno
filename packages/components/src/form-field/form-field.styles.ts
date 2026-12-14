import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

export const formFieldStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
    font-family: ${token('font.family.sans')};
  }

  :host([hidden]) {
    display: none;
  }

  .label {
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.medium')};
    color: ${token('color.fg.default')};
    cursor: pointer;
  }

  .label:empty {
    display: none;
  }

  .control {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    width: 100%;
  }

  ::slotted(k-input),
  ::slotted(k-input-group),
  ::slotted(k-select),
  ::slotted(k-textarea),
  ::slotted(k-number-input),
  ::slotted(k-autocomplete),
  ::slotted(k-date-picker),
  ::slotted(k-time-picker),
  ::slotted(k-cascader),
  ::slotted(k-multi-select),
  ::slotted(k-tags-input),
  ::slotted(k-color-input),
  ::slotted(k-slider),
  ::slotted(k-range-slider),
  ::slotted(k-upload),
  ::slotted(input:not([type='checkbox']):not([type='radio'])),
  ::slotted(select),
  ::slotted(textarea) {
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .required-mark {
    color: ${token('color.status.danger.fg')};
    margin-inline-start: 2px;
  }

  .help {
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
  }

  .help:empty {
    display: none;
  }

  .error {
    font-size: ${token('font.size.xs')};
    color: ${token('color.status.danger.fg')};
  }

  .error:empty {
    display: none;
  }
`;
