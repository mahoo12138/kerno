import { KernoElement, LocalizeController, emit, prop, type PropertyValues } from '@kerno/core';
import { attachTactileFeedback } from '@kerno/effects/pressure';
import { navGroupStyles, navItemStyles, navStyles } from './navigation.styles.js';

export type NavOrientation = 'horizontal' | 'vertical';

export interface NavSelectDetail {
  value: string;
  item: KNavItem;
}

export interface NavGroupToggleDetail {
  open: boolean;
  group: KNavGroup;
}

function findNavHost(el: Element): KNav | null {
  const host = el.closest('k-nav');
  return host instanceof KNav ? host : null;
}

function isItemVisibleInGroups(item: KNavItem, boundary: Element): boolean {
  let cur: Element | null = item.parentElement;
  while (cur && cur !== boundary) {
    if (cur instanceof KNavGroup && cur.collapsible && !cur.open) {
      return false;
    }
    cur = cur.parentElement;
  }
  return true;
}

function expandAncestorGroups(item: KNavItem, boundary: Element): void {
  let cur: Element | null = item.parentElement;
  while (cur && cur !== boundary) {
    if (cur instanceof KNavGroup && cur.collapsible && !cur.open) {
      cur.open = true;
    }
    cur = cur.parentElement;
  }
}

/**
 * Navigation item inside `<k-nav>` or `<k-nav-group>`.
 *
 * @tag k-nav-item
 *
 * @slot - Navigation label.
 * @slot prefix - Leading icon.
 * @slot suffix - Trailing badge or counter.
 *
 * @csspart base - Inner button.
 * @csspart prefix - Prefix wrapper.
 * @csspart label - Label wrapper.
 * @csspart suffix - Suffix wrapper.
 */
export class KNavItem extends KernoElement {
  static override styles = navItemStyles;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override template = /* html */ `<button part="base" class="base" type="button"><span part="prefix" class="prefix"><slot name="prefix"></slot></span><span part="label" class="label"><slot></slot></span><span part="suffix" class="suffix"><slot name="suffix"></slot></span></button>`;

  @prop({ reflect: true }) accessor value = '';
  @prop({ reflect: true }) accessor href = '';
  @prop({ type: Boolean, reflect: true }) accessor active = false;
  @prop({ type: Boolean, reflect: true }) accessor disabled = false;

  #base!: HTMLButtonElement;
  #cleanupTactile: (() => void) | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    findNavHost(this)?.notifyItemsChanged();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#cleanupTactile?.();
    this.#cleanupTactile = null;
  }

  override click(): void {
    if (this.#base) this.#base.click();
    else super.click();
  }

  protected override setup(): void {
    this.#base = this.renderRoot.querySelector('.base') as HTMLButtonElement;
    this.#cleanupTactile = attachTactileFeedback(this.#base, {
      maxTilt: 2.5,
      pressScale: 0.985,
      isDisabled: () => this.disabled,
    });
    for (const slot of this.renderRoot.querySelectorAll<HTMLSlotElement>('slot[name]')) {
      const sync = (): void => {
        slot.parentElement?.classList.toggle('has-content', slot.assignedNodes().length > 0);
      };
      slot.addEventListener('slotchange', sync);
      sync();
    }
  }

  protected override update(_changed: PropertyValues): void {
    this.#base.disabled = this.disabled;
    if (this.active) {
      this.#base.setAttribute('aria-current', 'page');
    } else {
      this.#base.removeAttribute('aria-current');
    }
  }
}

/**
 * Collapsible (or static) navigation group supporting arbitrary nesting of
 * `<k-nav-item>` and nested `<k-nav-group>` children.
 *
 * @tag k-nav-group
 *
 * @slot - Child `<k-nav-item>` or nested `<k-nav-group>` elements.
 * @slot label - Custom header label content.
 * @slot prefix - Leading icon.
 * @slot suffix - Trailing badge or item counter.
 *
 * @csspart trigger - Group header button.
 * @csspart chevron - Expand/collapse indicator.
 * @csspart panel - Animated CSS Grid collapse wrapper.
 * @csspart items - Indented child items container.
 *
 * @fires k-toggle - Fired when expanded/collapsed (`detail: { open, group }`).
 */
export class KNavGroup extends KernoElement {
  static override styles = navGroupStyles;
  static override template = /* html */ `
    <button part="trigger" class="trigger" type="button">
      <span part="chevron" class="chevron" aria-hidden="true">
        <svg viewBox="0 0 12 12" width="10" height="10" fill="none">
          <path d="M4.25 2.5L7.75 6L4.25 9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span class="prefix"><slot name="prefix"></slot></span>
      <span class="label"><slot name="label"><span class="label-text"></span></slot></span>
      <span class="suffix"><slot name="suffix"></slot></span>
    </button>
    <div part="panel" class="panel">
      <div class="panel-inner">
        <div part="items" class="items"><slot></slot></div>
      </div>
    </div>
  `;

  @prop({ reflect: true }) accessor label = '';
  @prop({ type: Boolean, reflect: true }) accessor open = false;
  @prop({ type: Boolean, reflect: true }) accessor collapsible = true;
  @prop({ type: Boolean, reflect: true }) accessor disabled = false;
  @prop({ reflect: true }) accessor variant: 'default' | 'subtle' = 'default';

