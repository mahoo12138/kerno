import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  KActivityRings,
  type KHabitTracker,
  type KHealthGauge,
  type KSleepStageBar,
} from './index.js';

describe('@kerno/business-health', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('keeps class exports side-effect free before /define is imported', () => {
    expect(customElements.get('k-activity-rings')).toBeUndefined();
    expect(KActivityRings).toBeTypeOf('function');
  });

  it('escapes untrusted ring labels/units safely against DOM XSS and emits k-ring-select', async () => {
    await import('./define.js');
    const el = document.createElement('k-activity-rings') as KActivityRings;
    let xssExecuted = false;
    (window as unknown as Record<string, unknown>).__kernoXssProbe = () => {
      xssExecuted = true;
    };
    el.rings = [
      {
        label: '<img src=x onerror="window.__kernoXssProbe()">Move',
        value: 300,
        goal: 500,
        unit: '<script>window.__kernoXssProbe()</script>kcal',
        color: '#e5484d',
      },
    ];
    document.body.append(el);
    await el.updateComplete;

    expect(xssExecuted).toBe(false);
    expect(el.shadowRoot!.querySelector('img')).toBeNull();
    expect(el.shadowRoot!.querySelector('script')).toBeNull();
    expect(el.shadowRoot!.querySelector('.legend-left')!.textContent).toContain('<img src=x');

    const onSelect = vi.fn();
    el.addEventListener('k-ring-select', onSelect);
    el.shadowRoot!.querySelector<HTMLElement>('.legend-row')!.click();
    expect(onSelect).toHaveBeenCalledOnce();
    delete (window as unknown as Record<string, unknown>).__kernoXssProbe;
  });

  it('updates <k-habit-tracker> day buttons in place without recreating DOM nodes and uses scaleX', async () => {
    await import('./define.js');
    document.body.innerHTML = '<k-habit-tracker days="1,0,0,0,0,0,0"></k-habit-tracker>';
    const el = document.querySelector('k-habit-tracker') as KHabitTracker;
    await el.updateComplete;

    const firstBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.day-btn[data-day-idx="1"]')!;
    expect(firstBtn.getAttribute('aria-pressed')).toBe('false');

    firstBtn.click();
    await el.updateComplete;

    const afterBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.day-btn[data-day-idx="1"]')!;
    expect(afterBtn).toBe(firstBtn);
    expect(afterBtn.getAttribute('aria-pressed')).toBe('true');
    const fill = el.shadowRoot!.querySelector<HTMLElement>('.bar-fill')!;
    expect(fill.style.transform).toContain('scaleX(');
  });

  it('positions <k-health-gauge> marker via GPU translate3d and pools <k-sleep-stage-bar> segments', async () => {
    await import('./define.js');
    document.body.innerHTML = `
      <k-health-gauge min="0" max="10" value="5"></k-health-gauge>
      <k-sleep-stage-bar awake="0" rem="90" light="210" deep="100"></k-sleep-stage-bar>
    `;
    const gauge = document.querySelector('k-health-gauge') as KHealthGauge;
    const sleep = document.querySelector('k-sleep-stage-bar') as KSleepStageBar;
    await Promise.all([gauge.updateComplete, sleep.updateComplete]);

    const rail = gauge.shadowRoot!.querySelector<HTMLElement>('.marker-rail')!;
    expect(rail.style.transform).toBe('translate3d(50%, 0px, 0px)');

    const segs = sleep.shadowRoot!.querySelectorAll<HTMLElement>('.seg');
    expect(segs).toHaveLength(4);
    expect(segs[0]!.hidden).toBe(true);
    expect(segs[1]!.hidden).toBe(false);
  });
});
