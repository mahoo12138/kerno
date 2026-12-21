import { KernoElement, css, define, emit, prop, type PropertyValues } from '@kerno/core';
import '@kerno/effects/surface/define';
import '@kerno/primitives/badge/define';
import { token } from '@kerno/tokens';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const habitTrackerStyles = css`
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
    margin-bottom: ${token('spacing.md')};
  }

  .title {
    font-size: ${token('font.size.md')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.default')};
  }

  .sub {
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
    margin-top: 2px;
  }

  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: ${token('spacing.md')};
  }

  .day-btn {
    appearance: none;
    border: 1px solid ${token('color.stroke.default')};
    background: ${token('color.bg.layerAlt')};
    color: ${token('color.fg.secondary')};
    border-radius: 8px;
    padding: 8px 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    font: inherit;
    transition: border-color 120ms ease, background-color 120ms ease, color 120ms ease;
  }

  .day-btn:hover:not(:disabled) {
    border-color: ${token('color.accent.default')};
  }

  .day-btn[aria-pressed='true'] {
    background: ${token('color.accent.default')};
    border-color: ${token('color.accent.default')};
    color: #ffffff;
  }

  .day-btn:disabled {
    cursor: default;
    opacity: 0.75;
  }

  .day-name {
    font-size: 11px;
    font-weight: ${token('font.weight.medium')};
  }

  .day-mark {
    font-size: 13px;
    font-weight: ${token('font.weight.bold')};
    line-height: 1;
  }

  .bar-track {
    height: 6px;
    border-radius: 999px;
    background: ${token('color.bg.layerAlt')};
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: 999px;
    background: ${token('color.accent.default')};
    transition: width 200ms cubic-bezier(0.1, 0.9, 0.2, 1);
  }
`;

export interface HabitToggleDetail {
  index: number;
  day: string;
  completed: boolean;
  completedCount: number;
}

/**
 * Interactive 7-day habit / medication adherence tracker with streak badge
 * and completion progress bar.
 *
 * @tag k-habit-tracker
 * @fires k-toggle - Dispatched when a day cell is toggled.
 */
export class KHabitTracker extends KernoElement {
  static override styles = habitTrackerStyles;
  static override template = /* html */ `
    <k-surface part="surface" class="surface" shape="rounded" radius="10" elevation="1" reveal>
      <div class="head">
        <div>
          <div part="title" class="title"></div>
          <div part="subtitle" class="sub"></div>
        </div>
        <k-badge part="streak" class="streak" variant="success"></k-badge>
      </div>
      <div part="days" class="days"></div>
      <div class="bar-track"><div class="bar-fill"></div></div>
    </k-surface>
  `;

  @prop({ reflect: true }) accessor label = 'Vitamin D3 · 2000 IU';
  @prop({ reflect: true }) accessor subtitle = 'Daily after breakfast';
  @prop({ reflect: true }) accessor days = '1,1,1,0,1,1,0';
  @prop({ type: Boolean, reflect: true }) accessor readonly = false;

  #titleEl!: HTMLDivElement;
  #subEl!: HTMLDivElement;
  #streakEl!: HTMLElement;
  #daysEl!: HTMLDivElement;
  #fillEl!: HTMLDivElement;

  protected override setup(): void {
    this.#titleEl = this.renderRoot.querySelector('.title') as HTMLDivElement;
    this.#subEl = this.renderRoot.querySelector('.sub') as HTMLDivElement;
    this.#streakEl = this.renderRoot.querySelector('.streak') as HTMLElement;
    this.#daysEl = this.renderRoot.querySelector('.days') as HTMLDivElement;
    this.#fillEl = this.renderRoot.querySelector('.bar-fill') as HTMLDivElement;
  }

  #parseDays(): boolean[] {
    const raw = this.days.split(',').map((s) => s.trim() === '1' || s.trim() === 'true');
    return Array.from({ length: 7 }, (_, i) => Boolean(raw[i]));
  }

  protected override update(_changed: PropertyValues): void {
    const flags = this.#parseDays();
    const completedCount = flags.filter(Boolean).length;
    let streak = 0;
    for (let i = flags.length - 1; i >= 0; i--) {
      if (flags[i]) streak++;
      else if (streak > 0) break;
    }

    this.#titleEl.textContent = this.label;
    this.#subEl.textContent = this.subtitle;
    this.#subEl.hidden = !this.subtitle;
    this.#streakEl.textContent = `${completedCount}/7 · ${streak}d streak`;
    this.#fillEl.style.width = `${Math.round((completedCount / 7) * 100)}%`;

    this.#daysEl.innerHTML = flags
      .map(
        (done, i) => `
        <button type="button" class="day-btn" data-day-idx="${i}" aria-pressed="${done ? 'true' : 'false'}" ${this.readonly ? 'disabled' : ''}>
          <span class="day-name">${DAY_LABELS[i]}</span>
          <span class="day-mark">${done ? '✓' : '·'}</span>
        </button>`,
      )
      .join('');

    this.#daysEl.querySelectorAll<HTMLButtonElement>('.day-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.readonly) return;
        const idx = Number(btn.dataset.dayIdx ?? 0);
        const next = this.#parseDays();
        next[idx] = !next[idx];
        this.days = next.map((v) => (v ? '1' : '0')).join(',');
        emit<HabitToggleDetail>(this, 'k-toggle', {
          index: idx,
          day: DAY_LABELS[idx] ?? '',
          completed: next[idx]!,
          completedCount: next.filter(Boolean).length,
        });
      });
    });
  }
}

export function defineHabitTracker(): void {
  define('k-habit-tracker', KHabitTracker);
}
