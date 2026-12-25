import {
  KernoElement,
  LocalizeController,
  emit,
  prop,
  setExtraStyles,
  type ExtraCSSInput,
  type PropertyValues,
} from '@kerno/core';
import {
  createCheckButton,
  filterAndSortRows,
  nextSortState,
  resolveRowKey,
  type KeyedRow,
} from '../_shared/data-collection.js';
import { tableStyles } from './table.styles.js';

export type SortDirection = 'asc' | 'desc' | null;

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  title: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => string | Node;
}

export interface TableSortChangeDetail {
  key: string;
  direction: SortDirection;
}

export interface TableSelectionChangeDetail<T = Record<string, unknown>> {
  selectedKeys: string[];
  selectedRows: T[];
}

/**
 * Structured data table with sortable columns, live text filtering, multi-row
 * checkbox selection, sticky header, custom cell renderers, and empty state.
 *
 * @tag k-table
 *
 * @csspart wrapper - Bordered table container.
 * @csspart table - Native `<table>`.
 * @csspart thead - Native `<thead>`.
 * @csspart tbody - Native `<tbody>`.
 *
 * @fires k-sort-change - Fired when a sortable column header is clicked.
 * @fires k-selection-change - Fired when selected rows change (`{ selectedKeys, selectedRows }`).
 */
export class KTable<
  T extends Record<string, unknown> = Record<string, unknown>,
