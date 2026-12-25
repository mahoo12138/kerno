import { KernoElement, LocalizeController, emit, prop, type PropertyValues } from '@kerno/core';
import { token } from '@kerno/tokens';
import { barChartStyles } from './bar-chart.styles.js';

export interface BarChartSeries {
  /** Key matching entries in each datum's `values` map. */
  key: string;
  /** Human-readable series name shown in legend and tooltips. */
  label: string;
  /** Optional CSS color string (defaults to Kerno semantic palette). */
  color?: string;
}

export interface BarChartDatum {
  /** Category or timestamp label along the primary axis. */
  label: string;
  /** Numeric values keyed by `BarChartSeries.key`. */
  values: Record<string, number>;
  /** Optional custom tooltip text overriding the default series breakdown. */
  tooltip?: string;
}

export interface BarChartEventDetail {
  index: number;
  datum: BarChartDatum | null;
  seriesKey: string | null;
}

export type BarChartMode = 'stacked' | 'grouped';
export type BarChartOrientation = 'vertical' | 'horizontal';

const SVG_NS = 'http://www.w3.org/2000/svg';

const DEFAULT_PALETTE = [
  token('color.accent.default'),
  token('color.status.success.solid'),
  token('color.status.warning.solid'),
  token('color.status.danger.solid'),
  token('color.status.info.solid'),
];

function niceMax(rawMax: number): number {
  if (rawMax <= 0) return 1;
  const exp = Math.floor(Math.log10(rawMax));
  const pow = Math.pow(10, exp);
  const norm = rawMax / pow;
  if (norm <= 1) return pow;
  if (norm <= 2) return 2 * pow;
  if (norm <= 5) return 5 * pow;
  return 10 * pow;
}

