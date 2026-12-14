import { describe, expect, it } from 'vitest';
import '@kerno/primitives/define';
import '../form-field/define.js';
import './define.js';
import type { KInputGroup } from './input-group.js';

describe('<k-input-group>', () => {
  it('assigns data-group-pos to visible slotted children and skips hidden ones', async () => {
    const group = document.createElement('k-input-group') as KInputGroup;
    const sel = document.createElement('k-select');
    const inp = document.createElement('k-input');
    const hidden = document.createElement('k-input');
    hidden.setAttribute('hidden', '');
    const port = document.createElement('k-number-input');

    group.append(sel, inp, hidden, port);
    document.body.append(group);
    await group.updateComplete;

    expect(sel.getAttribute('data-group-pos')).toBe('first');
    expect(inp.getAttribute('data-group-pos')).toBe('middle');
    expect(port.getAttribute('data-group-pos')).toBe('last');
    expect(hidden.hasAttribute('data-group-pos')).toBe(false);

    group.remove();
  });

  it('propagates size and disabled to slotted controls', async () => {
    const group = document.createElement('k-input-group') as KInputGroup;
    group.setAttribute('size', 'sm');
    group.setAttribute('disabled', '');
    const sel = document.createElement('k-select');
    const inp = document.createElement('k-input');
    const addon = document.createElement('span');
    addon.setAttribute('data-addon', '');
    addon.textContent = ':';

    group.append(sel, inp, addon);
    document.body.append(group);
    await group.updateComplete;

    expect(sel.getAttribute('size')).toBe('sm');
    expect(inp.getAttribute('size')).toBe('sm');
    expect(sel.hasAttribute('disabled')).toBe(true);
    expect(inp.hasAttribute('disabled')).toBe(true);
    expect(addon.hasAttribute('size')).toBe(false);
    expect(addon.hasAttribute('disabled')).toBe(false);

    group.remove();
  });

  it('reports required=true when any slotted child is required', async () => {
    const group = document.createElement('k-input-group') as KInputGroup;
    const sel = document.createElement('k-select');
    const inp = document.createElement('k-input');
    inp.setAttribute('required', '');

    group.append(sel, inp);
    document.body.append(group);
    await group.updateComplete;

    expect(group.required).toBe(true);
    group.remove();
  });
});
