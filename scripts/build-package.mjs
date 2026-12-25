#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { transformKernoSource } from './kerno-transform.mjs';

const pkgDir = process.cwd();
const srcDir = resolve(pkgDir, 'src');
const distDir = resolve(pkgDir, 'dist');

function walkTsFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkTsFiles(full, out);
    } else if (
      entry.name.endsWith('.ts') &&
      !entry.name.endsWith('.d.ts') &&
      !entry.name.endsWith('.test.ts')
    ) {
      out.push(full);
    }
  }
  return out;
}

for (const srcFile of walkTsFiles(srcDir)) {
  const rel = relative(srcDir, srcFile).replace(/\.ts$/, '.js');
  const outJs = join(distDir, rel);
  const outMap = `${outJs}.map`;
  const outDir = dirname(outJs);
  mkdirSync(outDir, { recursive: true });

  const source = readFileSync(srcFile, 'utf8');
  const result = transformKernoSource(source, srcFile, { forceEmit: true });

  const jsFileName = basename(outJs);
  const jsCode = result.code.replace(
    /\/\/# sourceMappingURL=.*$/m,
    `//# sourceMappingURL=${jsFileName}.map`,
  );
  writeFileSync(outJs, jsCode, 'utf8');

  if (result.map) {
    const parsedMap = JSON.parse(result.map);
    parsedMap.file = jsFileName;
    parsedMap.sources = [relative(outDir, srcFile).replace(/\\/g, '/')];
    writeFileSync(outMap, JSON.stringify(parsedMap), 'utf8');
  }
}
