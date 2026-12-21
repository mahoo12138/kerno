import { KernoElement, emit, prop, type PropertyValues } from '@kerno/core';
import { sidebarStyles } from './sidebar.styles.js';

export type SidebarPlacement = 'start' | 'end';

export interface SidebarToggleDetail {
  collapsed: boolean;
}

/**
 * Composable sidebar pane container (`<aside>`) with pinned `header` and `footer`
 * slots, an independently scrollable body, and optional `sticky`, `bordered`,
 * `acrylic`, and `collapsed` states.
 *
 * Compose with `<k-nav>` for navigation, `<k-tree>` for file explorers, or
 * custom panels for filters and inspectors.
 *
 * @tag k-sidebar
 *
 * @slot header - Pinned top header (brand logo, search trigger, title).
 * @slot - Independently scrollable main content area.
 * @slot footer - Pinned bottom footer (status, version, profile).
 *
 * @csspart base - Inner `<aside>` container.
 * @csspart header - Pinned header region.
 * @csspart body - Scrollable body region.
 * @csspart footer - Pinned footer region.
 *
 * @fires k-toggle - Fired when `toggle()` changes the `collapsed` state.
 */
export class KSidebar extends KernoElement {
  static override styles = sidebarStyles;
  static override template = /* html */ `
    <aside part="base" class="base">
      <div part="header" class="header"><slot name="header"></slot></div>
      <div part="body" class="body"><slot></slot></div>
      <div part="footer" class="footer"><slot name="footer"></slot></div>
    </aside>
  `;

  @prop({ reflect: true }) accessor label = '';
  @prop({ reflect: true }) accessor width = '';
  @prop({ reflect: true }) accessor placement: SidebarPlacement = 'start';
  @prop({ type: Boolean, reflect: true }) accessor sticky = false;
  @prop({ type: Boolean, reflect: true }) accessor bordered = true;
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;
  @prop({ type: Boolean, reflect: true }) accessor collapsed = false;

  #aside!: HTMLElement;

  toggle(force?: boolean): void {
    const next = force ?? !this.collapsed;
    if (next === this.collapsed) return;
    this.collapsed = next;
    emit<SidebarToggleDetail>(this, 'k-toggle', { collapsed: this.collapsed });
  }

  protected override setup(): void {
    this.#aside = this.renderRoot.querySelector('.base') as HTMLElement;

    for (const slot of this.renderRoot.querySelectorAll<HTMLSlotElement>(
      'slot[name="header"], slot[name="footer"]',
    )) {
      const sync = (): void => {
        slot.parentElement?.classList.toggle('has-content', slot.assignedNodes().length > 0);
      };
      slot.addEventListener('slotchange', sync);
      sync();
    }
  }

  protected override update(_changed: PropertyValues): void {
    if (this.label) {
      this.#aside.setAttribute('aria-label', this.label);
    } else {
      this.#aside.removeAttribute('aria-label');
    }

    if (this.width) {
      this.style.setProperty('--k-sidebar-width', this.width);
    } else {
      this.style.removeProperty('--k-sidebar-width');
    }

    this.#aside.inert = this.collapsed;
  }
}
