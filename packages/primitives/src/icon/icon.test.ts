import { afterEach, describe, expect, it } from 'vitest';
import './define.js';
import {
  KIcon,
  createIconSvg,
  hasIcon,
  listIcons,
  loadExtendedIcons,
  registerIcon,
  setIcon,
} from './index.js';

const mount = async (html: string): Promise<KIcon> => {
  document.body.innerHTML = html;
  const el = document.querySelector('k-icon') as KIcon;
  await el.updateComplete;
  return el;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('<k-icon>', () => {
  it('renders built-in icons as decorative by default and exposes role="img" when label is provided', async () => {
    expect(hasIcon('check')).toBe(true);
    expect(hasIcon('edit')).toBe(true);
    expect(hasIcon('refresh')).toBe(true);
    expect(hasIcon('external')).toBe(true);
    expect(listIcons()).toContain('search');

    const el = await mount('<k-icon name="check"></k-icon>');
    expect(el).toBeInstanceOf(KIcon);
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.shadowRoot!.querySelector('[part="svg"]')).not.toBeNull();

    el.label = 'Completed';
    await el.updateComplete;
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Completed');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });

  it('supports custom registered icons, prototype cloning cache, and late registration updates', async () => {
    const el = await mount('<k-icon name="custom-bolt" size="24px"></k-icon>');
    expect(el.shadowRoot!.querySelector('[part="svg"]')).toBeNull();

    registerIcon('custom-bolt', '<path d="M9 2L3 9h5l-1 5 6-7H8l1-5z"/>');
    expect(el.shadowRoot!.querySelector('[part="svg"] path')).not.toBeNull();
    expect(getComputedStyle(el).width).toBe('24px');

    const a = createIconSvg('custom-bolt');
    const b = createIconSvg('custom-bolt');
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(a).not.toBe(b);
    expect(a!.isEqualNode(b)).toBe(true);

    // Overriding invalidates the cached prototype
    registerIcon('custom-bolt', '<circle cx="8" cy="8" r="5"/>');
    const box = document.createElement('span');
    setIcon(box, 'custom-bolt');
    expect(box.querySelector('circle')).not.toBeNull();
    expect(box.querySelector('path')).toBeNull();
  });

  it('prefers custom slotted SVG over named icon', async () => {
    const el = await mount(
      '<k-icon name="check"><svg id="custom-svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="4"/></svg></k-icon>',
    );
    const glyph = el.shadowRoot!.querySelector<HTMLElement>('.glyph')!;
    expect(glyph.hidden).toBe(true);
  });

  it('provides Kerno chamfered workspace, gateway, mesh, device, and media icons via lazy load', async () => {
    const requiredIcons = [
      'home',
      'dashboard',
      'waveform',
      'mic',
      'play',
      'message',
      'bluetooth',
      'gateway',
      'mesh',
      'waves',
      'activity',
      'spark',
      'terminal',
      'bug',
      'cpu',
      'sliders',
      'music',
      'speaker',
      'settings',
    ] as const;

    const first = await mount('<k-icon name="mesh"></k-icon>');
    await loadExtendedIcons();
    await first.updateComplete;
    expect(first.shadowRoot!.querySelector('[part="svg"]')).not.toBeNull();

    for (const name of requiredIcons) {
      expect(hasIcon(name), `expected built-in icon "${name}"`).toBe(true);
      const el = await mount(`<k-icon name="${name}"></k-icon>`);
      const svg = el.shadowRoot!.querySelector<SVGSVGElement>('[part="svg"]');
      expect(svg, `expected SVG for "${name}"`).not.toBeNull();
      expect(svg!.children.length, `expected vector geometry for "${name}"`).toBeGreaterThan(0);
    }
  });
});
