import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerLocale } from '@kerno/core';
import { zhCN } from '@kerno/core/locales/zh-CN';
import { generateTokensCss } from '@kerno/tokens';
import { KPricingCard, type KAnnouncementBar, type KChangelogItem } from './index.js';

registerLocale(zhCN);

let tokenStyle: HTMLStyleElement;

describe('@kerno/business-marketing', () => {
  beforeEach(() => {
    tokenStyle = document.createElement('style');
    tokenStyle.textContent = generateTokensCss();
    document.head.append(tokenStyle);
  });

  afterEach(() => {
    tokenStyle.remove();
    document.body.innerHTML = '';
  });

  it('keeps class exports side-effect free before /define is imported', () => {
    expect(customElements.get('k-pricing-card')).toBeUndefined();
    expect(KPricingCard).toBeTypeOf('function');
  });

  it('applies --k-surface-border-color on featured <k-pricing-card> and accent <k-announcement-bar>', async () => {
    await import('./define.js');
    document.body.innerHTML = `
      <k-pricing-card featured></k-pricing-card>
      <k-announcement-bar variant="accent"></k-announcement-bar>
    `;
    const card = document.querySelector('k-pricing-card') as KPricingCard;
    const bar = document.querySelector('k-announcement-bar') as KAnnouncementBar;
    await Promise.all([card.updateComplete, bar.updateComplete]);

    const cardSurface = card.shadowRoot!.querySelector('.surface')!;
    const barSurface = bar.shadowRoot!.querySelector('.surface')!;
    expect(
      getComputedStyle(cardSurface).getPropertyValue('--k-surface-border-color').trim(),
    ).not.toBe('');
    expect(
      getComputedStyle(barSurface).getPropertyValue('--k-surface-border-color').trim(),
    ).not.toBe('');
  });

  it('preserves <k-announcement-bar> default slot across message updates and blocks unsafe javascript: hrefs', async () => {
    await import('./define.js');
    document.body.innerHTML = `
      <k-announcement-bar action-label="Open" href="javascript:alert(1)">Slotted announcement</k-announcement-bar>
    `;
    const bar = document.querySelector('k-announcement-bar') as KAnnouncementBar;
    await bar.updateComplete;

    expect(bar.shadowRoot!.querySelector('slot')).not.toBeNull();
    bar.message = 'Prop override';
    await bar.updateComplete;
    expect(bar.shadowRoot!.querySelector('slot')).not.toBeNull();

    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    bar.shadowRoot!.querySelector<HTMLButtonElement>('.action')!.click();
    expect(openSpy).not.toHaveBeenCalled();

    bar.href = 'https://example.com/release';
    await bar.updateComplete;
    bar.shadowRoot!.querySelector<HTMLButtonElement>('.action')!.click();
    expect(openSpy).toHaveBeenCalledWith(
      'https://example.com/release',
      '_blank',
      'noopener,noreferrer',
    );
    openSpy.mockRestore();
  });

  it('localizes <k-changelog-item> collapse toggle according to ancestor lang', async () => {
    await import('./define.js');
    document.body.innerHTML = `
      <div id="wrap" lang="en">
        <k-changelog-item version="0.6.0" title="Perf" collapsible collapsed>Notes</k-changelog-item>
      </div>
    `;
    const item = document.querySelector('k-changelog-item') as KChangelogItem;
    await item.updateComplete;
    const btn = item.shadowRoot!.querySelector<HTMLButtonElement>('.toggle-btn')!;
    expect(btn.textContent).toContain('Show more');

    document.getElementById('wrap')!.setAttribute('lang', 'zh-CN');
    await new Promise((r) => setTimeout(r, 10));
    await item.updateComplete;
    expect(btn.textContent).not.toContain('Show more');
  });
});
