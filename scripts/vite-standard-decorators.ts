import type { Plugin } from 'vite';
import { transformKernoSource } from './kerno-transform.mjs';

/**
 * Compiles Kerno TypeScript sources during Vite dev/build/test using the exact
 * same compile-time AST pipeline as `dist/` (`@prop`/`@state` → `installProperties`,
 * `token()`/`tokenName()` constant folding, and per-component i18n scoping).
 */
export function standardDecorators(): Plugin {
  return {
    name: 'kerno:standard-decorators',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0]!;
      if (!/\.[cm]?ts$/.test(file) || file.includes('/node_modules/')) {
        return null;
      }
      return transformKernoSource(code, file);
    },
  };
}
