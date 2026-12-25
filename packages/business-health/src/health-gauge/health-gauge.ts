import { KernoElement, css, define, prop, type PropertyValues } from '@kerno/core';
import { token } from '@kerno/tokens';

const healthGaugeStyles = css`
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
    align-items: center;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    margin-bottom: ${token('spacing.sm')};
  }

  .label {
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.medium')};
    color: ${token('color.fg.secondary')};
  }

  .reading {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: ${token('spacing.md')};
  }

  .val {
    font-size: 1.6rem;
    font-weight: ${token('font.weight.bold')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.default')};
  }

  .unit {
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
  }

  .track-wrap {
    position: relative;
    padding: 8px 0 6px;
  }

  .track {
    display: flex;
    height: 10px;
    border-radius: 999px;
    overflow: hidden;
    gap: 2px;
  }

  .zone-low {
    background: var(--k-color-accent-default, #2a52d9);
    opacity: 0.45;
  }

  .zone-opt {
    background: var(--k-color-status-success-fg, #1f8457);
  }

  .zone-high {
    background: var(--k-color-status-danger-fg, #c4314b);
    opacity: 0.78;
  }

  .marker-rail {
    position: absolute;
    top: 2px;
    left: 0;
    width: 100%;
    height: 22px;
    pointer-events: none;
    will-change: transform;
    transition: transform ${token('motion.duration.normal')} ${token('motion.easing.decelerate')};
  }

  .marker {
    width: 4px;
    height: 22px;
    border-radius: 999px;
    background: ${token('color.fg.default')};
    box-shadow: 0 0 0 2px ${token('color.bg.layer')};
    transform: translateX(-50%);
  }

  .ticks {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.tertiary')};
    margin-top: 6px;
  }
`;

/**
 * 3-zone clinical / biometric range gauge (Low / Optimal / High) with
 * positioned marker needle and accessible status badge.
 *
 * @tag k-health-gauge
 */
export class KHealthGauge extends KernoElement {
  static override styles = healthGaugeStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" shape="rounded" radius="10" elevation="1" reveal>
      <div class="head">
        <span part="label" class="label"></span>
        <k-badge part="status" class="status"></k-badge>
      </div>
      <div class="reading">
        <span part="value" class="val"></span>
        <span part="unit" class="unit"></span>
      </div>
      <div class="track-wrap">
        <div class="track" role="meter">
          <div class="zone-low"></div>
          <div class="zone-opt"></div>
          <div class="zone-high"></div>
        </div>
        <div class="marker-rail"><div part="marker" class="marker"></div></div>
      </div>
      <div class="ticks">
        <span class="t-min"></span>
        <span class="t-opt"></span>
        <span class="t-max"></span>
      </div>
    </k-surface>
  `;

  @prop({ reflect: true }) accessor label = 'Fasting Glucose';
  @prop({ type: Number, reflect: true }) accessor value = 5.1;
  @prop({ reflect: true }) accessor unit = 'mmol/L';
  @prop({ type: Number, reflect: true }) accessor min = 2.5;
  @prop({ type: Number, reflect: true }) accessor max = 9.5;
  @prop({ type: Number, reflect: true }) accessor low = 3.9;
  @prop({ type: Number, reflect: true }) accessor high = 6.1;

  #labelEl!: HTMLSpanElement;
  #statusEl!: HTMLElement;
  #valEl!: HTMLSpanElement;
  #unitEl!: HTMLSpanElement;
  #trackEl!: HTMLDivElement;
  #zoneLow!: HTMLDivElement;
  #zoneOpt!: HTMLDivElement;
  #zoneHigh!: HTMLDivElement;
  #markerRailEl!: HTMLDivElement;
  #tMin!: HTMLSpanElement;
  #tOpt!: HTMLSpanElement;
  #tMax!: HTMLSpanElement;

  protected override setup(): void {
    this.#labelEl = this.renderRoot.querySelector('.label') as HTMLSpanElement;
    this.#statusEl = this.renderRoot.querySelector('.status') as HTMLElement;
    this.#valEl = this.renderRoot.querySelector('.val') as HTMLSpanElement;
    this.#unitEl = this.renderRoot.querySelector('.unit') as HTMLSpanElement;
    this.#trackEl = this.renderRoot.querySelector('.track') as HTMLDivElement;
    this.#zoneLow = this.renderRoot.querySelector('.zone-low') as HTMLDivElement;
    this.#zoneOpt = this.renderRoot.querySelector('.zone-opt') as HTMLDivElement;
    this.#zoneHigh = this.renderRoot.querySelector('.zone-high') as HTMLDivElement;
    this.#markerRailEl = this.renderRoot.querySelector('.marker-rail') as HTMLDivElement;
    this.#tMin = this.renderRoot.querySelector('.t-min') as HTMLSpanElement;
    this.#tOpt = this.renderRoot.querySelector('.t-opt') as HTMLSpanElement;
    this.#tMax = this.renderRoot.querySelector('.t-max') as HTMLSpanElement;
  }

  protected override update(_changed: PropertyValues): void {
    const span = Math.max(0.001, this.max - this.min);
    const lowPct = Math.max(0, Math.min(100, ((this.low - this.min) / span) * 100));
    const highPct = Math.max(lowPct, Math.min(100, ((this.high - this.min) / span) * 100));
    const valPct = Math.max(0, Math.min(100, ((this.value - this.min) / span) * 100));

    this.#zoneLow.style.flex = String(lowPct);
    this.#zoneOpt.style.flex = String(Math.max(1, highPct - lowPct));
    this.#zoneHigh.style.flex = String(Math.max(0, 100 - highPct));
    this.#markerRailEl.style.transform = `translate3d(${valPct.toFixed(2)}%, 0, 0)`;

    let statusText = 'Optimal';
    let badgeVariant = 'success';
    if (this.value < this.low) {
      statusText = 'Below Range';
      badgeVariant = 'accent';
    } else if (this.value > this.high) {
      statusText = 'Above Range';
      badgeVariant = 'danger';
    }

    this.#labelEl.textContent = this.label;
    this.#statusEl.textContent = statusText;
    this.#statusEl.setAttribute('variant', badgeVariant);
    this.#valEl.textContent = String(this.value);
    this.#unitEl.textContent = this.unit;

    this.#trackEl.setAttribute('aria-valuemin', String(this.min));
    this.#trackEl.setAttribute('aria-valuemax', String(this.max));
    this.#trackEl.setAttribute('aria-valuenow', String(this.value));
    this.#trackEl.setAttribute(
      'aria-label',
      `${this.label}: ${this.value} ${this.unit} (${statusText})`,
    );

    this.#tMin.textContent = String(this.min);
    this.#tOpt.textContent = `Ideal ${this.low}–${this.high}`;
    this.#tMax.textContent = String(this.max);
  }
}

export function defineHealthGauge(): void {
  define('k-health-gauge', KHealthGauge);
}
