import { define } from '@kerno/core';
import '@kerno/primitives/button/define';
import '@kerno/primitives/input/define';
import '@kerno/primitives/number-input/define';
import { KColorInput, KColorPicker } from './color-picker.js';

define('k-color-picker', KColorPicker);
define('k-color-input', KColorInput);

declare global {
  interface HTMLElementTagNameMap {
    'k-color-picker': KColorPicker;
    'k-color-input': KColorInput;
  }
}
