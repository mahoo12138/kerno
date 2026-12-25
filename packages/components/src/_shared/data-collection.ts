import { setIcon } from '@kerno/primitives/icon';

export interface KeyedRow<T> {
  readonly row: T;
  readonly key: string;
}

export type CollectionSortDirection = 'asc' | 'desc' | null;

/** Resolves a stable string key for `row` using `rowKey`, falling back to `index`. */
export function resolveRowKey<T extends Record<string, unknown>>(
  row: T,
  index: number,
  rowKey: string,
): string {
  const raw = rowKey && row[rowKey];
  return raw != null && String(raw) !== '' ? String(raw) : String(index);
}

/** Maps, case-insensitively filters across `columns`, and sorts `data`. */
export function filterAndSortRows<T extends Record<string, unknown>>(
  data: readonly T[],
  columns: readonly { key: string }[],
  rowKey: string,
  filter: string,
  sortKey: string,
  sortDirection: CollectionSortDirection,
): KeyedRow<T>[] {
  const q = filter.trim().toLowerCase();
  const mapped: KeyedRow<T>[] = data.map((row, idx) => ({
    row,
    key: resolveRowKey(row, idx, rowKey),
  }));

  const filtered = !q
    ? mapped
    : mapped.filter(({ row }) =>
        columns.some((col) => {
          const v = row[col.key];
          return v != null && String(v).toLowerCase().includes(q);
        }),
      );

  if (!sortKey || !sortDirection) return filtered;
  const dir = sortDirection === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    const va = a.row[sortKey];
    const vb = b.row[sortKey];
    if (va === vb) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
    return String(va).localeCompare(String(vb)) * dir;
  });
}

/** Advances 3-state column sort cycle: `asc` -> `desc` -> `null`. */
export function nextSortState(
  currentKey: string,
  currentDirection: CollectionSortDirection,
  clickedKey: string,
): { key: string; direction: CollectionSortDirection } {
  if (currentKey !== clickedKey) return { key: clickedKey, direction: 'asc' };
  if (currentDirection === 'asc') return { key: clickedKey, direction: 'desc' };
  if (currentDirection === 'desc') return { key: '', direction: null };
  return { key: clickedKey, direction: 'asc' };
}

/** Creates an accessible tri-state checkbox button used by `<k-table>` and `<k-data-grid>`. */
export function createCheckButton(
  state: 'true' | 'false' | 'mixed',
  label: string,
): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'check-btn';
  btn.setAttribute('role', 'checkbox');
  syncCheckButton(btn, state, label);
  return btn;
}

/** Updates an existing tri-state checkbox button in place using cloned SVG icon prototypes. */
export function syncCheckButton(
  btn: HTMLButtonElement,
  state: 'true' | 'false' | 'mixed',
  label?: string,
): void {
  if (btn.getAttribute('aria-checked') !== state) {
    btn.setAttribute('aria-checked', state);
    setIcon(btn, state === 'mixed' ? 'minus' : state === 'true' ? 'check' : null);
  }
  if (label !== undefined && btn.getAttribute('aria-label') !== label) {
    btn.setAttribute('aria-label', label);
  }
}
