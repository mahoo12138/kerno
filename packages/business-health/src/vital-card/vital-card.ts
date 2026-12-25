import { KernoElement, css, define, prop, type PropertyValues } from '@kerno/core';
import type { ElevationLevel } from '@kerno/effects/elevation';
import type { CornerKind } from '@kerno/effects/shape';
import type { KSurface } from '@kerno/effects/surface';
import { token } from '@kerno/tokens';

const vitalCardStyles = css`
  :host {
    display: block;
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

  .reading-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${token('spacing.sm')};
    margin-bottom: ${token('spacing.sm')};
  }

  .reading {
    display: flex;
    align-items: baseline;
    gap: 5px;
  }

  .value {
    font-size: 1.75rem;
    font-weight: ${token('font.weight.bold')};
    line-height: 1.1;
    font-variant-numeric: tabular-nums lining-nums;
    color: ${token('color.fg.default')};
  }

  .unit {
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
    font-weight: ${token('font.weight.medium')};
  }

  .delta {
    font-size: ${token('font.size.xs')};
    font-variant-numeric: tabular-nums;
    color: ${token('color.fg.tertiary')};
  }

  .spark {
    width: 100%;
    height: 44px;
    display: block;
    overflow: visible;
  }
`;

export type VitalStatus = 'normal' | 'elevated' | 'low' | 'warning';

const STATUS_MAP: Record<VitalStatus, { badge: string; label: string; stroke: string }> = {
  normal: {
    badge: 'success',
    label: 'Normal',
    stroke: 'var(--k-color-status-success-fg, #1f8457)',
  },
  elevated: {
    badge: 'warning',
    label: 'Elevated',
    stroke: 'var(--k-color-status-warning-fg, #b76e00)',
  },
  low: { badge: 'accent', label: 'Low', stroke: 'var(--k-color-accent-default, #2a52d9)' },
  warning: {
    badge: 'danger',
    label: 'Attention',
    stroke: 'var(--k-color-status-danger-fg, #c4314b)',
  },
};

/**
 * Vital metric card displaying a primary biometric reading in tabular numerals,
 * accessible semantic status badge, delta text, and inline SVG trend sparkline.
 *
 * @tag k-vital-card
 */
export class KVitalCard extends KernoElement {
  static override styles = vitalCardStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" reveal>
      <div class="head">
        <span part="label" class="label"></span>
        <k-badge part="status" class="status"></k-badge>
      </div>
      <div class="reading-row">
        <div class="reading">
          <span part="value" class="value"></span>
          <span part="unit" class="unit"></span>
        </div>
        <span part="delta" class="delta"></span>
      </div>
      <svg part="sparkline" class="spark" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">
        <path class="spark-area" fill="currentColor" opacity="0.12"></path>
        <path class="spark-line" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
      </svg>
    </k-surface>
  `;

  @prop({ reflect: true }) accessor label = 'Resting Heart Rate';
  @prop({ reflect: true }) accessor value = '62';
  @prop({ reflect: true }) accessor unit = 'bpm';
  @prop({ reflect: true }) accessor status: VitalStatus = 'normal';
  @prop({ attribute: 'status-label', reflect: true }) accessor statusLabel = '';
  @prop({ reflect: true }) accessor delta = '';
  @prop({ reflect: true }) accessor trend = '65,63,64,61,62,60,62';
  @prop({ reflect: true }) accessor shape: CornerKind = 'rounded';
  @prop({ reflect: true }) accessor radius = '10';
  @prop({ type: Number, reflect: true }) accessor elevation: ElevationLevel = 1;

  #surface!: KSurface;
  #labelEl!: HTMLSpanElement;
  #badgeEl!: HTMLElement;
  #valueEl!: HTMLSpanElement;
  #unitEl!: HTMLSpanElement;
  #deltaEl!: HTMLSpanElement;
  #svgEl!: SVGSVGElement;
  #areaEl!: SVGPathElement;
  #lineEl!: SVGPathElement;

  protected override setup(): void {
    this.#surface = this.renderRoot.querySelector('k-surface') as KSurface;
    this.#labelEl = this.renderRoot.querySelector('.label') as HTMLSpanElement;
    this.#badgeEl = this.renderRoot.querySelector('.status') as HTMLElement;
    this.#valueEl = this.renderRoot.querySelector('.value') as HTMLSpanElement;
    this.#unitEl = this.renderRoot.querySelector('.unit') as HTMLSpanElement;
    this.#deltaEl = this.renderRoot.querySelector('.delta') as HTMLSpanElement;
    this.#svgEl = this.renderRoot.querySelector('.spark') as SVGSVGElement;
    this.#areaEl = this.renderRoot.querySelector('.spark-area') as SVGPathElement;
    this.#lineEl = this.renderRoot.querySelector('.spark-line') as SVGPathElement;
  }

  protected override update(_changed: PropertyValues): void {
    const meta = STATUS_MAP[this.status] ?? STATUS_MAP.normal;
    this.#surface.shape = this.shape;
    this.#surface.radius = this.radius;
    this.#surface.elevation = this.elevation;

    this.#labelEl.textContent = this.label;
    this.#badgeEl.textContent = this.statusLabel || meta.label;
    this.#badgeEl.setAttribute('variant', meta.badge);
    this.#valueEl.textContent = this.value;
    this.#unitEl.textContent = this.unit;
    this.#deltaEl.textContent = this.delta;
    this.#deltaEl.hidden = !this.delta;

    const nums = this.trend
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));

    if (nums.length < 2) {
      this.#svgEl.style.display = 'none';
      return;
    }

    this.#svgEl.style.display = 'block';
    this.#svgEl.style.color = meta.stroke;

    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const span = max - min || 1;
    const pts = nums.map((n, i) => {
      const x = (i / (nums.length - 1)) * 200;
      const y = 38 - ((n - min) / span) * 32;
      return [x, y] as const;
    });

    const lineD = pts
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ');
    const areaD = `${lineD} L200,44 L0,44 Z`;
    this.#lineEl.setAttribute('d', lineD);
    this.#areaEl.setAttribute('d', areaD);
  }
}

export function defineVitalCard(): void {
  define('k-vital-card', KVitalCard);
}
