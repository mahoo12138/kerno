import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const EN_LOCALE_PATH = join(ROOT, 'packages/core/src/locales/en.ts');

const PREFIX = 'k';
const kebab = (segment) => segment.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const toVarName = (path) => `--${PREFIX}-${path.split('.').map(kebab).join('-')}`;
const toTokenExpr = (path, fallback) =>
  fallback !== undefined ? `var(${toVarName(path)}, ${fallback})` : `var(${toVarName(path)})`;

let cachedEnAstMap = null;

function getEnAstMap() {
  if (cachedEnAstMap) return cachedEnAstMap;
  const raw = readFileSync(EN_LOCALE_PATH, 'utf8');
  const transpiled = ts.transpileModule(raw, {
    fileName: EN_LOCALE_PATH,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  });
  const sf = ts.createSourceFile('en.js', transpiled.outputText, ts.ScriptTarget.ES2022, true);
  const map = new Map();
  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (
        ts.isIdentifier(decl.name) &&
        decl.name.text === 'enMessages' &&
        decl.initializer &&
        ts.isObjectLiteralExpression(decl.initializer)
      ) {
        for (const prop of decl.initializer.properties) {
          if (ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name)) {
            map.set(prop.name.text, prop.initializer);
          }
        }
      }
    }
  }
  cachedEnAstMap = map;
  return map;
}

function cloneEnExpr(node, f) {
  if (ts.isStringLiteral(node)) return f.createStringLiteral(node.text);
  if (ts.isNoSubstitutionTemplateLiteral(node)) {
    return f.createNoSubstitutionTemplateLiteral(node.text);
  }
  if (ts.isNumericLiteral(node)) return f.createNumericLiteral(node.text);
  if (ts.isIdentifier(node)) return f.createIdentifier(node.text);
  if (ts.isParenthesizedExpression(node)) {
    return f.createParenthesizedExpression(cloneEnExpr(node.expression, f));
  }
  if (ts.isTemplateExpression(node)) {
    return f.createTemplateExpression(
      f.createTemplateHead(node.head.text),
      node.templateSpans.map((span) =>
        f.createTemplateSpan(
          cloneEnExpr(span.expression, f),
          ts.isTemplateMiddle(span.literal)
            ? f.createTemplateMiddle(span.literal.text)
            : f.createTemplateTail(span.literal.text),
        ),
      ),
    );
  }
  if (ts.isBinaryExpression(node)) {
    return f.createBinaryExpression(
      cloneEnExpr(node.left, f),
      node.operatorToken.kind,
      cloneEnExpr(node.right, f),
    );
  }
  if (ts.isConditionalExpression(node)) {
    return f.createConditionalExpression(
      cloneEnExpr(node.condition, f),
      f.createToken(ts.SyntaxKind.QuestionToken),
      cloneEnExpr(node.whenTrue, f),
      f.createToken(ts.SyntaxKind.ColonToken),
      cloneEnExpr(node.whenFalse, f),
    );
  }
  if (ts.isArrowFunction(node)) {
    return f.createArrowFunction(
      undefined,
      undefined,
      node.parameters.map((p) =>
        f.createParameterDeclaration(
          undefined,
          p.dotDotDotToken ? f.createToken(ts.SyntaxKind.DotDotDotToken) : undefined,
          f.createIdentifier(ts.isIdentifier(p.name) ? p.name.text : p.name.getText()),
        ),
      ),
      undefined,
      f.createToken(ts.SyntaxKind.EqualsGreaterThanToken),
      cloneEnExpr(node.body, f),
    );
  }
  throw new Error(`[kerno-transform] Unsupported AST node in en.ts: ${ts.SyntaxKind[node.kind]}`);
}

function isTokenModule(spec, normFile) {
  if (spec === '@kerno/tokens') return true;
  if (normFile.includes('/packages/tokens/src/')) {
    return spec === './css-vars.js' || spec === '../css-vars.js';
  }
  return false;
}

function collectStaticMessageKeys(expr, out, fileName) {
  if (ts.isStringLiteral(expr)) {
    out.add(expr.text);
    return;
  }
  if (ts.isConditionalExpression(expr)) {
    collectStaticMessageKeys(expr.whenTrue, out, fileName);
    collectStaticMessageKeys(expr.whenFalse, out, fileName);
    return;
  }
  throw new Error(
    `[kerno-transform] Non-static i18n message key in ${fileName} (inline a string literal or conditional expression).`,
  );
}

