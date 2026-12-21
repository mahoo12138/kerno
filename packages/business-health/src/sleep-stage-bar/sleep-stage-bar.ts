import { KernoElement, css, define, prop, type PropertyValues } from '@kerno/core';
import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { token } from '@kerno/tokens';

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
    transition: opacity 120ms ease, transform 120ms ease;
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

  protected override setup(): void {
    this.#totalEl = this.renderRoot.querySelector('.total') as HTMLSpanElement;
    this.#rangeEl = this.renderRoot.querySelector('.time-range') as HTMLSpanElement;
    this.#scoreEl = this.renderRoot.querySelector('.score') as HTMLElement;
    this.#barEl = this.renderRoot.querySelector('.bar') as HTMLDivElement;
    this.#legendEl = this.renderRoot.querySelector('.legend') as HTMLDivElement;
  }

  protected override update(_changed: PropertyValues): void {
    const stages = [
      { key: 'awake', label: 'Awake', mins: Math.max(0, this.awake), color: '#f59e0b' },
      { key: 'rem', label: 'REM', mins: Math.max(0, this.rem), color: '#5f8cff' },
      { key: 'light', label: 'Light', mins: Math.max(0, this.light), color: '#2a52d9' },
      { key: 'deep', label: 'Deep', mins: Math.max(0, this.deep), color: '#1b2f6b' },
    ];
    const total = stages.reduce((s, st) => s + st.mins, 0) || 1;
    const asleep = Math.max(0, this.rem) + Math.max(0, this.light) + Math.max(0, this.deep);

    this.#totalEl.textContent = formatMins(asleep);
    this.#rangeEl.textContent =
      this.bedtime && this.wakeTime ? `${this.bedtime} – ${this.wakeTime}` : '';

    this.#scoreEl.hidden = !(this.score > 0);
    this.#scoreEl.textContent = `Score ${this.score}`;

    this.#barEl.setAttribute(
      'aria-label',
      `Sleep duration ${formatMins(asleep)}: Awake ${this.awake}m, REM ${this.rem}m, Light ${this.light}m, Deep ${this.deep}m`,
    );

    this.#barEl.innerHTML = stages
      .filter((s) => s.mins > 0)
      .map((s) => {
        const pct = (s.mins / total) * 100;
        return `<div class="seg" style="flex:${pct.toFixed(2)};background:${s.color}" title="${s.label}: ${formatMins(s.mins)} (${Math.round(pct)}%)"></div>`;
      })
      .join('');

    this.#legendEl.innerHTML = stages
      .map((s) => {
        const pct = Math.round((s.mins / total) * 100);
        return `
          <div class="stage-card">
            <div class="stage-head"><span class="dot" style="background:${s.color}"></span><span>${s.label}</span></div>
            <div class="stage-val">${formatMins(s.mins)} · ${pct}%</div>
          </div>`;
      })
      .join('');
  }
}

export function defineSleepStageBar(): void {
  define('k-sleep-stage-bar', KSleepStageBar);
}
