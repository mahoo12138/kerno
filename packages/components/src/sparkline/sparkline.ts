import { KernoElement, LocalizeController, emit, prop, type PropertyValues } from '@kerno/core';
import { token } from '@kerno/tokens';
import { sparklineStyles } from './sparkline.styles.js';

export interface SparklineDatum {
  /** Numeric value (determines height in `line`/`area`, or bar height in `bars`). */
  value: number;
  /** Optional per-bar color override (primarily for `variant="bars"` status strips). */
  color?: string;
  /** Accessible / tooltip title for this data point. */
  label?: string;
}

export type SparklineInput = number | SparklineDatum;
export type SparklineVariant = 'line' | 'area' | 'bars';

export interface SparklineHoverDetail {
  index: number;
  datum: SparklineDatum | null;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Compact inline SVG sparkline supporting line, area, and per-bar colored status
 * strips (such as uptime history bars) for tables and KPI cards.
 *
 * @tag k-sparkline
 *
 * @csspart svg - Outer SVG element.
 *
 * @fires k-point-hover - Fired when pointer enters or leaves a bar/point (`{ index, datum }`).
 */
export class KSparkline extends KernoElement {
  static override styles = sparklineStyles;
  static override template = /* html */ `<svg part="svg" class="svg" role="img"></svg>`;

  readonly #localize = new LocalizeController(this);

  @prop({ attribute: false }) accessor data: readonly SparklineInput[] = [];
  @prop({ reflect: true }) accessor variant: SparklineVariant = 'line';
  @prop({ type: Number, reflect: true }) accessor width = 120;
  @prop({ type: Number, reflect: true }) accessor height = 24;
  @prop({ reflect: true }) accessor color = '';
  @prop({ type: Number, attribute: 'stroke-width', reflect: true }) accessor strokeWidth = 1.75;
  @prop({ type: Number, attribute: 'bar-gap', reflect: true }) accessor barGap = 2;
  @prop({ reflect: true }) accessor label = '';

  #svg!: SVGSVGElement;

  protected override setup(): void {
    this.#svg = this.renderRoot.querySelector('.svg') as SVGSVGElement;
  }

  protected override update(_changed: PropertyValues): void {
    const width = Math.max(20, Math.floor(this.width) || 120);
    const height = Math.max(8, Math.floor(this.height) || 24);
    const strokeColor = this.color || token('color.accent.default');

    this.#svg.setAttribute('width', String(width));
    this.#svg.setAttribute('height', String(height));
    this.#svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.#svg.setAttribute('aria-label', this.label || this.#localize.term('sparkline'));
    this.#svg.innerHTML = '';

    const points: SparklineDatum[] = (this.data ?? []).map((item) =>
      typeof item === 'number' ? { value: item } : item,
    );
    if (points.length === 0) return;

    if (this.variant === 'bars') {
      const gap = Math.max(0, Number(this.barGap) || 0);
      const maxVal = Math.max(1, ...points.map((p) => Math.max(0, Number(p.value) || 0)));
      const totalGap = gap * Math.max(0, points.length - 1);
      const barW = Math.max(2, (width - totalGap) / points.length);

      points.forEach((pt, idx) => {
        const val = Math.max(0, Number(pt.value) || 0);
        const h = Math.max(2, (val / maxVal) * height);
        const x = idx * (barW + gap);
        const y = height - h;

        const rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('class', 'bar');
        rect.setAttribute('x', x.toFixed(1));
        rect.setAttribute('y', y.toFixed(1));
        rect.setAttribute('width', barW.toFixed(1));
        rect.setAttribute('height', h.toFixed(1));
        rect.setAttribute('rx', '1.5');
        rect.setAttribute('fill', pt.color || strokeColor);
        rect.setAttribute('opacity', '0.9');

        if (pt.label) {
          const title = document.createElementNS(SVG_NS, 'title');
          title.textContent = pt.label;
          rect.append(title);
        }

        rect.addEventListener('pointerenter', () => {
          emit<SparklineHoverDetail>(this, 'k-point-hover', { index: idx, datum: pt });
        });
        rect.addEventListener('pointerleave', () => {
          emit<SparklineHoverDetail>(this, 'k-point-hover', { index: -1, datum: null });
        });

        this.#svg.append(rect);
      });
      return;
    }

    // Line / Area sparkline
    const pad = Math.max(1.5, this.strokeWidth);
    const values = points.map((p) => Number(p.value) || 0);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const innerW = Math.max(1, width - pad * 2);
    const innerH = Math.max(1, height - pad * 2);

    const coords = values.map((v, idx) => {
      const x = points.length === 1 ? width / 2 : pad + (idx / (points.length - 1)) * innerW;
      const y = pad + innerH - ((v - min) / span) * innerH;
      return { x, y };
    });

    const dLine = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');

    if (this.variant === 'area' && coords.length > 1) {
      const first = coords[0]!;
      const last = coords[coords.length - 1]!;
      const dArea = `${dLine} L${last.x.toFixed(1)},${height} L${first.x.toFixed(1)},${height} Z`;
      const area = document.createElementNS(SVG_NS, 'path');
      area.setAttribute('class', 'area');
      area.setAttribute('d', dArea);
      area.setAttribute('fill', strokeColor);
      this.#svg.append(area);
    }

    const line = document.createElementNS(SVG_NS, 'path');
    line.setAttribute('class', 'line');
    line.setAttribute('d', dLine);
    line.setAttribute('stroke', strokeColor);
    line.setAttribute('stroke-width', String(this.strokeWidth || 1.75));
    this.#svg.append(line);
  }
}
