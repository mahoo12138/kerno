import {
  KernoElement,
  LocalizeController,
  emit,
  installProperties,
  isServer,
  setExtraStyles,
  type ExtraCSSInput,
  type PropertyValues,
} from '@kerno/core';
import {
  createCheckButton,
  filterAndSortRows,
  nextSortState,
  resolveRowKey,
  syncCheckButton,
  type KeyedRow,
} from '../_shared/data-collection.js';
import { dataGridStyles } from './data-grid.styles.js';
import { computeVirtualWindow, type VirtualWindow } from './virtual.js';

export type DataGridSortDirection = 'asc' | 'desc' | null;

export interface DataGridColumn<T = Record<string, unknown>> {
  key: string;
  title: string;
  /** Initial width in px (defaults to flexible `1fr` when omitted). */
  width?: number;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  resizable?: boolean;
  render?: (value: unknown, row: T, index: number) => string | Node;
}

export interface DataGridSelectionDetail<T = Record<string, unknown>> {
  selectedKeys: string[];
  selectedRows: T[];
}

export interface DataGridRowClickDetail<T = Record<string, unknown>> {
  row: T;
  key: string;
  index: number;
}

interface PooledRow {
  readonly el: HTMLDivElement;
  readonly checkBtn: HTMLButtonElement | null;
  readonly cells: readonly HTMLDivElement[];
}

/**
 * High-performance virtualized data grid supporting 10,000+ rows at 60fps,
 * zero-allocation DOM row pooling, pointer column resizing, sorting, live
 * global filtering, multi-row checkbox selection, and custom cell renderers.
 *
 * @tag k-data-grid
 *
 * @csspart viewport - Scrollable virtualized viewport.
 * @csspart header - Sticky column header row.
 * @csspart body - Virtualized row container.
 * @csspart footer - Status bar displaying total, filtered, selected, and DOM-rendered row counts.
 *
 * @fires k-sort-change - Fired when column sorting changes.
 * @fires k-selection-change - Fired when selected rows change.
 * @fires k-row-click - Fired when a row is clicked.
 * @fires k-column-resize - Fired when a column width is dragged.
 */
export class KDataGrid<
  T extends Record<string, unknown> = Record<string, unknown>,
