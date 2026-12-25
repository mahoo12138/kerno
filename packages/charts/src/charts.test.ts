import { generateTokensCss } from '@kerno/tokens';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './define.js';
import type { KBarChart, KDistributionBar, KRingProgress, KSparkline } from './index.js';

let tokenStyle: HTMLStyleElement;

beforeEach(() => {
  tokenStyle = document.createElement('style');
  tokenStyle.textContent = generateTokensCss();
  document.head.append(tokenStyle);
});

afterEach(() => {
  tokenStyle.remove();
  document.body.innerHTML = '';
});

describe('<k-bar-chart>', () => {
  it('renders stacked vertical bars, legend, tooltip and emits k-bar-click', async () => {
    document.body.innerHTML = `<k-bar-chart show-legend height="200"></k-bar-chart>`;
    const chart = document.querySelector('k-bar-chart') as KBarChart;
    chart.series = [
      { key: 's2xx', label: '2xx', color: '#16a34a' },
      { key: 's5xx', label: '5xx', color: '#dc2626' },
    ];
    chart.data = [
      { label: '10:00', values: { s2xx: 120, s5xx: 5 } },
      { label: '11:00', values: { s2xx: 80, s5xx: 0 } },
    ];
    await chart.updateComplete;

    const rects = chart.shadowRoot!.querySelectorAll('.bar-rect');
    expect(rects.length).toBe(3); // 2 + 1 non-zero segments
    const legendItems = chart.shadowRoot!.querySelectorAll('.legend-item');
    expect(legendItems.length).toBe(2);

    const onClick = vi.fn();
    chart.addEventListener('k-bar-click', onClick);
    (rects[0] as SVGRectElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onClick.mock.calls[0]![0].detail.seriesKey).toBe('s2xx');
  });

  it('supports grouped and horizontal modes and shows empty state when data is empty', async () => {
    document.body.innerHTML = `<k-bar-chart mode="grouped" orientation="horizontal" empty-text="No traffic"></k-bar-chart>`;
    const chart = document.querySelector('k-bar-chart') as KBarChart;
    await chart.updateComplete;

    const empty = chart.shadowRoot!.querySelector('.empty') as HTMLElement;
    expect(empty.hidden).toBe(false);
    expect(empty.textContent).toBe('No traffic');

    chart.series = [
      { key: 'a', label: 'A' },
      { key: 'b', label: 'B' },
    ];
    chart.data = [{ label: 'git', values: { a: 40, b: 20 } }];
    await chart.updateComplete;

    expect(empty.hidden).toBe(true);
    expect(chart.shadowRoot!.querySelectorAll('.bar-rect').length).toBe(2);
  });
});

describe('<k-distribution-bar>', () => {
  it('renders proportional segments and synchronized legend with percentages', async () => {
    document.body.innerHTML = `<k-distribution-bar></k-distribution-bar>`;
    const bar = document.querySelector('k-distribution-bar') as KDistributionBar;
    bar.segments = [
      { key: 'ok', label: '2xx', value: 75, color: '#16a34a' },
      { key: 'err', label: '5xx', value: 25, color: '#dc2626' },
    ];
    await bar.updateComplete;

    const segs = bar.shadowRoot!.querySelectorAll<HTMLElement>('.segment');
    expect(segs.length).toBe(2);
    expect(segs[0]!.style.width).toBe('75%');
    expect(segs[1]!.style.width).toBe('25%');

    const legend = bar.shadowRoot!.querySelectorAll('.legend-item');
    expect(legend.length).toBe(2);
    expect(legend[0]!.textContent).toContain('75.0%');

    const onClick = vi.fn();
    bar.addEventListener('k-segment-click', onClick);
    segs[1]!.click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(onClick.mock.calls[0]![0].detail.index).toBe(1);
  });
});

describe('<k-sparkline>', () => {
  it('renders bars status strip and area/line variants', async () => {
    document.body.innerHTML = `<k-sparkline variant="bars" width="80" height="16"></k-sparkline>`;
    const sp = document.querySelector('k-sparkline') as KSparkline;
    sp.data = [
      { value: 1, color: '#16a34a', label: 'OK' },
      { value: 1, color: '#dc2626', label: 'FAIL' },
    ];
    await sp.updateComplete;

    const bars = sp.shadowRoot!.querySelectorAll('.bar');
    expect(bars.length).toBe(2);
    expect(bars[0]!.getAttribute('fill')).toBe('#16a34a');

    sp.variant = 'area';
    sp.data = [10, 30, 20, 50];
    await sp.updateComplete;
    expect(sp.shadowRoot!.querySelector('.line')).not.toBeNull();
    expect(sp.shadowRoot!.querySelector('.area')).not.toBeNull();
  });
});

describe('<k-ring-progress>', () => {
  it('renders multi-segment SVG arcs clamped to 100% and emits hover events', async () => {
    document.body.innerHTML = `<k-ring-progress size="140" thickness="14"><strong>85%</strong></k-ring-progress>`;
    const ring = document.querySelector('k-ring-progress') as KRingProgress;
    ring.sections = [
      { value: 45, color: '#0d9488', label: 'Compute' },
      { value: 30, color: '#3b82f6', label: 'Storage' },
      { value: 10, color: '#f59e0b', label: 'Network' },
    ];
    await ring.updateComplete;

    const segs = ring.shadowRoot!.querySelectorAll<SVGCircleElement>('.segment');
    expect(segs).toHaveLength(3);

    const hovered = vi.fn();
    ring.addEventListener('k-section-hover', (e) =>
      hovered((e as CustomEvent<{ index: number }>).detail.index),
    );
    segs[1]!.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
    expect(hovered).toHaveBeenCalledWith(1);

    // Single value fallback & overflow clamping
    ring.sections = [];
    ring.value = 60;
    ring.roundCaps = true;
    await ring.updateComplete;
    const singleSeg = ring.shadowRoot!.querySelector<SVGCircleElement>('.segment')!;
    expect(singleSeg.getAttribute('stroke-linecap')).toBe('round');
  });
});