function collectReferencedIdentifiers(statements) {
  const used = new Set();

  function walk(node, parent) {
    if (ts.isIdentifier(node)) {
      const nonRef =
        parent &&
        ((ts.isPropertyAccessExpression(parent) && parent.name === node) ||
          (ts.isPropertyAssignment(parent) && parent.name === node) ||
          ((ts.isMethodDeclaration(parent) ||
            ts.isPropertyDeclaration(parent) ||
            ts.isGetAccessorDeclaration(parent) ||
            ts.isSetAccessorDeclaration(parent) ||
            ts.isAutoAccessorPropertyDeclaration(parent) ||
            ts.isPropertySignature(parent) ||
            ts.isMethodSignature(parent)) &&
            parent.name === node) ||
          (ts.isBindingElement(parent) && parent.propertyName === node) ||
          (ts.isParameter(parent) && parent.name === node) ||
          (ts.isVariableDeclaration(parent) && parent.name === node));
      if (!nonRef) used.add(node.text);
    }
    ts.forEachChild(node, (child) => walk(child, node));
  }

  for (const stmt of statements) {
    if (ts.isImportDeclaration(stmt)) continue;
    walk(stmt, undefined);
  }
  return used;
}

function buildPrivateStateMembers(f, rawName, initExpr, optionsExpr) {
  const bare = rawName.slice(1);
  const privId = f.createPrivateIdentifier(rawName);
  const backingId = f.createPrivateIdentifier(`#_${bare}`);
  const valId = f.createIdentifier('v');
  const oldId = f.createIdentifier('old');

  const backingField = f.createPropertyDeclaration(
    undefined,
    backingId,
    undefined,
    undefined,
    initExpr,
  );

  const getter = f.createGetAccessorDeclaration(
    undefined,
    privId,
    [],
    undefined,
    f.createBlock(
      [f.createReturnStatement(f.createPropertyAccessExpression(f.createThis(), backingId))],
      true,
    ),
  );

  const notIdentical = f.createPrefixUnaryExpression(
    ts.SyntaxKind.ExclamationToken,
    f.createCallExpression(
      f.createPropertyAccessExpression(f.createIdentifier('Object'), 'is'),
      undefined,
      [valId, oldId],
    ),
  );

  const setterStmts = [
    f.createVariableStatement(
      undefined,
      f.createVariableDeclarationList(
        [
          f.createVariableDeclaration(
            oldId,
            undefined,
            undefined,
            f.createPropertyAccessExpression(f.createThis(), backingId),
          ),
        ],
        ts.NodeFlags.Const,
      ),
    ),
  ];

  let condition = notIdentical;
  if (optionsExpr) {
    const hcId = f.createIdentifier('hc');
    setterStmts.push(
      f.createVariableStatement(
        undefined,
        f.createVariableDeclarationList(
          [
            f.createVariableDeclaration(
              hcId,
              undefined,
              undefined,
              f.createPropertyAccessChain(
                f.createParenthesizedExpression(optionsExpr),
                f.createToken(ts.SyntaxKind.QuestionDotToken),
                'hasChanged',
              ),
            ),
          ],
          ts.NodeFlags.Const,
        ),
      ),
    );
    condition = f.createConditionalExpression(
      hcId,
      f.createToken(ts.SyntaxKind.QuestionToken),
      f.createCallExpression(hcId, undefined, [valId, oldId]),
      f.createToken(ts.SyntaxKind.ColonToken),
      notIdentical,
    );
  }

  setterStmts.push(
    f.createIfStatement(
      condition,
      f.createBlock(
        [
          f.createExpressionStatement(
            f.createBinaryExpression(
              f.createPropertyAccessExpression(f.createThis(), backingId),
              ts.SyntaxKind.EqualsToken,
              valId,
            ),
          ),
          f.createExpressionStatement(
            f.createCallExpression(
              f.createPropertyAccessExpression(f.createThis(), 'requestUpdate'),
              undefined,
              [f.createStringLiteral(rawName), oldId],
            ),
          ),
        ],
        true,
      ),
    ),
  );

  const setter = f.createSetAccessorDeclaration(
    undefined,
    privId,
    [f.createParameterDeclaration(undefined, undefined, valId)],
    f.createBlock(setterStmts, true),
  );

  return [backingField, getter, setter];
}

