import {
  KernoElement,
  LocalizeController,
  css,
  define,
  prop,
  type PropertyValues,
} from '@kerno/core';
import { token } from '@kerno/tokens';

const changelogItemStyles = css`
  :host {
    display: block;
    width: 100%;
  }

  .row {
    display: grid;
    grid-template-columns: 120px minmax(0, 1fr);
    gap: ${token('spacing.lg')};
    align-items: start;
  }

  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr;
      gap: ${token('spacing.xs')};
    }
  }

  .meta {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 4px;
  }

  .version {
    font-family: ${token('font.family.mono')};
    font-size: ${token('font.size.sm')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.default')};
  }

  .date {
    font-size: ${token('font.size.xs')};
    color: ${token('color.fg.tertiary')};
    font-variant-numeric: tabular-nums;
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
    flex-wrap: wrap;
    margin-bottom: ${token('spacing.sm')};
  }

  .title-wrap {
    display: flex;
    align-items: center;
    gap: ${token('spacing.sm')};
    flex-wrap: wrap;
  }

  .title {
    margin: 0;
    font-size: ${token('font.size.md')};
    font-weight: ${token('font.weight.semibold')};
    color: ${token('color.fg.default')};
  }

  .body {
    font-size: ${token('font.size.sm')};
    line-height: 1.65;
    color: ${token('color.fg.secondary')};
  }

  .toggle-btn {
    appearance: none;
    border: 1px solid ${token('color.stroke.default')};
    background: transparent;
    color: ${token('color.fg.secondary')};
    font: inherit;
    font-size: ${token('font.size.xs')};
    padding: 3px 10px;
    border-radius: 4px;
    cursor: pointer;
  }

  .toggle-btn:hover {
    color: ${token('color.fg.default')};
    border-color: ${token('color.accent.default')};
  }
`;

export type ChangelogType = 'feature' | 'improvement' | 'fix' | 'breaking';

const TYPE_META: Record<ChangelogType, { label: string; variant: string }> = {
  feature: { label: 'New', variant: 'accent' },
  improvement: { label: 'Improved', variant: 'success' },
  fix: { label: 'Fixed', variant: 'neutral' },
  breaking: { label: 'Breaking', variant: 'danger' },
};

/**
 * Structured product release / changelog timeline entry with semantic type badge
 * and optional collapsible details.
 *
 * @tag k-changelog-item
 */
export class KChangelogItem extends KernoElement {
  static override styles = changelogItemStyles;
  static override template = /* html */ `
    <div part="row" class="row">
      <div part="meta" class="meta">
        <span part="version" class="version"></span>
        <span part="date" class="date"></span>
      </div>
      <k-surface part="surface" class="surface" shape="rounded" radius="8" elevation="1" reveal>
        <div class="head">
          <div class="title-wrap">
            <k-badge part="type-badge" class="type-badge"></k-badge>
            <h3 part="title" class="title"></h3>
          </div>
          <button type="button" class="toggle-btn" hidden></button>
        </div>
        <div part="body" class="body"><slot></slot></div>
      </k-surface>
    </div>
  `;

  readonly #localize = new LocalizeController(this);

  @prop({ reflect: true }) accessor version = '';
  @prop({ reflect: true }) accessor date = '';
  @prop({ reflect: true }) override accessor title = '';
  @prop({ reflect: true }) accessor type: ChangelogType = 'feature';
  @prop({ type: Boolean, reflect: true }) accessor collapsible = false;
  @prop({ type: Boolean, reflect: true }) accessor collapsed = false;

  #versionEl!: HTMLSpanElement;
  #dateEl!: HTMLSpanElement;
  #badgeEl!: HTMLElement;
  #titleEl!: HTMLHeadingElement;
  #bodyEl!: HTMLDivElement;
  #toggleBtn!: HTMLButtonElement;

  protected override setup(): void {
    this.#versionEl = this.renderRoot.querySelector('.version') as HTMLSpanElement;
    this.#dateEl = this.renderRoot.querySelector('.date') as HTMLSpanElement;
    this.#badgeEl = this.renderRoot.querySelector('.type-badge') as HTMLElement;
    this.#titleEl = this.renderRoot.querySelector('.title') as HTMLHeadingElement;
    this.#bodyEl = this.renderRoot.querySelector('.body') as HTMLDivElement;
    this.#toggleBtn = this.renderRoot.querySelector('.toggle-btn') as HTMLButtonElement;

    this.#toggleBtn.addEventListener('click', () => {
      this.collapsed = !this.collapsed;
    });
  }

  protected override update(_changed: PropertyValues): void {
    const meta = TYPE_META[this.type] ?? TYPE_META.feature;
    this.#versionEl.textContent = this.version;
    this.#dateEl.textContent = this.date;
    this.#badgeEl.textContent = meta.label;
    this.#badgeEl.setAttribute('variant', meta.variant);
    this.#titleEl.textContent = this.title;

    this.#toggleBtn.hidden = !this.collapsible;
    this.#toggleBtn.setAttribute('aria-expanded', this.collapsed ? 'false' : 'true');
    const toggleLabel = this.collapsed
      ? this.#localize.term('showMore')
      : this.#localize.term('showLess');
    this.#toggleBtn.textContent = `${toggleLabel} ${this.collapsed ? '▾' : '▴'}`;
    this.#bodyEl.hidden = this.collapsible && this.collapsed;
  }
}

export function defineChangelogItem(): void {
  define('k-changelog-item', KChangelogItem);
}
