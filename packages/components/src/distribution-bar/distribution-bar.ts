import { KernoElement, LocalizeController, emit, prop, type PropertyValues } from '@kerno/core';
import { token } from '@kerno/tokens';
import { distributionBarStyles } from './distribution-bar.styles.js';

export interface DistributionSegment {
  /** Optional stable identifier. */
  key?: string;
  /** Human-readable segment label. */
  label: string;
  /** Non-negative numeric value. */
  value: number;
  /** Optional CSS color string (defaults to Kerno semantic palette). */
  color?: string;
}

export interface DistributionSegmentEventDetail {
  index: number;
  segment: DistributionSegment | null;
}

const DEFAULT_PALETTE = [
  token('color.status.success.solid'),
  token('color.accent.default'),
  token('color.status.warning.solid'),
  token('color.status.danger.solid'),
  token('color.status.info.solid'),
];

/**
 * Horizontal segmented distribution bar with synchronized interactive legend
 * for status-code breakdowns, quota usage, and proportional metrics.
 *
 * @tag k-distribution-bar
 *
 * @csspart track - Outer horizontal bar container.
 * @csspart legend - Synchronized legend list below the bar.
 *
 * @fires k-segment-hover - Fired when pointer enters or leaves a segment or legend item (`{ index, segment }`).
 * @fires k-segment-click - Fired when a segment or legend item is clicked (`{ index, segment }`).
 */
export class KDistributionBar extends KernoElement {
  static override styles = distributionBarStyles;
  static override template = /* html */ `
    <div part="track" class="track" role="img"></div>
    <div part="legend" class="legend"></div>
  `;

  readonly #localize = new LocalizeController(this);

  @prop({ attribute: false }) accessor segments: readonly DistributionSegment[] = [];
  @prop({ type: Number, reflect: true }) accessor height = 10;
  @prop({ type: Boolean, attribute: 'show-legend', reflect: true }) accessor showLegend = true;
  @prop({ type: Boolean, attribute: 'show-percent', reflect: true }) accessor showPercent = true;
  @prop({ reflect: true }) accessor label = '';
  @prop({ attribute: false }) accessor valueFormatter: ((value: number) => string) | null = null;

  #track!: HTMLElement;
  #legend!: HTMLElement;
  #activeIndex = -1;

  protected override setup(): void {
    this.#track = this.renderRoot.querySelector('.track') as HTMLElement;
    this.#legend = this.renderRoot.querySelector('.legend') as HTMLElement;
  }

  #setHighlight(index: number): void {
    this.#activeIndex = index;
    const segEls = this.#track.querySelectorAll<HTMLElement>('.segment');
    for (const el of segEls) {
      const idx = Number(el.dataset.index);
      el.classList.toggle('active', index === idx);
      el.classList.toggle('dimmed', index !== -1 && index !== idx);
    }
    const legEls = this.#legend.querySelectorAll<HTMLElement>('.legend-item');
    for (const el of legEls) {
      const idx = Number(el.dataset.index);
      el.classList.toggle('dimmed', index !== -1 && index !== idx);
    }
  }

  protected override update(_changed: PropertyValues): void {
    const segments = this.segments ?? [];
    const height = Math.max(4, Math.floor(this.height) || 10);
    const total = segments.reduce((acc, s) => acc + Math.max(0, Number(s.value) || 0), 0);

    this.#track.style.height = `${height}px`;
    this.#track.setAttribute('aria-label', this.label || this.#localize.term('distributionBar'));
    this.#track.innerHTML = '';

    this.#legend.innerHTML = '';
    this.#legend.hidden = !this.showLegend || segments.length === 0;

    segments.forEach((seg, idx) => {
      const val = Math.max(0, Number(seg.value) || 0);
      const pct = total > 0 ? (val / total) * 100 : 0;
      const color = seg.color || DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length]!;
      const formattedVal = this.valueFormatter ? this.valueFormatter(val) : val.toLocaleString();

      if (pct > 0) {
        const bar = document.createElement('div');
        bar.className = 'segment';
        bar.dataset.index = String(idx);
        bar.style.width = `${pct.toFixed(2)}%`;
        bar.style.background = color;
        bar.title = `${seg.label}: ${formattedVal} (${pct.toFixed(1)}%)`;
        bar.addEventListener('pointerenter', () => {
          this.#setHighlight(idx);
          emit<DistributionSegmentEventDetail>(this, 'k-segment-hover', {
            index: idx,
            segment: seg,
          });
        });
        bar.addEventListener('pointerleave', () => {
          this.#setHighlight(-1);
          emit<DistributionSegmentEventDetail>(this, 'k-segment-hover', {
            index: -1,
            segment: null,
          });
        });
        bar.addEventListener('click', () => {
          emit<DistributionSegmentEventDetail>(this, 'k-segment-click', {
            index: idx,
            segment: seg,
          });
        });
        this.#track.append(bar);
      }

      if (this.showLegend) {
        const item = document.createElement('span');
        item.className = 'legend-item';
        item.dataset.index = String(idx);

        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.style.background = color;

        const lbl = document.createElement('span');
        lbl.textContent = seg.label;

        const valEl = document.createElement('span');
        valEl.className = 'val';
        valEl.textContent = formattedVal;

        item.append(dot, lbl, valEl);

        if (this.showPercent) {
          const pctEl = document.createElement('span');
          pctEl.className = 'pct';
          pctEl.textContent = `(${pct.toFixed(1)}%)`;
          item.append(pctEl);
        }

        item.addEventListener('pointerenter', () => {
          this.#setHighlight(idx);
          emit<DistributionSegmentEventDetail>(this, 'k-segment-hover', {
            index: idx,
            segment: seg,
          });
        });
        item.addEventListener('pointerleave', () => {
          this.#setHighlight(-1);
          emit<DistributionSegmentEventDetail>(this, 'k-segment-hover', {
            index: -1,
            segment: null,
          });
        });
        item.addEventListener('click', () => {
          emit<DistributionSegmentEventDetail>(this, 'k-segment-click', {
            index: idx,
            segment: seg,
          });
        });

        this.#legend.append(item);
      }
    });

    if (this.#activeIndex >= segments.length) {
      this.#activeIndex = -1;
    }
  }
}