  #trigger!: HTMLButtonElement;
  #labelText!: HTMLSpanElement;
  #panelInner!: HTMLDivElement;
  #cleanupTactile: (() => void) | null = null;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#cleanupTactile?.();
    this.#cleanupTactile = null;
  }

  protected override setup(): void {
    this.#trigger = this.renderRoot.querySelector('.trigger') as HTMLButtonElement;
    this.#labelText = this.renderRoot.querySelector('.label-text') as HTMLSpanElement;
    this.#panelInner = this.renderRoot.querySelector('.panel-inner') as HTMLDivElement;
    this.#cleanupTactile = attachTactileFeedback(this.#trigger, {
      maxTilt: 2.5,
      pressScale: 0.985,
      isDisabled: () => this.disabled || !this.collapsible,
    });

    this.#trigger.addEventListener('click', () => {
      if (!this.collapsible || this.disabled) return;
      this.open = !this.open;
      emit<NavGroupToggleDetail>(this, 'k-toggle', { open: this.open, group: this });
    });

    for (const slot of this.renderRoot.querySelectorAll<HTMLSlotElement>(
      'slot[name="prefix"], slot[name="suffix"]',
    )) {
      const sync = (): void => {
        slot.parentElement?.classList.toggle('has-content', slot.assignedNodes().length > 0);
      };
      slot.addEventListener('slotchange', sync);
      sync();
    }
  }

  protected override update(_changed: PropertyValues): void {
    this.#labelText.textContent = this.label;
    this.#trigger.disabled = this.disabled;
    const isExpanded = !this.collapsible || this.open;
    this.#trigger.setAttribute('aria-expanded', String(isExpanded));
    this.#panelInner.inert = !isExpanded;
  }
}

/**
 * Accessible navigation bar (`<nav>`) managing active `<k-nav-item>` state,
 * nested `<k-nav-group>` sections, and arrow-key focus movement.
 *
 * @tag k-nav
 *
 * @slot - `<k-nav-item>` and `<k-nav-group>` elements.
 *
 * @csspart base - Inner `<nav>` element.
 *
 * @fires k-nav-select - Fired when a navigation item is selected (`detail: { value, item }`).
 */
export class KNav extends KernoElement {
  static override styles = navStyles;
  static override template = /* html */ `<nav part="base" class="base"><slot></slot></nav>`;
  readonly #localize = new LocalizeController(this);

  @prop({ reflect: true }) accessor value = '';
  @prop({ reflect: true }) accessor orientation: NavOrientation = 'horizontal';
  @prop({ reflect: true }) accessor label = '';
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;

  #nav!: HTMLElement;

  constructor() {
    super();
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeyDown);
  }

  getItems(): KNavItem[] {
    return [...this.querySelectorAll('k-nav-item')].filter(
      (el): el is KNavItem => el instanceof KNavItem && findNavHost(el) === this,
    );
  }

  notifyItemsChanged(): void {
    if (!this.hasUpdated) return;
    this.#syncItems();
  }

  /** Expands any collapsed ancestor `<k-nav-group>` containing the active item. */
  revealActive(): void {
    const active = this.getItems().find((i) => i.active);
    if (active) expandAncestorGroups(active, this);
  }

  protected override setup(): void {
    this.#nav = this.renderRoot.querySelector('.base') as HTMLElement;
    const slot = this.renderRoot.querySelector('slot') as HTMLSlotElement;
    slot.addEventListener('slotchange', () => this.#syncItems());
  }

  protected override update(_changed: PropertyValues): void {
    this.#nav.setAttribute('aria-label', this.label || this.#localize.term('navigation'));
    this.#syncItems();
  }

  #syncItems(): void {
    const items = this.getItems();
    if (!this.value) {
      const preActive = items.find((i) => i.active && !i.disabled);
      if (preActive) this.value = preActive.value;
    }
    for (const item of items) {
      item.active = item.value !== '' && item.value === this.value;
    }
  }

  #onClick = (event: MouseEvent): void => {
    const path = event.composedPath();
    const item = path.find(
      (n): n is KNavItem => n instanceof KNavItem && findNavHost(n) === this,
    );
    if (!item || item.disabled) return;
    this.value = item.value;
    this.#syncItems();
    emit<NavSelectDetail>(this, 'k-nav-select', { value: item.value, item });
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    const path = event.composedPath();
    const current = path.find(
      (n): n is KNavItem => n instanceof KNavItem && findNavHost(n) === this,
    );
    if (!current) return;

    const enabled = this.getItems().filter((i) => !i.disabled && isItemVisibleInGroups(i, this));
    if (enabled.length === 0) return;

    const idx = enabled.indexOf(current);
    const nextKey = this.orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = this.orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';

    let target: KNavItem | undefined;
    if (event.key === nextKey) {
      target = enabled[(idx + 1) % enabled.length];
    } else if (event.key === prevKey) {
      target = enabled[(idx - 1 + enabled.length) % enabled.length];
    } else if (event.key === 'Home') {
      target = enabled[0];
    } else if (event.key === 'End') {
      target = enabled[enabled.length - 1];
    }

    if (target) {
      event.preventDefault();
      target.focus();
    }
  };
}


