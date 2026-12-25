import { KernoElement, css, define, emit, prop, type PropertyValues } from '@kerno/core';
import { token } from '@kerno/tokens';

const SVG_NS = 'http://www.w3.org/2000/svg';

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
    transition:
      stroke-dashoffset ${token('motion.duration.normal')} ${token('motion.easing.decelerate')},
      opacity ${token('motion.duration.fast')} ${token('motion.easing.standard')};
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
  #arcs: SVGCircleElement[] = [];
  #legendRows: HTMLDivElement[] = [];
  #resolvedItems: ActivityRingItem[] = DEFAULT_RINGS;
  #avgPct = 0;
  #activeIndex = -1;

  protected override setup(): void {
    this.#svg = this.renderRoot.querySelector('.svg') as SVGSVGElement;
    this.#centerPct = this.renderRoot.querySelector('.center-pct') as HTMLSpanElement;
    this.#centerSub = this.renderRoot.querySelector('.center-sub') as HTMLSpanElement;
    this.#legend = this.renderRoot.querySelector('.legend') as HTMLDivElement;

    const findIdx = (target: EventTarget | null): number => {
      if (!(target instanceof Element)) return -1;
      const match = target.closest<HTMLElement | SVGElement>('[data-idx]');
      if (!match) return -1;
      const idx = Number(match.dataset.idx);
      return Number.isInteger(idx) && idx >= 0 ? idx : -1;
    };

    const bindDelegated = (container: Element): void => {
      container.addEventListener('pointerover', (e) => {
        const idx = findIdx(e.target);
        if (idx !== -1 && idx !== this.#activeIndex) this.#setHighlight(idx);
      });
      container.addEventListener('pointerleave', () => {
        if (this.#activeIndex !== -1) this.#setHighlight(-1);
      });
      container.addEventListener('click', (e) => {
        const idx = findIdx(e.target);
        const item = idx >= 0 ? this.#resolvedItems[idx] : undefined;
        if (item) emit(this, 'k-ring-select', { index: idx, ring: item });
      });
    };

    bindDelegated(this.#svg);
    bindDelegated(this.#legend);
  }

  #setHighlight(idx: number): void {
    this.#activeIndex = idx;
    for (let i = 0; i < this.#arcs.length; i++) {
      const arc = this.#arcs[i]!;
      const ringIdx = Number(arc.dataset.idx);
      arc.style.opacity = idx === -1 || ringIdx === idx ? '1' : '0.32';
    }
    for (let i = 0; i < this.#legendRows.length; i++) {
      this.#legendRows[i]!.classList.toggle('active', i === idx);
    }
    const activeItem = idx >= 0 ? this.#resolvedItems[idx] : undefined;
    if (activeItem) {
      const pct = Math.round((activeItem.goal > 0 ? activeItem.value / activeItem.goal : 0) * 100);
      this.#centerPct.textContent = `${pct}%`;
      this.#centerSub.textContent = activeItem.label;
    } else {
      this.#centerPct.textContent = `${this.#avgPct}%`;
      this.#centerSub.textContent = 'Daily Goal';
    }
  }

  protected override update(_changed: PropertyValues): void {
    const items = this.rings?.length ? this.rings : DEFAULT_RINGS;
    this.#resolvedItems = items;
    const sz = Math.max(96, this.size);
    const cx = sz / 2;
    const strokeW = Math.max(8, Math.round(sz * 0.075));
    const gap = strokeW + 4;

    this.#svg.setAttribute('width', String(sz));
    this.#svg.setAttribute('height', String(sz));
    this.#svg.setAttribute('viewBox', `0 0 ${sz} ${sz}`);

    this.#avgPct = Math.round(
      (items.reduce(
        (acc, item) => acc + Math.min(1, item.goal > 0 ? item.value / item.goal : 0),
        0,
      ) /
        items.length) *
        100,
    );

    const svgFrag = document.createDocumentFragment();
    const arcs: SVGCircleElement[] = [];
    items.forEach((item, idx) => {
      const r = cx - strokeW / 2 - idx * gap;
      if (r <= 12) return;
      const c = 2 * Math.PI * r;
      const pct = Math.min(1, Math.max(0, item.goal > 0 ? item.value / item.goal : 0));
      const offset = c * (1 - pct);
      const color = item.color ?? 'var(--k-color-accent-default, #2a52d9)';

      const track = document.createElementNS(SVG_NS, 'circle');
      track.setAttribute('cx', String(cx));
      track.setAttribute('cy', String(cx));
      track.setAttribute('r', String(r));
      track.setAttribute('fill', 'none');
      track.setAttribute('stroke', color);
      track.setAttribute('stroke-opacity', '0.16');
      track.setAttribute('stroke-width', String(strokeW));

      const arc = document.createElementNS(SVG_NS, 'circle');
      arc.setAttribute('class', 'ring-arc');
      arc.dataset.idx = String(idx);
      arc.setAttribute('cx', String(cx));
      arc.setAttribute('cy', String(cx));
      arc.setAttribute('r', String(r));
      arc.setAttribute('fill', 'none');
      arc.setAttribute('stroke', color);
      arc.setAttribute('stroke-width', String(strokeW));
      arc.setAttribute('stroke-linecap', 'round');
      arc.setAttribute('stroke-dasharray', c.toFixed(2));
      arc.setAttribute('stroke-dashoffset', offset.toFixed(2));

      arcs.push(arc);
      svgFrag.append(track, arc);
    });
    this.#arcs = arcs;
    this.#svg.replaceChildren(svgFrag);

    this.#legend.hidden = !this.showLegend;
    const legendFrag = document.createDocumentFragment();
    const rows: HTMLDivElement[] = [];
    items.forEach((item, idx) => {
      const pct = Math.round((item.goal > 0 ? item.value / item.goal : 0) * 100);
      const row = document.createElement('div');
      row.className = 'legend-row';
      row.dataset.idx = String(idx);

      const left = document.createElement('span');
      left.className = 'legend-left';

      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = item.color ?? 'var(--k-color-accent-default, #2a52d9)';

      const lbl = document.createElement('span');
      lbl.textContent = item.label;
      left.append(dot, lbl);

      const val = document.createElement('span');
      val.className = 'legend-val';
      val.textContent = `${item.value}/${item.goal}${item.unit ? ` ${item.unit}` : ''} · ${pct}%`;

      row.append(left, val);
      rows.push(row);
      legendFrag.append(row);
    });
    this.#legendRows = rows;
    this.#legend.replaceChildren(legendFrag);

    this.#setHighlight(this.#activeIndex < items.length ? this.#activeIndex : -1);
  }
}

export function defineActivityRings(): void {
  define('k-activity-rings', KActivityRings);
}
