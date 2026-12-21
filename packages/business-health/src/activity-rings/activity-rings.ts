import { KernoElement, css, define, emit, prop, type PropertyValues } from '@kerno/core';
import '@kerno/effects/surface/define';
import { token } from '@kerno/tokens';

export interface ActivityRingItem {
  label: string;
  value: number;
  goal: number;
  unit?: string;
  color?: string;
}

const DEFAULT_RINGS: ActivityRingItem[] = [
  { label: 'Move', value: 460, goal: 550, unit: 'kcal', color: '#e5484d' },
  { label: 'Exercise', value: 28, goal: 30, unit: 'min', color: '#1f8457' },
  { label: 'Stand', value: 10, goal: 12, unit: 'hrs', color: '#2a52d9' },
];

const activityRingsStyles = css`
  :host {
    display: block;
  }

  .surface {
    --k-surface-padding: ${token('spacing.lg')};
    width: 100%;
    box-sizing: border-box;
  }

  .wrap {
    display: flex;
    align-items: center;
    gap: ${token('spacing.xl')};
    flex-wrap: wrap;
  }

  .ring-box {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  svg {
    display: block;
    transform: rotate(-90deg);
  }

  .ring-arc {
    transition: stroke-dashoffset 280ms cubic-bezier(0.1, 0.9, 0.2, 1), opacity 140ms ease;
    cursor: pointer;
  }

  .center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    text-align: center;
  }

  .center-pct {
    font-size: 1.15rem;
    font-weight: ${token('font.weight.bold')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.default')};
  }

  .center-sub {
    font-size: 11px;
    color: ${token('color.fg.tertiary')};
  }

  .legend {
    flex: 1;
    min-width: 160px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .legend-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    padding: 6px 8px;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 120ms ease;
  }

  .legend-row:hover,
  .legend-row.active {
    background: ${token('color.bg.layerAlt')};
  }

  .legend-left {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: ${token('font.size.sm')};
    color: ${token('color.fg.default')};
    font-weight: ${token('font.weight.medium')};
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  .legend-val {
    font-size: ${token('font.size.xs')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.secondary')};
  }
`;

/**
 * Concentric multi-goal activity rings with interactive legend highlighting.
 *
 * @tag k-activity-rings
 * @fires k-ring-select - Dispatched when a ring or legend item is clicked.
 */
export class KActivityRings extends KernoElement {
  static override styles = activityRingsStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" shape="rounded" radius="12" elevation="1" reveal>
      <div class="wrap">
        <div class="ring-box">
          <svg part="svg" class="svg"></svg>
          <div class="center">
            <span class="center-pct"></span>
            <span class="center-sub">Daily Goal</span>
          </div>
        </div>
        <div part="legend" class="legend"></div>
      </div>
    </k-surface>
  `;

  @prop({ type: Number, reflect: true }) accessor size = 148;
  @prop({ attribute: 'show-legend', type: Boolean, reflect: true }) accessor showLegend = true;
  @prop({ attribute: false }) accessor rings: ActivityRingItem[] = DEFAULT_RINGS;

  #svg!: SVGSVGElement;
  #centerPct!: HTMLSpanElement;
  #centerSub!: HTMLSpanElement;
  #legend!: HTMLDivElement;
  #activeIndex = -1;

  protected override setup(): void {
    this.#svg = this.renderRoot.querySelector('.svg') as SVGSVGElement;
    this.#centerPct = this.renderRoot.querySelector('.center-pct') as HTMLSpanElement;
    this.#centerSub = this.renderRoot.querySelector('.center-sub') as HTMLSpanElement;
    this.#legend = this.renderRoot.querySelector('.legend') as HTMLDivElement;
  }

  protected override update(_changed: PropertyValues): void {
    const items = this.rings?.length ? this.rings : DEFAULT_RINGS;
    const sz = Math.max(96, this.size);
    const cx = sz / 2;
    const strokeW = Math.max(8, Math.round(sz * 0.075));
    const gap = strokeW + 4;

    this.#svg.setAttribute('width', String(sz));
    this.#svg.setAttribute('height', String(sz));
    this.#svg.setAttribute('viewBox', `0 0 ${sz} ${sz}`);

    const avgPct = Math.round(
      (items.reduce((acc, item) => acc + Math.min(1, item.goal > 0 ? item.value / item.goal : 0), 0) /
        items.length) *
        100,
    );
    this.#centerPct.textContent = `${avgPct}%`;
    this.#centerSub.textContent = 'Daily Goal';

    const svgParts: string[] = [];
    items.forEach((item, idx) => {
      const r = cx - strokeW / 2 - idx * gap;
      if (r <= 12) return;
      const c = 2 * Math.PI * r;
      const pct = Math.min(1, Math.max(0, item.goal > 0 ? item.value / item.goal : 0));
      const offset = c * (1 - pct);
      const color = item.color ?? '#2a52d9';
      svgParts.push(
        `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-opacity="0.16" stroke-width="${strokeW}" />`,
        `<circle class="ring-arc" data-idx="${idx}" cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />`,
      );
    });
    this.#svg.innerHTML = svgParts.join('');

    this.#legend.hidden = !this.showLegend;
    this.#legend.innerHTML = items
      .map((item, idx) => {
        const pct = Math.round((item.goal > 0 ? item.value / item.goal : 0) * 100);
        return `
          <div class="legend-row" data-idx="${idx}">
            <span class="legend-left">
              <span class="dot" style="background:${item.color ?? '#2a52d9'}"></span>
              <span>${item.label}</span>
            </span>
            <span class="legend-val">${item.value}/${item.goal}${item.unit ? ` ${item.unit}` : ''} · ${pct}%</span>
          </div>`;
      })
      .join('');

    const setHighlight = (idx: number): void => {
      this.#activeIndex = idx;
      this.#svg.querySelectorAll<SVGCircleElement>('.ring-arc').forEach((el) => {
        const i = Number(el.dataset.idx);
        el.style.opacity = idx === -1 || i === idx ? '1' : '0.32';
      });
      this.#legend.querySelectorAll<HTMLElement>('.legend-row').forEach((el) => {
        el.classList.toggle('active', Number(el.dataset.idx) === idx);
      });
      if (idx >= 0 && items[idx]) {
        const it = items[idx];
        const pct = Math.round((it.goal > 0 ? it.value / it.goal : 0) * 100);
        this.#centerPct.textContent = `${pct}%`;
        this.#centerSub.textContent = it.label;
      } else {
        this.#centerPct.textContent = `${avgPct}%`;
        this.#centerSub.textContent = 'Daily Goal';
      }
    };

    this.renderRoot.querySelectorAll<HTMLElement | SVGCircleElement>('[data-idx]').forEach((el) => {
      const idx = Number(el.dataset.idx);
      el.addEventListener('mouseenter', () => setHighlight(idx));
      el.addEventListener('mouseleave', () => setHighlight(-1));
      el.addEventListener('click', () => {
        if (items[idx]) emit(this, 'k-ring-select', { index: idx, ring: items[idx] });
      });
    });

    if (this.#activeIndex >= 0) setHighlight(this.#activeIndex);
  }
}

export function defineActivityRings(): void {
  define('k-activity-rings', KActivityRings);
}