> extends KernoElement {
  static override styles = dataGridStyles;
  static override template = /* html */ `<div part="viewport" class="viewport" role="grid"><div part="header" class="header" role="row"></div><div part="body" class="body" role="rowgroup"></div><div class="empty" hidden></div></div><div part="footer" class="footer"><span class="footer-stats"></span><span class="footer-virtual"></span></div>`;
  readonly #localize = new LocalizeController(this);

  declare columns: readonly DataGridColumn<T>[];
  declare data: readonly T[];
  declare rowHeight: number;
  declare overscan: number;
  declare selectable: boolean;
  declare rowKey: string;
  declare selectedKeys: readonly string[];
  declare filter: string;
  declare sortKey: string;
  declare sortDirection: DataGridSortDirection;
  declare striped: boolean;
  declare showFooter: boolean;
  declare emptyText: string;
  /** Optional stylesheets adopted into the shadow root for styling DOM nodes returned by `column.render`. */
  declare cellStyles: ExtraCSSInput | null;

  static {
    installProperties(this, {
      columns: [[], { attribute: false }],
      data: [[], { attribute: false }],
      rowHeight: [40, { type: Number, attribute: 'row-height', reflect: true }],
      overscan: [6, { type: Number, reflect: true }],
      selectable: [false, { type: Boolean, reflect: true }],
      rowKey: ['id', { reflect: true, attribute: 'row-key' }],
      selectedKeys: [[], { attribute: false }],
      filter: ['', { reflect: true }],
      sortKey: ['', { reflect: true, attribute: 'sort-key' }],
      sortDirection: [null, { reflect: true, attribute: 'sort-direction' }],
      striped: [true, { type: Boolean, reflect: true }],
      showFooter: [true, { type: Boolean, attribute: 'show-footer', reflect: true }],
      emptyText: ['', { reflect: true, attribute: 'empty-text' }],
      cellStyles: [null, { attribute: false }],
    });
  }

  #viewport!: HTMLDivElement;
  #header!: HTMLDivElement;
  #body!: HTMLDivElement;
  #empty!: HTMLDivElement;
  #footer!: HTMLDivElement;
  #footerStats!: HTMLSpanElement;
  #footerVirtual!: HTMLSpanElement;
  #headerCheckBtn: HTMLButtonElement | null = null;

  #colWidths = new Map<string, number>();
  #processed: KeyedRow<T>[] = [];
  #activeRows = new Map<number, PooledRow>();
  #idlePool: PooledRow[] = [];
  #poolSchema = '';
  #headerBuilt = false;
  #lastWindow: VirtualWindow = { startIndex: -1, endIndex: -1, totalHeight: 0, renderedCount: 0 };
  #scrollRaf = 0;
  #ro: ResizeObserver | null = null;

  /** Returns the currently rendered virtual slice metadata. */
  get virtualWindow(): VirtualWindow {
    return this.#lastWindow;
  }

  get selectedRows(): T[] {
    const sel = new Set(this.selectedKeys);
    return this.data.filter((row, i) => sel.has(resolveRowKey(row, i, this.rowKey)));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!isServer && typeof ResizeObserver === 'function' && this.#viewport && !this.#ro) {
      this.#ro = new ResizeObserver(() => this.#renderVirtualSlice(false));
      this.#ro.observe(this.#viewport);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.#scrollRaf) cancelAnimationFrame(this.#scrollRaf);
    this.#scrollRaf = 0;
    this.#ro?.disconnect();
    this.#ro = null;
  }

  protected override setup(): void {
    this.#viewport = this.renderRoot.querySelector('.viewport') as HTMLDivElement;
    this.#header = this.renderRoot.querySelector('.header') as HTMLDivElement;
    this.#body = this.renderRoot.querySelector('.body') as HTMLDivElement;
    this.#empty = this.renderRoot.querySelector('.empty') as HTMLDivElement;
    this.#footer = this.renderRoot.querySelector('.footer') as HTMLDivElement;
    this.#footerStats = this.renderRoot.querySelector('.footer-stats') as HTMLSpanElement;
    this.#footerVirtual = this.renderRoot.querySelector('.footer-virtual') as HTMLSpanElement;

    this.#viewport.addEventListener(
      'scroll',
      () => {
        if (this.#scrollRaf) return;
        this.#scrollRaf = requestAnimationFrame(() => {
          this.#scrollRaf = 0;
          this.#renderVirtualSlice(false);
        });
      },
      { passive: true },
    );

    // Single delegated listener handles both row selection checkboxes and row clicks.
    this.#body.addEventListener('click', (event) => {
      const target = event.target as Element | null;
      const rowEl = target?.closest<HTMLElement>('.row');
      if (!rowEl || !this.#body.contains(rowEl)) return;
      const index = Number(rowEl.dataset.rowIndex);
      const entry = this.#processed[index];
      if (!entry) return;

      const checkBtn = target?.closest('.check-btn');
      if (checkBtn && rowEl.contains(checkBtn)) {
        const next = new Set(this.selectedKeys);
        if (next.has(entry.key)) next.delete(entry.key);
        else next.add(entry.key);
        this.#commitSelection([...next]);
        return;
      }

      emit<DataGridRowClickDetail<T>>(this, 'k-row-click', {
        row: entry.row,
        key: entry.key,
        index,
      });
    });

    if (!isServer && typeof ResizeObserver === 'function') {
      this.#ro = new ResizeObserver(() => this.#renderVirtualSlice(false));
      this.#ro.observe(this.#viewport);
    }
  }

  protected override update(changed: PropertyValues): void {
    if (
      changed.has('cellStyles') &&
      (this.cellStyles !== null || changed.get('cellStyles') !== undefined)
    ) {
      setExtraStyles(
        this.renderRoot,
        (this.constructor as typeof KernoElement).styles,
        this.cellStyles,
      );
    }

    this.#footer.hidden = !this.showFooter;

    // Fast path: selection/visual-flag-only mutations update existing header & pooled rows in place.
    if (
      this.#headerBuilt &&
      changed.size > 0 &&
      [...changed.keys()].every(
        (k) => k === 'selectedKeys' || k === 'striped' || k === 'showFooter' || k === 'cellStyles',
      )
    ) {
      if (changed.has('selectedKeys')) {
        const sel = new Set(this.selectedKeys);
        this.#syncHeaderSelection(sel);
        this.#syncActiveSelection(sel);
      }
      this.#syncFooter();
      return;
    }

    const rowsChanged =
      changed.size === 0 ||
      changed.has('data') ||
      changed.has('columns') ||
      changed.has('filter') ||
      changed.has('sortKey') ||
      changed.has('sortDirection') ||
      changed.has('rowKey');

    if (rowsChanged) {
      this.#processed = filterAndSortRows(
        this.data,
        this.columns,
        this.rowKey,
        this.filter,
        this.sortKey,
        this.sortDirection,
      );
      if (changed.has('filter') && this.#viewport) {
        this.#viewport.scrollTop = 0;
      }
    }

    const nextSchema = `${this.selectable ? '1' : '0'}|${this.columns.map((c) => `${c.key}:${c.align ?? ''}`).join(',')}`;
    if (nextSchema !== this.#poolSchema) {
      this.#poolSchema = nextSchema;
      this.#resetPool();
    }

    this.#syncGridTemplate();

    const headerStructureChanged =
      !this.#headerBuilt ||
      changed.size === 0 ||
      changed.has('columns') ||
      changed.has('selectable') ||
      changed.has('sortKey') ||
      changed.has('sortDirection');

    if (headerStructureChanged) {
      this.#renderHeader();
    } else if (this.selectable) {
      this.#syncHeaderSelection(new Set(this.selectedKeys));
    }

    this.#renderVirtualSlice(true);
  }

  #resetPool(): void {
    this.#activeRows.clear();
    this.#idlePool.length = 0;
    this.#body?.replaceChildren();
  }

  #syncGridTemplate(): void {
    const parts: string[] = [];
    if (this.selectable) parts.push('40px');
    for (const col of this.columns) {
      const custom = this.#colWidths.get(col.key);
      if (custom !== undefined) {
        parts.push(`${custom}px`);
      } else if (col.width !== undefined) {
        parts.push(`${col.width}px`);
      } else {
        parts.push(`minmax(${col.minWidth ?? 110}px, 1fr)`);
      }
    }
    this.#viewport.style.setProperty('--_grid-cols', parts.join(' ') || '1fr');
  }

  #headerCheckState(sel: ReadonlySet<string>): 'true' | 'false' | 'mixed' {
    if (this.#processed.length === 0) return 'false';
    let selVisible = 0;
    for (const item of this.#processed) {
      if (sel.has(item.key)) selVisible++;
    }
    if (selVisible === 0) return 'false';
    return selVisible === this.#processed.length ? 'true' : 'mixed';
  }

  #syncHeaderSelection(sel: ReadonlySet<string>): void {
    if (!this.#headerCheckBtn) return;
    syncCheckButton(
      this.#headerCheckBtn,
      this.#headerCheckState(sel),
      this.#localize.term('selectAllRows'),
    );
  }

  #syncActiveSelection(sel: ReadonlySet<string>): void {
    if (!this.selectable) return;
    for (const [idx, slot] of this.#activeRows) {
      const entry = this.#processed[idx];
      if (!entry) continue;
      const isSelected = sel.has(entry.key);
      slot.el.classList.toggle('selected', isSelected);
      if (slot.checkBtn) {
        syncCheckButton(
          slot.checkBtn,
          isSelected ? 'true' : 'false',
          this.#localize.term('selectRow', String(idx + 1)),
        );
      }
    }
  }

  #renderHeader(): void {
    this.#headerBuilt = true;
    this.#headerCheckBtn = null;
    const frag = document.createDocumentFragment();

    if (this.selectable) {
      const cell = document.createElement('div');
      cell.className = 'th select-cell';
      cell.setAttribute('role', 'columnheader');
      const btn = createCheckButton(
        this.#headerCheckState(new Set(this.selectedKeys)),
        this.#localize.term('selectAllRows'),
      );
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = new Set(this.selectedKeys);
        const allSelected =
          this.#processed.length > 0 && this.#processed.every((item) => next.has(item.key));
        if (allSelected) {
          for (const item of this.#processed) next.delete(item.key);
        } else {
          for (const item of this.#processed) next.add(item.key);
        }
        this.#commitSelection([...next]);
      });
      this.#headerCheckBtn = btn;
      cell.append(btn);
      frag.append(cell);
    }

    for (const col of this.columns) {
      const th = document.createElement('div');
      th.className = 'th';
      th.setAttribute('role', 'columnheader');
      if (col.align === 'right') th.classList.add('align-right');
      else if (col.align === 'center') th.classList.add('align-center');

      const titleSpan = document.createElement('span');
      titleSpan.textContent = col.title;
      th.append(titleSpan);

      if (col.sortable) {
        th.classList.add('sortable');
        th.tabIndex = 0;
        const active = this.sortKey === col.key && this.sortDirection !== null;
        th.setAttribute(
          'aria-sort',
          active ? (this.sortDirection === 'asc' ? 'ascending' : 'descending') : 'none',
        );
        if (active) {
          const ind = document.createElement('span');
          ind.className = 'sort-ind';
          ind.textContent = this.sortDirection === 'asc' ? '▲' : '▼';
          th.append(ind);
        }
        const toggle = (): void => this.#toggleSort(col.key);
        th.addEventListener('click', toggle);
        th.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        });
      }

      if (col.resizable !== false) {
        const resizer = document.createElement('span');
        resizer.className = 'resizer';
        resizer.addEventListener('click', (e) => e.stopPropagation());
        resizer.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          const startX = e.clientX;
          const startW = th.getBoundingClientRect().width;
          const minW = col.minWidth ?? 72;
          resizer.classList.add('active');

          const onMove = (ev: PointerEvent): void => {
            const nextW = Math.max(minW, Math.round(startW + (ev.clientX - startX)));
            this.#colWidths.set(col.key, nextW);
            this.#syncGridTemplate();
          };
          const onUp = (): void => {
            resizer.classList.remove('active');
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            const finalW = this.#colWidths.get(col.key);
            if (finalW !== undefined) {
              emit(this, 'k-column-resize', { key: col.key, width: finalW });
            }
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
        th.append(resizer);
      }

      frag.append(th);
    }

    this.#header.replaceChildren(frag);
  }

  #createRowSlot(): PooledRow {
    const rowEl = document.createElement('div');
    rowEl.className = 'row';
    rowEl.setAttribute('role', 'row');

    let checkBtn: HTMLButtonElement | null = null;
    if (this.selectable) {
      const td = document.createElement('div');
      td.className = 'td select-cell';
      td.setAttribute('role', 'gridcell');
      checkBtn = createCheckButton('false', '');
      td.append(checkBtn);
      rowEl.append(td);
    }

    const cells: HTMLDivElement[] = [];
    for (const col of this.columns) {
      const td = document.createElement('div');
      td.className = 'td';
      td.setAttribute('role', 'gridcell');
      if (col.align === 'right') td.classList.add('align-right');
      else if (col.align === 'center') td.classList.add('align-center');
      rowEl.append(td);
      cells.push(td);
    }

    return { el: rowEl, checkBtn, cells };
  }

  #populateRow(slot: PooledRow, index: number, rowH: number, sel: ReadonlySet<string>): void {
    const entry = this.#processed[index]!;
    const { el, checkBtn, cells } = slot;
    el.setAttribute('aria-rowindex', String(index + 1));
    el.dataset.rowIndex = String(index);
    el.dataset.even = index % 2 === 1 ? 'true' : 'false';
    el.style.height = `${rowH}px`;
    el.style.transform = `translate3d(0, ${index * rowH}px, 0)`;

    const isSelected = this.selectable && sel.has(entry.key);
    el.classList.toggle('selected', isSelected);
    if (checkBtn) {
      syncCheckButton(
        checkBtn,
        isSelected ? 'true' : 'false',
        this.#localize.term('selectRow', String(index + 1)),
      );
    }

    for (let c = 0; c < this.columns.length; c++) {
      const col = this.columns[c]!;
      const td = cells[c]!;
      const raw = entry.row[col.key];
      if (col.render) {
        const rendered = col.render(raw, entry.row, index);
        if (rendered instanceof Node) {
          td.replaceChildren(rendered);
        } else {
          td.textContent = String(rendered ?? '');
        }
      } else {
        const text = raw == null ? '' : String(raw);
        if (td.firstChild?.nodeType === Node.ELEMENT_NODE || td.textContent !== text) {
          td.textContent = text;
        }
      }
    }
  }

  #renderVirtualSlice(force: boolean): void {
    const total = this.#processed.length;
    const rowH = Math.max(16, Math.floor(this.rowHeight) || 40);
    const viewH = this.#viewport.clientHeight || 380;
    const win = computeVirtualWindow(this.#viewport.scrollTop, viewH, total, rowH, this.overscan);

    if (
      !force &&
      win.startIndex === this.#lastWindow.startIndex &&
      win.endIndex === this.#lastWindow.endIndex &&
      win.totalHeight === this.#lastWindow.totalHeight
    ) {
      return;
    }

    const prevStart = this.#lastWindow.startIndex;
    this.#lastWindow = win;
    this.#viewport.setAttribute('aria-rowcount', String(total));

    if (total === 0) {
      this.#body.style.height = '0px';
      for (const slot of this.#activeRows.values()) {
        slot.el.remove();
        this.#idlePool.push(slot);
      }
      this.#activeRows.clear();
      this.#empty.hidden = false;
      this.#empty.textContent = this.emptyText || this.#localize.term('noFilteredRows');
      this.#syncFooter();
      return;
    }

    this.#empty.hidden = true;
    this.#body.style.height = `${win.totalHeight}px`;

    // Reclaim slots that scrolled outside [win.startIndex, win.endIndex).
    const recycled: PooledRow[] = [];
    for (const [idx, slot] of this.#activeRows) {
      if (idx < win.startIndex || idx >= win.endIndex) {
        this.#activeRows.delete(idx);
        recycled.push(slot);
      }
    }

    const sel = new Set(this.selectedKeys);
    // Reference node for prepending rows entering above the previous window in ascending DOM order.
    const firstRetained =
      prevStart >= win.startIndex && prevStart < win.endIndex
        ? (this.#activeRows.get(prevStart)?.el ?? null)
        : null;

    for (let i = win.startIndex; i < win.endIndex; i++) {
      const existing = this.#activeRows.get(i);
      if (existing) {
        if (force) this.#populateRow(existing, i, rowH, sel);
        continue;
      }

      const slot = recycled.pop() ?? this.#idlePool.pop() ?? this.#createRowSlot();
      this.#populateRow(slot, i, rowH, sel);
      this.#activeRows.set(i, slot);

      if (firstRetained && i < prevStart) {
        this.#body.insertBefore(slot.el, firstRetained);
      } else {
        this.#body.append(slot.el);
      }
    }

    // Detach any excess slots when the active window shrinks (e.g. end of dataset or filter).
    for (const unused of recycled) {
      unused.el.remove();
      this.#idlePool.push(unused);
    }

    this.#syncFooter();
  }

  #syncFooter(): void {
    const total = this.data.length;
    const filtered = this.#processed.length;
    const selCount = this.selectedKeys.length;
    const t = this.#localize;
    const base =
      filtered === total
        ? t.term('rowCount', t.number(total))
        : t.term('filteredRowCount', t.number(filtered), t.number(total));
    this.#footerStats.textContent =
      this.selectable && selCount > 0 ? t.term('selectedRows', base, t.number(selCount)) : base;
    const rendered = t.number(this.#lastWindow.renderedCount);
    this.#footerVirtual.textContent = t.term('renderedRows', rendered);
  }

  #commitSelection(nextKeys: string[]): void {
    this.selectedKeys = nextKeys;
    emit<DataGridSelectionDetail<T>>(this, 'k-selection-change', {
      selectedKeys: nextKeys,
      selectedRows: this.selectedRows,
    });
  }

  #toggleSort(key: string): void {
    const next = nextSortState(this.sortKey, this.sortDirection, key);
    this.sortKey = next.key;
    this.sortDirection = next.direction;
    emit(this, 'k-sort-change', { key: this.sortKey, direction: this.sortDirection });
  }
}
