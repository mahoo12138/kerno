import { generateTokensCss } from '@kerno/tokens';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './bar-chart/define.js';
import './distribution-bar/define.js';
import './sparkline/define.js';
import type { KBarChart, KDistributionBar, KSparkline } from './index.js';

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