export function createKernoTransformer(fileName) {
  const norm = fileName.replace(/\\/g, '/');
  const isTest = norm.endsWith('.test.ts');
  const inCore = norm.includes('/packages/core/');
  const isCssVars = norm.endsWith('/packages/tokens/src/css-vars.ts');

  const foldTokens = !isCssVars && !isTest;
  const compileProps = !inCore && norm.includes('/packages/');
  const scopeI18n =
    !isTest && !inCore && !norm.includes('/packages/tokens/') && norm.includes('/packages/');

  return (context) => {
    const f = context.factory;

    return (sf) => {
      const tokenLocals = new Set();
      const tokenNameLocals = new Set();
      const propLocals = new Set();
      const stateLocals = new Set();
      const localizeLocals = new Set();
      const translateLocals = new Set();
      let installPropsLocal = null;
      let seedDefaultsLocal = null;

      for (const stmt of sf.statements) {
        if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue;
        const clause = stmt.importClause;
        if (
          !clause ||
          clause.isTypeOnly ||
          !clause.namedBindings ||
          !ts.isNamedImports(clause.namedBindings)
        ) {
          continue;
        }
        const mod = stmt.moduleSpecifier.text;
        if (foldTokens && isTokenModule(mod, norm)) {
          for (const spec of clause.namedBindings.elements) {
            if (spec.isTypeOnly) continue;
            const imported = (spec.propertyName ?? spec.name).text;
            if (imported === 'token') tokenLocals.add(spec.name.text);
            else if (imported === 'tokenName') tokenNameLocals.add(spec.name.text);
          }
        } else if (mod === '@kerno/core') {
          for (const spec of clause.namedBindings.elements) {
            if (spec.isTypeOnly) continue;
            const imported = (spec.propertyName ?? spec.name).text;
            if (compileProps && imported === 'prop') propLocals.add(spec.name.text);
            else if (compileProps && imported === 'state') stateLocals.add(spec.name.text);
            else if (scopeI18n && imported === 'LocalizeController')
              localizeLocals.add(spec.name.text);
            else if (scopeI18n && imported === 'translate') translateLocals.add(spec.name.text);
            else if (imported === 'installProperties') installPropsLocal = spec.name.text;
          }
        } else if (mod === '@kerno/core/i18n-core') {
          for (const spec of clause.namedBindings.elements) {
            if (spec.isTypeOnly) continue;
            const imported = (spec.propertyName ?? spec.name).text;
            if (imported === 'seedDefaults') seedDefaultsLocal = spec.name.text;
          }
        }
      }

      let needsInstallProps = false;
      const seededKeys = new Set();

      const visit = (node) => {
        // 1. Fold static token('...') / tokenName('...') calls
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
          const callee = node.expression.text;
          if (tokenLocals.has(callee)) {
            const [arg0, arg1] = node.arguments;
            if (
              arg0 &&
              ts.isStringLiteral(arg0) &&
              (node.arguments.length === 1 ||
                (node.arguments.length === 2 && arg1 && ts.isStringLiteral(arg1)))
            ) {
              return f.createStringLiteral(toTokenExpr(arg0.text, arg1?.text));
            }
          } else if (tokenNameLocals.has(callee)) {
            const [arg0] = node.arguments;
            if (node.arguments.length === 1 && arg0 && ts.isStringLiteral(arg0)) {
              return f.createStringLiteral(toVarName(arg0.text));
            }
          }
        }

        // 2. Collect i18n message keys from .term(...) and translate(lang, key, ...)
        if (scopeI18n && ts.isCallExpression(node)) {
          if (
            ts.isPropertyAccessExpression(node.expression) &&
            node.expression.name.text === 'term' &&
            node.arguments[0]
          ) {
            collectStaticMessageKeys(node.arguments[0], seededKeys, norm);
          } else if (
            ts.isIdentifier(node.expression) &&
            translateLocals.has(node.expression.text) &&
            node.arguments[1]
          ) {
            collectStaticMessageKeys(node.arguments[1], seededKeys, norm);
          }
        }

        // 3. Compile @prop() / @state() auto-accessors on classes into installProperties
        if (
          compileProps &&
          (propLocals.size > 0 || stateLocals.size > 0) &&
          ts.isClassDeclaration(node)
        ) {
          const specs = [];
          const nextMembers = [];

          for (const member of node.members) {
            const decs = ts.canHaveDecorators(member) ? ts.getDecorators(member) : undefined;
            if (!decs || decs.length === 0 || !ts.isAutoAccessorPropertyDeclaration(member)) {
              nextMembers.push(ts.visitEachChild(member, visit, context));
              continue;
            }

            let matchedKind = null;
            let optionsExpr = undefined;
            const otherDecs = [];

            for (const dec of decs) {
              const expr = dec.expression;
              const decId = ts.isCallExpression(expr)
                ? ts.isIdentifier(expr.expression)
                  ? expr.expression.text
                  : null
                : ts.isIdentifier(expr)
                  ? expr.text
                  : null;
              if (decId && (propLocals.has(decId) || stateLocals.has(decId))) {
                matchedKind = stateLocals.has(decId) ? 'state' : 'prop';
                if (ts.isCallExpression(expr) && expr.arguments[0]) {
                  optionsExpr = ts.visitNode(expr.arguments[0], visit);
                }
              } else {
                otherDecs.push(dec);
              }
            }

            if (!matchedKind || otherDecs.length > 0) {
              nextMembers.push(ts.visitEachChild(member, visit, context));
              continue;
            }

            const isState = matchedKind === 'state';
            const initExpr = member.initializer
              ? ts.visitNode(member.initializer, visit)
              : f.createIdentifier('undefined');

            if (ts.isIdentifier(member.name)) {
              specs.push({
                keyNode: f.createIdentifier(member.name.text),
                initExpr,
                optionsExpr,
                isState,
              });
            } else if (ts.isPrivateIdentifier(member.name)) {
              const rawName = member.name.text;
              specs.push({
                keyNode: f.createStringLiteral(rawName),
                initExpr: f.createIdentifier('undefined'),
                optionsExpr,
                isState: true,
              });
              nextMembers.push(...buildPrivateStateMembers(f, rawName, initExpr, optionsExpr));
            } else {
              nextMembers.push(ts.visitEachChild(member, visit, context));
            }
          }

          if (specs.length > 0) {
            needsInstallProps = true;
            const installFnId = f.createIdentifier(installPropsLocal ?? 'installProperties');
            const propAssignments = specs.map(({ keyNode, initExpr, optionsExpr, isState }) => {
              const elements = isState
                ? [initExpr, optionsExpr ?? f.createObjectLiteralExpression([]), f.createTrue()]
                : optionsExpr
                  ? [initExpr, optionsExpr]
                  : [initExpr];
              return f.createPropertyAssignment(
                keyNode,
                f.createArrayLiteralExpression(elements, false),
              );
            });

            nextMembers.push(
              f.createClassStaticBlockDeclaration(
                f.createBlock(
                  [
                    f.createExpressionStatement(
                      f.createCallExpression(installFnId, undefined, [
                        f.createThis(),
                        f.createObjectLiteralExpression(propAssignments, true),
                      ]),
                    ),
                  ],
                  true,
                ),
              ),
            );

            return f.updateClassDeclaration(
              node,
              node.modifiers,
              node.name,
              node.typeParameters,
              node.heritageClauses,
              nextMembers,
            );
          }
        }

        return ts.visitEachChild(node, visit, context);
      };

      const transformedStmts = [];
      for (const stmt of sf.statements) {
        if (ts.isImportDeclaration(stmt)) {
          transformedStmts.push(stmt);
        } else {
          transformedStmts.push(ts.visitNode(stmt, visit));
        }
      }

      const needsSeedDefaults = scopeI18n && seededKeys.size > 0;
      const usedIds = collectReferencedIdentifiers(transformedStmts);
      const prunableCandidates = new Set([
        ...tokenLocals,
        ...tokenNameLocals,
        ...propLocals,
        ...stateLocals,
      ]);

      const i18nCoreRewrites = [];
      let addedInstallProps = false;
      const finalStmts = [];
      let lastImportIndex = -1;

      for (const stmt of transformedStmts) {
        if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) {
          finalStmts.push(stmt);
          continue;
        }
        const clause = stmt.importClause;
        const mod = stmt.moduleSpecifier.text;

        if (
          !clause ||
          clause.isTypeOnly ||
          !clause.namedBindings ||
          !ts.isNamedImports(clause.namedBindings)
        ) {
          finalStmts.push(stmt);
          lastImportIndex = finalStmts.length - 1;
          continue;
        }

        const isTokenMod = foldTokens && isTokenModule(mod, norm);
        const isCoreMod = mod === '@kerno/core';

        if (!isTokenMod && !isCoreMod) {
          finalStmts.push(stmt);
          lastImportIndex = finalStmts.length - 1;
          continue;
        }

        let mutated = false;
        const nextSpecs = [];

        for (const spec of clause.namedBindings.elements) {
          if (spec.isTypeOnly) continue;
          const local = spec.name.text;
          if (prunableCandidates.has(local) && !usedIds.has(local)) {
            mutated = true;
            continue;
          }
          if (isCoreMod && scopeI18n && localizeLocals.has(local)) {
            mutated = true;
            i18nCoreRewrites.push(
              f.createImportSpecifier(
                false,
                f.createIdentifier('ScopedLocalizeController'),
                f.createIdentifier(local),
              ),
            );
            continue;
          }
          if (isCoreMod && scopeI18n && translateLocals.has(local)) {
            mutated = true;
            i18nCoreRewrites.push(
              f.createImportSpecifier(
                false,
                f.createIdentifier('translateScoped'),
                f.createIdentifier(local),
              ),
            );
            continue;
          }
          nextSpecs.push(spec);
        }

        if (isCoreMod && !addedInstallProps && needsInstallProps && !installPropsLocal) {
          addedInstallProps = true;
          mutated = true;
          nextSpecs.push(
            f.createImportSpecifier(false, undefined, f.createIdentifier('installProperties')),
          );
        }

        if (!mutated) {
          finalStmts.push(stmt);
          lastImportIndex = finalStmts.length - 1;
          continue;
        }

        if (!clause.name && nextSpecs.length === 0) {
          continue;
        }

        const updatedStmt = f.updateImportDeclaration(
          stmt,
          stmt.modifiers,
          f.updateImportClause(
            clause,
            clause.isTypeOnly,
            clause.name,
            f.updateNamedImports(clause.namedBindings, nextSpecs),
          ),
          stmt.moduleSpecifier,
          stmt.attributes,
        );
        finalStmts.push(updatedStmt);
        lastImportIndex = finalStmts.length - 1;
      }

      if (!addedInstallProps && needsInstallProps && !installPropsLocal) {
        const coreImport = f.createImportDeclaration(
          undefined,
          f.createImportClause(
            false,
            undefined,
            f.createNamedImports([
              f.createImportSpecifier(false, undefined, f.createIdentifier('installProperties')),
            ]),
          ),
          f.createStringLiteral('@kerno/core'),
        );
        finalStmts.splice(lastImportIndex + 1, 0, coreImport);
        lastImportIndex++;
      }

      if (i18nCoreRewrites.length > 0 || (needsSeedDefaults && !seedDefaultsLocal)) {
        const i18nSpecs = [...i18nCoreRewrites];
        if (needsSeedDefaults && !seedDefaultsLocal) {
          i18nSpecs.push(
            f.createImportSpecifier(false, undefined, f.createIdentifier('seedDefaults')),
          );
        }
        const i18nImport = f.createImportDeclaration(
          undefined,
          f.createImportClause(false, undefined, f.createNamedImports(i18nSpecs)),
          f.createStringLiteral('@kerno/core/i18n-core'),
        );
        finalStmts.splice(lastImportIndex + 1, 0, i18nImport);
        lastImportIndex++;
      }

      if (needsSeedDefaults) {
        const enMap = getEnAstMap();
        const seedEntries = [];
        for (const key of seededKeys) {
          const astExpr = enMap.get(key);
          if (!astExpr) {
            throw new Error(`[kerno-transform] Unknown i18n key "${key}" referenced in ${norm}`);
          }
          seedEntries.push(
            f.createPropertyAssignment(f.createIdentifier(key), cloneEnExpr(astExpr, f)),
          );
        }
        const seedCall = f.createExpressionStatement(
          f.createCallExpression(
            f.createIdentifier(seedDefaultsLocal ?? 'seedDefaults'),
            undefined,
            [f.createObjectLiteralExpression(seedEntries, true)],
          ),
        );
        finalStmts.splice(lastImportIndex + 1, 0, seedCall);
      }

      return f.updateSourceFile(sf, finalStmts);
    };
  };
}

const FAST_CHECK =
  /(?:@[A-Za-z_$]|\btoken(?:Name)?\s*\(|\bLocalizeController\b|\.term\s*\(|\btranslate\s*\()/;

export function transformKernoSource(code, fileName, { forceEmit = false } = {}) {
  if (!forceEmit && !FAST_CHECK.test(code)) {
    return null;
  }
  const result = ts.transpileModule(code, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      useDefineForClassFields: true,
      verbatimModuleSyntax: true,
      sourceMap: true,
      inlineSources: !forceEmit,
    },
    transformers: {
      before: [createKernoTransformer(fileName)],
    },
  });
  return {
    code: result.outputText,
    map: result.sourceMapText ?? null,
  };
}