function defaultFormatValue(v: number): string {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/**
 * Responsive SVG bar chart supporting stacked and grouped series, vertical or
 * horizontal orientation, interactive floating tooltips, hover highlighting,
 * and optional series legends.
 *
 * @tag k-bar-chart
 *
 * @csspart svg - Main SVG canvas.
 * @csspart tooltip - Floating hover tooltip container.
 * @csspart legend - Optional series legend bar.
 * @csspart empty - Empty-state placeholder when `data` is empty.
 *
 * @fires k-bar-hover - Fired when pointer enters or leaves a bar (`{ index, datum, seriesKey }`).
 * @fires k-bar-click - Fired when a bar is clicked (`{ index, datum, seriesKey }`).
 */
export class KBarChart extends KernoElement {
  static override styles = barChartStyles;
  static override template = /* html */ `
    <div class="wrap">
      <svg part="svg" class="svg" role="img"></svg>
      <div part="empty" class="empty" hidden></div>
      <div part="tooltip" class="tooltip" role="tooltip"></div>
    </div>
    <div part="legend" class="legend" hidden></div>
  `;

  readonly #localize = new LocalizeController(this);

  @prop({ attribute: false }) accessor data: readonly BarChartDatum[] = [];
  @prop({ attribute: false }) accessor series: readonly BarChartSeries[] = [];
  @prop({ reflect: true }) accessor mode: BarChartMode = 'stacked';
  @prop({ reflect: true }) accessor orientation: BarChartOrientation = 'vertical';
  @prop({ type: Number, reflect: true }) accessor height = 220;
  @prop({ type: Boolean, attribute: 'show-grid', reflect: true }) accessor showGrid = true;
  @prop({ type: Boolean, attribute: 'show-legend', reflect: true }) accessor showLegend = false;
  @prop({ type: Boolean, attribute: 'show-tooltip', reflect: true }) accessor showTooltip = true;
  @prop({ attribute: 'empty-text', reflect: true }) accessor emptyText = '';
  @prop({ reflect: true }) accessor label = '';
  @prop({ attribute: false }) accessor valueFormatter: ((value: number) => string) | null = null;
  @prop({ attribute: false }) accessor tooltipFormatter:
    ((datum: BarChartDatum, index: number) => string) | null = null;

  #wrap!: HTMLElement;
  #svg!: SVGSVGElement;
  #empty!: HTMLElement;
  #tooltip!: HTMLElement;
  #legend!: HTMLElement;
  #resizeObserver: ResizeObserver | null = null;
  #measuredWidth = 640;
  #highlightedSeries: string | null = null;

  protected override setup(): void {
    this.#wrap = this.renderRoot.querySelector('.wrap') as HTMLElement;
    this.#svg = this.renderRoot.querySelector('.svg') as SVGSVGElement;
    this.#empty = this.renderRoot.querySelector('.empty') as HTMLElement;
    this.#tooltip = this.renderRoot.querySelector('.tooltip') as HTMLElement;
    this.#legend = this.renderRoot.querySelector('.legend') as HTMLElement;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.#resizeObserver = new ResizeObserver((entries) => {
        const w = Math.floor(entries[0]?.contentRect.width ?? 0);
        if (w > 40 && Math.abs(w - this.#measuredWidth) >= 2) {
          this.#measuredWidth = w;
          this.requestUpdate();
        }
      });
      this.#resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
  }

  #seriesColor(s: BarChartSeries, idx: number): string {
    return s.color || DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length]!;
  }

  #formatVal(v: number): string {
    return this.valueFormatter ? this.valueFormatter(v) : defaultFormatValue(v);
  }

  #hideTooltip(): void {
    this.#tooltip.classList.remove('visible');
  }

  #showTooltipFor(
    datum: BarChartDatum,
    index: number,
    anchorX: number,
    anchorY: number,
    resolvedSeries: ReadonlyArray<{ key: string; label: string; color: string }>,
  ): void {
    if (!this.showTooltip) return;
    this.#tooltip.innerHTML = '';

    const customText = this.tooltipFormatter ? this.tooltipFormatter(datum, index) : datum.tooltip;
    if (customText) {
      const div = document.createElement('div');
      div.textContent = customText;
      this.#tooltip.append(div);
    } else {
      const title = document.createElement('div');
      title.className = 'tooltip-title';
      title.textContent = datum.label;
      this.#tooltip.append(title);

      for (const s of resolvedSeries) {
        const val = Number(datum.values[s.key]) || 0;
        const row = document.createElement('div');
        row.className = 'tooltip-row';

        const keyEl = document.createElement('span');
        keyEl.className = 'tooltip-key';
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.style.background = s.color;
        const lbl = document.createElement('span');
        lbl.textContent = s.label;
        keyEl.append(dot, lbl);

        const valEl = document.createElement('span');
        valEl.className = 'tooltip-val';
        valEl.textContent = this.#formatVal(val);

        row.append(keyEl, valEl);
        this.#tooltip.append(row);
      }
    }

    const wrapWidth = this.#wrap.clientWidth || this.#measuredWidth;
    const clampedX = Math.max(80, Math.min(wrapWidth - 80, anchorX));
    const clampedY = Math.max(12, anchorY - 10);
    this.#tooltip.style.left = `${clampedX}px`;
    this.#tooltip.style.top = `${clampedY}px`;
    this.#tooltip.classList.add('visible');
  }

  #applySeriesHighlight(): void {
    const rects = this.#svg.querySelectorAll<SVGRectElement>('.bar-rect');
    for (const r of rects) {
      const key = r.dataset.series ?? '';
      r.classList.toggle(
        'dimmed',
        this.#highlightedSeries !== null && key !== this.#highlightedSeries,
      );
    }
    const items = this.#legend.querySelectorAll<HTMLElement>('.legend-item');
    for (const item of items) {
      const key = item.dataset.series ?? '';
      item.classList.toggle(
        'dimmed',
        this.#highlightedSeries !== null && key !== this.#highlightedSeries,
      );
    }
  }

  protected override update(_changed: PropertyValues): void {
    const data = this.data ?? [];
    const resolvedSeries = (this.series ?? []).map((s, idx) => ({
      key: s.key,
      label: s.label || s.key,
      color: this.#seriesColor(s, idx),
    }));

    this.#hideTooltip();
    this.#svg.setAttribute('aria-label', this.label || this.#localize.term('barChart'));

    if (data.length === 0 || resolvedSeries.length === 0) {
      this.#svg.setAttribute('hidden', '');
      this.#empty.hidden = false;
      this.#empty.textContent = this.emptyText || this.#localize.term('noData');
      this.#legend.hidden = true;
      return;
    }

    this.#svg.removeAttribute('hidden');
    this.#empty.hidden = true;

    const width = Math.max(200, this.#wrap.clientWidth || this.#measuredWidth || 640);
    const height = Math.max(120, Math.floor(this.height) || 220);

    this.#svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.#svg.setAttribute('height', String(height));
    this.#svg.innerHTML = '';

    if (this.orientation === 'horizontal') {
      this.#renderHorizontal(data, resolvedSeries, width, height);
    } else {
      this.#renderVertical(data, resolvedSeries, width, height);
    }

    // Legend
    this.#legend.innerHTML = '';
    this.#legend.hidden = !this.showLegend;
    if (this.showLegend) {
      for (const s of resolvedSeries) {
        const item = document.createElement('span');
        item.className = 'legend-item';
        item.dataset.series = s.key;
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.style.background = s.color;
        const text = document.createElement('span');
        text.textContent = s.label;
        item.append(dot, text);
        item.addEventListener('pointerenter', () => {
          this.#highlightedSeries = s.key;
          this.#applySeriesHighlight();
        });
        item.addEventListener('pointerleave', () => {
          this.#highlightedSeries = null;
          this.#applySeriesHighlight();
        });
        this.#legend.append(item);
      }
    }
  }

  #computeMaxValue(
    data: readonly BarChartDatum[],
    resolvedSeries: ReadonlyArray<{ key: string }>,
  ): number {
    let rawMax = 0;
    for (const d of data) {
      if (this.mode === 'grouped') {
        for (const s of resolvedSeries) {
          const v = Math.max(0, Number(d.values[s.key]) || 0);
          if (v > rawMax) rawMax = v;
        }
      } else {
        let sum = 0;
        for (const s of resolvedSeries) {
          sum += Math.max(0, Number(d.values[s.key]) || 0);
        }
        if (sum > rawMax) rawMax = sum;
      }
    }
    return niceMax(rawMax);
  }

  #renderVertical(
    data: readonly BarChartDatum[],
    resolvedSeries: ReadonlyArray<{ key: string; label: string; color: string }>,
    width: number,
    height: number,
  ): void {
    const padL = 46;
    const padR = 14;
    const padT = 14;
    const padB = 28;
    const plotW = Math.max(40, width - padL - padR);
    const plotH = Math.max(40, height - padT - padB);
    const maxVal = this.#computeMaxValue(data, resolvedSeries);

    // Y gridlines & labels
    const ticks = 3;
    for (let i = 0; i <= ticks; i++) {
      const ratio = i / ticks;
      const y = padT + plotH * (1 - ratio);
      if (this.showGrid || i === 0) {
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('class', i === 0 ? 'axis-line' : 'grid-line');
        line.setAttribute('x1', String(padL));
        line.setAttribute('x2', String(width - padR));
        line.setAttribute('y1', y.toFixed(1));
        line.setAttribute('y2', y.toFixed(1));
        this.#svg.append(line);
      }

      const lbl = document.createElementNS(SVG_NS, 'text');
      lbl.setAttribute('class', 'tick-label');
      lbl.setAttribute('x', String(padL - 8));
      lbl.setAttribute('y', (y + 3.5).toFixed(1));
      lbl.setAttribute('text-anchor', 'end');
      lbl.textContent = this.#formatVal(Math.round(maxVal * ratio));
      this.#svg.append(lbl);
    }

    const slotW = plotW / data.length;
    const maxLabels = Math.max(2, Math.floor(plotW / 64));
    const labelStep = Math.max(1, Math.ceil(data.length / maxLabels));

    data.forEach((datum, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'bar-group');

      let topY = padT + plotH;

      if (this.mode === 'grouped') {
        const groupW = Math.max(6, Math.min(48, slotW * 0.74));
        const gap = resolvedSeries.length > 1 ? 2 : 0;
        const singleW = Math.max(
          2,
          (groupW - gap * (resolvedSeries.length - 1)) / resolvedSeries.length,
        );
        const startX = cx - groupW / 2;

        resolvedSeries.forEach((s, sIdx) => {
          const val = Math.max(0, Number(datum.values[s.key]) || 0);
          if (val <= 0) return;
          const h = Math.max(1, (val / maxVal) * plotH);
          const y = padT + plotH - h;
          if (y < topY) topY = y;
          const rect = this.#makeRect(
            startX + sIdx * (singleW + gap),
            y,
            singleW,
            h,
            s.color,
            s.key,
          );
          rect.addEventListener('click', (e) => {
            e.stopPropagation();
            emit<BarChartEventDetail>(this, 'k-bar-click', {
              index: idx,
              datum,
              seriesKey: s.key,
            });
          });
          g.append(rect);
        });
      } else {
        const barW = Math.max(4, Math.min(32, slotW * 0.66));
        const x = cx - barW / 2;
        let curY = padT + plotH;

        for (const s of resolvedSeries) {
          const val = Math.max(0, Number(datum.values[s.key]) || 0);
          if (val <= 0) continue;
          const h = Math.max(1, (val / maxVal) * plotH);
          curY -= h;
          const rect = this.#makeRect(x, curY, barW, h, s.color, s.key);
          rect.addEventListener('click', (e) => {
            e.stopPropagation();
            emit<BarChartEventDetail>(this, 'k-bar-click', {
              index: idx,
              datum,
              seriesKey: s.key,
            });
          });
          g.append(rect);
        }
        topY = curY;
      }

      // Transparent full-height hit zone so hovering zero/small bars still triggers tooltip
      const hit = document.createElementNS(SVG_NS, 'rect');
      hit.setAttribute('x', (padL + slotW * idx).toFixed(1));
      hit.setAttribute('y', String(padT));
      hit.setAttribute('width', slotW.toFixed(1));
      hit.setAttribute('height', String(plotH));
      hit.setAttribute('fill', 'transparent');
      g.prepend(hit);

      g.addEventListener('pointerenter', () => {
        g.classList.add('active');
        this.#showTooltipFor(datum, idx, cx, topY, resolvedSeries);
        emit<BarChartEventDetail>(this, 'k-bar-hover', { index: idx, datum, seriesKey: null });
      });
      g.addEventListener('pointerleave', () => {
        g.classList.remove('active');
        this.#hideTooltip();
        emit<BarChartEventDetail>(this, 'k-bar-hover', { index: -1, datum: null, seriesKey: null });
      });
      g.addEventListener('click', () => {
        emit<BarChartEventDetail>(this, 'k-bar-click', { index: idx, datum, seriesKey: null });
      });

      this.#svg.append(g);

      if (idx % labelStep === 0 || idx === data.length - 1) {
        const xl = document.createElementNS(SVG_NS, 'text');
        xl.setAttribute('class', 'tick-label');
        xl.setAttribute('x', cx.toFixed(1));
        xl.setAttribute('y', String(height - 8));
        xl.setAttribute('text-anchor', 'middle');
        xl.textContent = datum.label;
        this.#svg.append(xl);
      }
    });
  }

  #renderHorizontal(
    data: readonly BarChartDatum[],
    resolvedSeries: ReadonlyArray<{ key: string; label: string; color: string }>,
    width: number,
    height: number,
  ): void {
    const padL = 92;
    const padR = 16;
    const padT = 10;
    const padB = 24;
    const plotW = Math.max(40, width - padL - padR);
    const plotH = Math.max(40, height - padT - padB);
    const maxVal = this.#computeMaxValue(data, resolvedSeries);

    // X gridlines & labels
    const ticks = 3;
    for (let i = 0; i <= ticks; i++) {
      const ratio = i / ticks;
      const x = padL + plotW * ratio;
      if (this.showGrid || i === 0) {
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('class', i === 0 ? 'axis-line' : 'grid-line');
        line.setAttribute('x1', x.toFixed(1));
        line.setAttribute('x2', x.toFixed(1));
        line.setAttribute('y1', String(padT));
        line.setAttribute('y2', String(padT + plotH));
        this.#svg.append(line);
      }

      const lbl = document.createElementNS(SVG_NS, 'text');
      lbl.setAttribute('class', 'tick-label');
      lbl.setAttribute('x', x.toFixed(1));
      lbl.setAttribute('y', String(height - 6));
      lbl.setAttribute('text-anchor', 'middle');
      lbl.textContent = this.#formatVal(Math.round(maxVal * ratio));
      this.#svg.append(lbl);
    }

    const slotH = plotH / data.length;
    data.forEach((datum, idx) => {
      const cy = padT + slotH * idx + slotH / 2;
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'bar-group');

      const yl = document.createElementNS(SVG_NS, 'text');
      yl.setAttribute('class', 'tick-label');
      yl.setAttribute('x', String(padL - 8));
      yl.setAttribute('y', (cy + 3.5).toFixed(1));
      yl.setAttribute('text-anchor', 'end');
      yl.textContent = datum.label.length > 12 ? `${datum.label.slice(0, 11)}…` : datum.label;
      this.#svg.append(yl);

      let endX = padL;
      const barH = Math.max(4, Math.min(22, slotH * 0.62));
      const y = cy - barH / 2;

      if (this.mode === 'grouped') {
        const gap = resolvedSeries.length > 1 ? 2 : 0;
        const singleH = Math.max(
          2,
          (barH - gap * (resolvedSeries.length - 1)) / resolvedSeries.length,
        );
        resolvedSeries.forEach((s, sIdx) => {
          const val = Math.max(0, Number(datum.values[s.key]) || 0);
          if (val <= 0) return;
          const w = Math.max(1, (val / maxVal) * plotW);
          if (padL + w > endX) endX = padL + w;
          g.append(this.#makeRect(padL, y + sIdx * (singleH + gap), w, singleH, s.color, s.key));
        });
      } else {
        let curX = padL;
        for (const s of resolvedSeries) {
          const val = Math.max(0, Number(datum.values[s.key]) || 0);
          if (val <= 0) continue;
          const w = Math.max(1, (val / maxVal) * plotW);
          g.append(this.#makeRect(curX, y, w, barH, s.color, s.key));
          curX += w;
        }
        endX = curX;
      }

      const hit = document.createElementNS(SVG_NS, 'rect');
      hit.setAttribute('x', String(padL));
      hit.setAttribute('y', (padT + slotH * idx).toFixed(1));
      hit.setAttribute('width', String(plotW));
      hit.setAttribute('height', slotH.toFixed(1));
      hit.setAttribute('fill', 'transparent');
      g.prepend(hit);

      g.addEventListener('pointerenter', () => {
        g.classList.add('active');
        this.#showTooltipFor(datum, idx, Math.min(width - 40, endX), y, resolvedSeries);
        emit<BarChartEventDetail>(this, 'k-bar-hover', { index: idx, datum, seriesKey: null });
      });
      g.addEventListener('pointerleave', () => {
        g.classList.remove('active');
        this.#hideTooltip();
        emit<BarChartEventDetail>(this, 'k-bar-hover', { index: -1, datum: null, seriesKey: null });
      });
      g.addEventListener('click', () => {
        emit<BarChartEventDetail>(this, 'k-bar-click', { index: idx, datum, seriesKey: null });
      });

      this.#svg.append(g);
    });
  }

  #makeRect(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    seriesKey: string,
  ): SVGRectElement {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('class', 'bar-rect');
    rect.dataset.series = seriesKey;
    rect.setAttribute('x', x.toFixed(1));
    rect.setAttribute('y', y.toFixed(1));
    rect.setAttribute('width', width.toFixed(1));
    rect.setAttribute('height', height.toFixed(1));
    rect.setAttribute('rx', '2');
    rect.setAttribute('fill', color);
    return rect;
  }
}
