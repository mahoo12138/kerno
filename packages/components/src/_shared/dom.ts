/**
 * Populates `el` with `text`, wrapping the first case-insensitive match of
 * `query` (already trimmed/lowercased or raw) in `<mark class="match">`.
 */
export function fillHighlight(el: HTMLElement, text: string, query: string): void {
  const q = query.trim().toLowerCase();
  if (!q) {
    el.textContent = text;
    return;
  }
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) {
    el.textContent = text;
    return;
  }
  if (idx > 0) el.append(text.slice(0, idx));
  const mark = document.createElement('mark');
  mark.className = 'match';
  mark.textContent = text.slice(idx, idx + q.length);
  el.append(mark);
  if (idx + q.length < text.length) {
    el.append(text.slice(idx + q.length));
  }
}