> extends KernoElement {
  static override styles = tableStyles;
  static override template = /* html */ `<div part="wrapper" class="wrapper"><table part="table"><thead part="thead"></thead><tbody part="tbody"></tbody></table></div>`;
  readonly #localize = new LocalizeController(this);

  @prop({ attribute: false }) accessor columns: readonly TableColumn<T>[] = [];
  @prop({ attribute: false }) accessor data: readonly T[] = [];
  @prop({ reflect: true, attribute: 'sort-key' }) accessor sortKey = '';
  @prop({ reflect: true, attribute: 'sort-direction' }) accessor sortDirection: SortDirection =
    null;
  @prop({ type: Boolean, reflect: true }) accessor striped = false;
  @prop({ type: Boolean, reflect: true }) accessor selectable = false;
  /** Property name used as stable row identifier for selection (defaults to `'id'` or row index). */
  @prop({ reflect: true, attribute: 'row-key' }) accessor rowKey = 'id';
  @prop({ attribute: false }) accessor selectedKeys: readonly string[] = [];
  /** Case-insensitive live filter query applied across column values. */
  @prop({ reflect: true }) accessor filter = '';
  @prop({ type: Boolean, reflect: true, attribute: 'sticky-header' }) accessor stickyHeader = false;
  @prop({ reflect: true, attribute: 'empty-text' }) accessor emptyText = '';
  /** Optional stylesheets adopted into the shadow root for styling DOM nodes returned by `column.render`. */
  @prop({ attribute: false }) accessor cellStyles: ExtraCSSInput | null = null;

  #thead!: HTMLTableSectionElement;
  #tbody!: HTMLTableSectionElement;
  #visible: KeyedRow<T>[] = [];

  /** Returns the currently selected row objects. */
  get selectedRows(): T[] {
    const selected = new Set(this.selectedKeys);
    return this.data.filter((row, idx) => selected.has(resolveRowKey(row, idx, this.rowKey)));
  }

  protected override setup(): void {
    this.#thead = this.renderRoot.querySelector('thead') as HTMLTableSectionElement;
    this.#tbody = this.renderRoot.querySelector('tbody') as HTMLTableSectionElement;

    this.#tbody.addEventListener('click', (event) => {
      const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('.check-btn');
      if (!btn || !this.#tbody.contains(btn)) return;
      event.stopPropagation();
      const tr = btn.closest('tr');
      const key = tr?.dataset.rowKey;
      if (key === undefined) return;
      const next = new Set(this.selectedKeys);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      this.#commitSelection([...next]);
    });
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
    this.#visible = filterAndSortRows(
      this.data,
      this.columns,
      this.rowKey,
      this.filter,
      this.sortKey,
      this.sortDirection,
    );
    this.#renderHead(this.#visible);
    this.#renderBody(this.#visible);
  }

  #renderHead(visible: readonly KeyedRow<T>[]): void {
    const tr = document.createElement('tr');

    if (this.selectable) {
      const th = document.createElement('th');
      th.className = 'select-col';
      const selected = new Set(this.selectedKeys);
      const selectedVisible = visible.filter((v) => selected.has(v.key)).length;
      const allSelected = visible.length > 0 && selectedVisible === visible.length;
      const someSelected = selectedVisible > 0 && !allSelected;
      const checkState = allSelected ? 'true' : someSelected ? 'mixed' : 'false';
      const btn = createCheckButton(checkState, this.#localize.term('selectAllRows'));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = new Set(this.selectedKeys);
        if (allSelected) {
          for (const v of visible) next.delete(v.key);
        } else {
          for (const v of visible) next.add(v.key);
        }
        this.#commitSelection([...next]);
      });
      th.append(btn);
      tr.append(th);
    }

    for (const col of this.columns) {
      const th = document.createElement('th');
      th.textContent = col.title;
      if (col.align) th.style.textAlign = col.align;
      if (col.sortable) {
        th.classList.add('sortable');
        th.tabIndex = 0;
        const isCurrent = this.sortKey === col.key && this.sortDirection !== null;
        th.setAttribute(
          'aria-sort',
          isCurrent ? (this.sortDirection === 'asc' ? 'ascending' : 'descending') : 'none',
        );
        if (isCurrent) {
          const ind = document.createElement('span');
          ind.className = 'sort-indicator';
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
      tr.append(th);
    }
    this.#thead.replaceChildren(tr);
  }

  #renderBody(rows: readonly KeyedRow<T>[]): void {
    const totalCols = Math.max(1, this.columns.length + (this.selectable ? 1 : 0));
    if (rows.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = totalCols;
      td.className = 'empty';
      td.textContent = this.emptyText || this.#localize.term('noRecords');
      tr.append(td);
      this.#tbody.replaceChildren(tr);
      return;
    }

    const selected = new Set(this.selectedKeys);
    const frag = document.createDocumentFragment();

    rows.forEach(({ row, key }, rowIndex) => {
      const tr = document.createElement('tr');
      tr.dataset.rowKey = key;
      const isSelected = this.selectable && selected.has(key);
      if (isSelected) tr.classList.add('selected');

      if (this.selectable) {
        const td = document.createElement('td');
        td.className = 'select-col';
        td.append(
          createCheckButton(
            isSelected ? 'true' : 'false',
            this.#localize.term('selectRow', String(rowIndex + 1)),
          ),
        );
        tr.append(td);
      }

      for (const col of this.columns) {
        const td = document.createElement('td');
        if (col.align) td.style.textAlign = col.align;
        const rawValue = row[col.key];
        if (col.render) {
          const rendered = col.render(rawValue, row, rowIndex);
          if (rendered instanceof Node) td.append(rendered);
          else td.textContent = String(rendered ?? '');
        } else {
          td.textContent = rawValue == null ? '' : String(rawValue);
        }
        tr.append(td);
      }
      frag.append(tr);
    });

    this.#tbody.replaceChildren(frag);
  }

  #commitSelection(nextKeys: string[]): void {
    this.selectedKeys = nextKeys;
    emit<TableSelectionChangeDetail<T>>(this, 'k-selection-change', {
      selectedKeys: nextKeys,
      selectedRows: this.selectedRows,
    });
  }

  #toggleSort(key: string): void {
    const next = nextSortState(this.sortKey, this.sortDirection, key);
    this.sortKey = next.key;
    this.sortDirection = next.direction;
    emit<TableSortChangeDetail>(this, 'k-sort-change', {
      key: this.sortKey,
      direction: this.sortDirection,
    });
  }
}
