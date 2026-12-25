import { KernoElement, css, define, prop, type PropertyValues } from '@kerno/core';
import { token } from '@kerno/tokens';

const STAGE_DEFS = [
  { key: 'awake', label: 'Awake', color: '#f59e0b' },
  { key: 'rem', label: 'REM', color: '#5f8cff' },
  { key: 'light', label: 'Light', color: '#2a52d9' },
  { key: 'deep', label: 'Deep', color: '#1b2f6b' },
] as const;

const sleepStageBarStyles = css`
  :host {
    display: block;
    width: 100%;
  }

  .surface {
    --k-surface-padding: ${token('spacing.lg')};
    width: 100%;
    box-sizing: border-box;
  }

  .head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    flex-wrap: wrap;
    margin-bottom: ${token('spacing.md')};
  }

  .total {
    font-size: 1.5rem;
    font-weight: ${token('font.weight.bold')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.default')};
  }

  .time-range {
    font-size: ${token('font.size.xs')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.tertiary')};
    margin-left: 8px;
  }

  .bar {
    display: flex;
    height: 16px;
    border-radius: 6px;
    overflow: hidden;
    gap: 2px;
    margin-bottom: ${token('spacing.md')};
    background: ${token('color.bg.layerAlt')};
  }

  .seg {
    height: 100%;
    transition:
      opacity 120ms ease,
      transform 120ms ease;
    cursor: pointer;
    min-width: 4px;
  }

  .seg:hover {
    opacity: 0.85;
  }

  .legend {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: ${token('spacing.sm')};
  }

  @media (max-width: 560px) {
    .legend {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .stage-card {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 6px;
    background: ${token('color.bg.layerAlt')};
  }

  .stage-head {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: ${token('color.fg.secondary')};
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  .stage-val {
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.semibold')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.default')};
  }
`;

function formatMins(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h === 0) return `${rem}m`;
  return `${h}h ${rem}m`;
}

/**
 * Proportional 4-stage sleep architecture bar (Awake / REM / Light / Deep)
 * with total duration, bedtime/wake-time range, and optional sleep score.
 *
 * @tag k-sleep-stage-bar
 */
export class KSleepStageBar extends KernoElement {
  static override styles = sleepStageBarStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" shape="rounded" radius="10" elevation="1" reveal>
      <div class="head">
        <div>
          <span part="total" class="total"></span>
          <span part="time-range" class="time-range"></span>
        </div>
        <k-badge part="score" class="score" variant="accent"></k-badge>
      </div>
      <div part="bar" class="bar" role="img"></div>
      <div part="legend" class="legend"></div>
    </k-surface>
  `;

  @prop({ type: Number, reflect: true }) accessor awake = 24;
  @prop({ type: Number, reflect: true }) accessor rem = 105;
  @prop({ type: Number, reflect: true }) accessor light = 245;
  @prop({ type: Number, reflect: true }) accessor deep = 96;
  @prop({ reflect: true }) accessor bedtime = '23:15';
  @prop({ attribute: 'wake-time', reflect: true }) accessor wakeTime = '07:05';
  @prop({ type: Number, reflect: true }) accessor score = 88;

  #totalEl!: HTMLSpanElement;
  #rangeEl!: HTMLSpanElement;
  #scoreEl!: HTMLElement;
  #barEl!: HTMLDivElement;
  #legendEl!: HTMLDivElement;
  #segEls: HTMLDivElement[] = [];
  #valEls: HTMLDivElement[] = [];

  protected override setup(): void {
    this.#totalEl = this.renderRoot.querySelector('.total') as HTMLSpanElement;
    this.#rangeEl = this.renderRoot.querySelector('.time-range') as HTMLSpanElement;
    this.#scoreEl = this.renderRoot.querySelector('.score') as HTMLElement;
    this.#barEl = this.renderRoot.querySelector('.bar') as HTMLDivElement;
    this.#legendEl = this.renderRoot.querySelector('.legend') as HTMLDivElement;

    const barFrag = document.createDocumentFragment();
    const legendFrag = document.createDocumentFragment();

    for (const def of STAGE_DEFS) {
      const seg = document.createElement('div');
      seg.className = 'seg';
      seg.style.background = def.color;
      this.#segEls.push(seg);
      barFrag.append(seg);

      const card = document.createElement('div');
      card.className = 'stage-card';
      const head = document.createElement('div');
      head.className = 'stage-head';
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = def.color;
      const lbl = document.createElement('span');
      lbl.textContent = def.label;
      head.append(dot, lbl);

      const val = document.createElement('div');
      val.className = 'stage-val';
      card.append(head, val);
      this.#valEls.push(val);
      legendFrag.append(card);
    }

    this.#barEl.append(barFrag);
    this.#legendEl.append(legendFrag);
  }

  protected override update(_changed: PropertyValues): void {
    const minsList = [
      Math.max(0, this.awake),
      Math.max(0, this.rem),
      Math.max(0, this.light),
      Math.max(0, this.deep),
    ];
    const total = minsList.reduce((s, m) => s + m, 0) || 1;
    const asleep = minsList[1]! + minsList[2]! + minsList[3]!;

    this.#totalEl.textContent = formatMins(asleep);
    this.#rangeEl.textContent =
      this.bedtime && this.wakeTime ? `${this.bedtime} – ${this.wakeTime}` : '';

    this.#scoreEl.hidden = !(this.score > 0);
    this.#scoreEl.textContent = `Score ${this.score}`;

    this.#barEl.setAttribute(
      'aria-label',
      `Sleep duration ${formatMins(asleep)}: Awake ${this.awake}m, REM ${this.rem}m, Light ${this.light}m, Deep ${this.deep}m`,
    );

    for (let i = 0; i < STAGE_DEFS.length; i++) {
      const def = STAGE_DEFS[i]!;
      const mins = minsList[i]!;
      const pct = (mins / total) * 100;
      const seg = this.#segEls[i]!;
      seg.hidden = mins <= 0;
      seg.style.flex = pct.toFixed(2);
      seg.title = `${def.label}: ${formatMins(mins)} (${Math.round(pct)}%)`;
      this.#valEls[i]!.textContent = `${formatMins(mins)} · ${Math.round(pct)}%`;
    }
  }
}

export function defineSleepStageBar(): void {
  define('k-sleep-stage-bar', KSleepStageBar);
}
