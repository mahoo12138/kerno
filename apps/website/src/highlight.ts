/**
 * Lightweight, zero-dependency syntax highlighter for Kerno website code blocks.
 * Uses single-pass tokenization so generated <span class="tok-*"> markup is never
 * re-scanned or double-escaped.
 */

export type HighlightLang = 'auto' | 'html' | 'ts' | 'bash';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function span(cls: string, text: string): string {
  return `<span class="tok-${cls}">${esc(text)}</span>`;
}

function highlightTagInner(rawTag: string): string {
  // Matches: "<" or "</", tag name (including k-custom-element), attributes, and ">" or "/>"
  const m = rawTag.match(/^(\/?)([a-zA-Z][\w:-]*)([\s\S]*?)(\/?)$/);
  if (!m) return esc(rawTag);

  const [, slash, name, attrs, selfClose] = m;
  let out = `<span class="tok-punct">&lt;${slash ?? ''}</span>`;
  out += `<span class="tok-tag">${esc(name ?? '')}</span>`;

  if (attrs) {
    const attrRe =
      /([a-zA-Z_:@][\w:.-]*)(\s*=\s*)("[^"]*"|'[^']*'|\{[^}]*\})|([a-zA-Z_:@][\w:.-]+)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = attrRe.exec(attrs)) !== null) {
      if (match.index > last) out += esc(attrs.slice(last, match.index));
      if (match[2] !== undefined) {
        out += span('attr', match[1] ?? '');
        out += span('punct', match[2]);
        const val = match[3] ?? '';
        if (val.startsWith('{') && val.endsWith('}')) {
          out += `<span class="tok-punct">{</span>${highlightTs(val.slice(1, -1))}<span class="tok-punct">}</span>`;
        } else {
          out += span('string', val);
        }
      } else {
        out += span('attr', match[4] ?? '');
      }
      last = attrRe.lastIndex;
    }
    if (last < attrs.length) out += esc(attrs.slice(last));
  }

  out += `<span class="tok-punct">${selfClose ?? ''}&gt;</span>`;
  return out;
}

const TS_TOKEN_RE =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(<\/?[a-zA-Z][\w:-]*(?:\s+(?:[a-zA-Z_:@][\w:.-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\}))?))*\s*\/?>)|\b(import|export|from|const|let|var|function|return|if|else|new|type|interface|as|true|false|null|undefined|async|await|default|setup|lang)\b|\b(\d+(?:\.\d+)?)\b|\b([a-zA-Z_$][\w$]*)(?=\s*\()/g;

function highlightTs(code: string): string {
  TS_TOKEN_RE.lastIndex = 0;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = TS_TOKEN_RE.exec(code)) !== null) {
    if (m.index > last) out += esc(code.slice(last, m.index));

    if (m[1]) {
      out += span('comment', m[1]);
    } else if (m[2]) {
      out += span('string', m[2]);
    } else if (m[3]) {
      out += highlightTagInner(m[3].slice(1, -1));
    } else if (m[4]) {
      const kw = m[4];
      out += span(
        kw === 'true' || kw === 'false' || kw === 'null' || kw === 'undefined'
          ? 'number'
          : 'keyword',
        kw,
      );
    } else if (m[5]) {
      out += span('number', m[5]);
    } else if (m[6]) {
      out += span('fn', m[6]);
    }

    last = TS_TOKEN_RE.lastIndex;
  }

  if (last < code.length) out += esc(code.slice(last));
  return out;
}

const HTML_TOKEN_RE =
  /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][\w:-]*(?:\s+(?:[a-zA-Z_:@][\w:.-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\}))?))*\s*\/?>)/g;

function highlightHtml(code: string): string {
  HTML_TOKEN_RE.lastIndex = 0;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = HTML_TOKEN_RE.exec(code)) !== null) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    if (m[1]) {
      out += span('comment', m[1]);
    } else if (m[2]) {
      out += highlightTagInner(m[2].slice(1, -1));
    }
    last = HTML_TOKEN_RE.lastIndex;
  }

  if (last < code.length) out += esc(code.slice(last));
  return out;
}

function highlightBash(code: string): string {
  const re =
    /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:pnpm|npm|yarn|npx|git|cd|add|install|dev|build|test)\b)|(--?[\w-]+)|(@[\w-]+\/[\w-]+)/g;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(code)) !== null) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    if (m[1]) out += span('comment', m[1]);
    else if (m[2]) out += span('string', m[2]);
    else if (m[3]) out += span('keyword', m[3]);
    else if (m[4]) out += span('attr', m[4]);
    else if (m[5]) out += span('tag', m[5]);
    last = re.lastIndex;
  }

  if (last < code.length) out += esc(code.slice(last));
  return out;
}

function detectLang(code: string): Exclude<HighlightLang, 'auto'> {
  const trimmed = code.trim();
  if (/^(pnpm|npm|yarn|npx|git)\s+/.test(trimmed)) return 'bash';
  if (/\b(import|export|const|let|function|return)\b/.test(trimmed)) return 'ts';
  if (trimmed.startsWith('<')) return 'html';
  return 'ts';
}

export function highlightCode(code: string, lang: HighlightLang = 'auto'): string {
  const resolved = lang === 'auto' ? detectLang(code) : lang;
  switch (resolved) {
    case 'html':
      return highlightHtml(code);
    case 'bash':
      return highlightBash(code);
    case 'ts':
    default:
      return highlightTs(code);
  }
}
