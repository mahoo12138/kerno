import { afterEach, describe, expect, it } from 'vitest';
import './define.js';
import type { KText } from './index.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('<k-text>', () => {
  it('renders slotted content with default body-md variant and reflects semantic props', async () => {
    document.body.innerHTML = `<k-text>Build interfaces with structure.</k-text>`;
    const el = document.querySelector('k-text') as KText;
    await el.updateComplete;

    expect(el.variant).toBe('body-md');
    expect(el.tone).toBe('default');
    expect(el.surface).toBe('solid');
    expect(el.tabular).toBe(false);
    expect(el.shadowRoot!.querySelector('[part="base"]')).not.toBeNull();
    expect(el.textContent).toBe('Build interfaces with structure.');

    el.variant = 'heading-lg';
    el.weight = 'stronger';
    el.tone = 'accent';
    el.tabular = true;
    el.surface = 'acrylic';
    await el.updateComplete;

    expect(el.getAttribute('variant')).toBe('heading-lg');
    expect(el.getAttribute('weight')).toBe('stronger');
    expect(el.getAttribute('tone')).toBe('accent');
    expect(el.hasAttribute('tabular')).toBe(true);
    expect(el.getAttribute('surface')).toBe('acrylic');
  });

  it('sets --_clamp for multi-line truncation and clears it when reset', async () => {
    document.body.innerHTML = `<k-text truncate="3">Long paragraph text</k-text>`;
    const el = document.querySelector('k-text') as KText;
    await el.updateComplete;

    expect(el.truncate).toBe(3);
    expect(el.style.getPropertyValue('--_clamp')).toBe('3');

    el.truncate = 1;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--_clamp')).toBe('');

    el.hidden = true;
    expect(getComputedStyle(el).display).toBe('none');
  });
});
