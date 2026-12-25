import { afterEach, describe, expect, it, vi } from 'vitest';
import '@kerno/primitives/input/define';
import '@kerno/primitives/button/define';
import '@kerno/primitives/checkbox/define';
import '../form-field/define.js';
import './define.js';
import '../data-grid/define.js';
import type { KForm } from './index.js';
import { computeVirtualWindow, type KDataGrid } from '../data-grid/index.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('<k-form>', () => {
  it('validates descendant controls, renders clickable error summary, submits structured values, and resets', async () => {
    document.body.innerHTML = `
      <k-form layout="grid">
        <k-form-field label="Project Name" required>
          <k-input name="project" required></k-input>
        </k-form-field>
        <k-checkbox name="publish" value="yes" checked>Auto publish</k-checkbox>
        <k-button slot="actions" type="submit" variant="accent">Submit</k-button>
        <k-button slot="actions" type="reset">Reset</k-button>
      </k-form>
    `;
    const form = document.querySelector('k-form') as KForm;
    const input = form.querySelector('k-input')!;
    await Promise.all([form.updateComplete, input.updateComplete]);

    const onInvalid = vi.fn();
    const onSubmit = vi.fn();
    form.addEventListener('k-invalid', (e) =>
      onInvalid((e as CustomEvent<{ errors: unknown[] }>).detail.errors.length),
    );
    form.addEventListener('k-submit', (e) =>
      onSubmit((e as CustomEvent<{ values: Record<string, unknown> }>).detail.values),
    );

    // Submitting empty required input fails and renders summary banner
    const submitBtn = form.querySelector<HTMLElement>('k-button[type="submit"]')!;
    submitBtn.click();
    await form.updateComplete;

    expect(onInvalid).toHaveBeenCalledWith(1);
    expect(onSubmit).not.toHaveBeenCalled();
    const summary = form.shadowRoot!.querySelector<HTMLElement>('.summary')!;
    expect(summary.hidden).toBe(false);
    expect(summary.textContent).toContain('Project Name');

    // Fill input and submit successfully
    input.value = 'Kerno';
    await input.updateComplete;
    submitBtn.click();
    await form.updateComplete;

    expect(summary.hidden).toBe(true);
    expect(onSubmit).toHaveBeenCalledWith({ project: 'Kerno', publish: 'yes' });

    // Reset clears input back to default
    form.querySelector<HTMLElement>('k-button[type="reset"]')!.click();
    await Promise.all([form.updateComplete, input.updateComplete]);
    expect(input.value).toBe('');
  });

  it('locks descendant controls during loading, supports novalidate, and focuses field from summary', async () => {
    document.body.innerHTML = `
      <k-form>
        <k-form-field label="Owner">
          <k-input name="owner" required></k-input>
        </k-form-field>
        <k-button slot="actions" type="submit">Save</k-button>
      </k-form>
    `;
    const form = document.querySelector('k-form') as KForm;
    const input = form.querySelector('k-input')!;
    await Promise.all([form.updateComplete, input.updateComplete]);

    // Loading locks controls and prevents submit
    form.loading = true;
    await form.updateComplete;
    expect(input.disabled).toBe(true);
    expect(form.submit()).toBe(false);

    form.loading = false;
    await form.updateComplete;
    expect(input.disabled).toBe(false);

    // Summary error link focuses offending input
    expect(form.submit()).toBe(false);
    await form.updateComplete;
    const summaryBtn = form.shadowRoot!.querySelector<HTMLButtonElement>('.summary-btn')!;
    summaryBtn.click();
    expect(document.activeElement).toBe(input);

    // novalidate bypasses validation
    const onSubmit = vi.fn();
    form.addEventListener('k-submit', onSubmit);
    form.novalidate = true;
    await form.updateComplete;
    expect(form.submit()).toBe(true);
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe('<k-data-grid>', () => {
  it('computes accurate bounded virtual windows for large datasets', () => {
    const winStart = computeVirtualWindow(0, 400, 10000, 40, 5);
    expect(winStart.startIndex).toBe(0);
    expect(winStart.endIndex).toBe(15);
    expect(winStart.totalHeight).toBe(400000);

    const winMid = computeVirtualWindow(200000, 400, 10000, 40, 5);
    expect(winMid.startIndex).toBe(4995);
    expect(winMid.endIndex).toBe(5015);
    expect(winMid.renderedCount).toBe(20);
  });

  it('virtualizes 5,000 rows into a tiny DOM slice and supports sorting, filtering, and selection', async () => {
    document.body.innerHTML =
      '<k-data-grid selectable row-height="40" overscan="4" style="--k-data-grid-height: 240px"></k-data-grid>';
    const grid = document.querySelector('k-data-grid') as KDataGrid;
    grid.columns = [
      { key: 'id', title: 'ID', width: 80, sortable: true },
      { key: 'name', title: 'Service', sortable: true },
      { key: 'region', title: 'Region' },
    ];
    grid.data = Array.from({ length: 5000 }, (_, i) => ({
      id: i + 1,
      name: `worker-${String(i + 1).padStart(4, '0')}`,
      region: i % 2 === 0 ? 'us-west' : 'eu-central',
    }));
    await grid.updateComplete;

    const renderedRows = grid.shadowRoot!.querySelectorAll('.body .row');
    expect(renderedRows.length).toBeGreaterThan(0);
    expect(renderedRows.length).toBeLessThan(30); // Virtualized, never mounts 5000 rows!
    expect(grid.shadowRoot!.querySelector('.footer-stats')!.textContent).toContain('5,000 rows');

    // Filter down to half the rows
    grid.filter = 'eu-central';
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelector('.footer-stats')!.textContent).toContain('2,500 / 5,000');

    // Select first visible row
    const firstCheck = grid.shadowRoot!.querySelector<HTMLButtonElement>('.body .check-btn')!;
    firstCheck.click();
    await grid.updateComplete;
    expect(grid.selectedKeys).toHaveLength(1);
    expect(grid.shadowRoot!.querySelector('.header .check-btn')!.getAttribute('aria-checked')).toBe(
      'mixed',
    );

    // Sorting toggles asc -> desc -> null; empty filter shows empty-text
    const idHeader = grid.shadowRoot!.querySelector<HTMLElement>('.header .th.sortable')!;
    idHeader.click();
    await grid.updateComplete;
    expect(grid.sortKey).toBe('id');
    expect(grid.sortDirection).toBe('asc');
    idHeader.click();
    await grid.updateComplete;
    expect(grid.sortDirection).toBe('desc');

    grid.filter = 'nonexistent-service-xyz';
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelector<HTMLElement>('.empty')!.hidden).toBe(false);
  });

  it('reuses pooled row DOM nodes across virtual scroll frames and preserves header/row identity on selection', async () => {
    document.body.innerHTML =
      '<k-data-grid selectable row-height="40" overscan="2" style="--k-data-grid-height: 160px"></k-data-grid>';
    const grid = document.querySelector('k-data-grid') as KDataGrid;
    grid.columns = [
      { key: 'id', title: 'ID', width: 80, sortable: true },
      { key: 'name', title: 'Service' },
    ];
    grid.data = Array.from({ length: 200 }, (_, i) => ({
      id: i + 1,
      name: `svc-${i + 1}`,
    }));
    await grid.updateComplete;

    const viewport = grid.shadowRoot!.querySelector<HTMLDivElement>('.viewport')!;
    const initialRows = [...grid.shadowRoot!.querySelectorAll<HTMLDivElement>('.body .row')];
    const rowByIdxBefore = new Map(
      initialRows.map((el) => [Number(el.dataset.rowIndex), el] as const),
    );
    const initialNodeSet = new Set(initialRows);
    const headerThBefore = grid.shadowRoot!.querySelector('.header .th')!;

    // Scroll down by 3 rows (120px): overlapping visible rows keep the exact same DOM node,
    // and newly entering rows recycle the departing row elements with zero new allocations.
    viewport.scrollTop = 120;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const afterDownRows = [...grid.shadowRoot!.querySelectorAll<HTMLDivElement>('.body .row')];
    const indicesAfterDown = afterDownRows.map((el) => Number(el.dataset.rowIndex));
    // Verify ascending DOM order
    expect(indicesAfterDown).toEqual([...indicesAfterDown].sort((a, b) => a - b));

    for (const rowEl of afterDownRows) {
      const idx = Number(rowEl.dataset.rowIndex);
      if (rowByIdxBefore.has(idx)) {
        // Overlapping row: untouched DOM node identity
        expect(rowEl).toBe(rowByIdxBefore.get(idx));
      }
    }

    // Once pool reaches steady-state capacity, scrolling further allocates zero new .row nodes
    const steadyPool = new Set(afterDownRows);
    viewport.scrollTop = 240;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const afterSecondScroll = [...grid.shadowRoot!.querySelectorAll<HTMLDivElement>('.body .row')];
    expect(afterSecondScroll.length).toBe(steadyPool.size);
    for (const rowEl of afterSecondScroll) {
      expect(steadyPool.has(rowEl)).toBe(true);
    }

    // Toggling selection updates checkboxes & classes in place without rebuilding header or rows
    const targetRow = afterSecondScroll[0]!;
    targetRow.querySelector<HTMLButtonElement>('.check-btn')!.click();
    await grid.updateComplete;
    expect(targetRow.classList.contains('selected')).toBe(true);
    expect(grid.shadowRoot!.querySelector('.header .th')).toBe(headerThBefore);
    expect(grid.shadowRoot!.querySelectorAll('.body .row')[0]).toBe(targetRow);
    expect(initialNodeSet.size).toBeGreaterThan(0);
  });
});
