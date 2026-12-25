// Standard (TC39) decorators store per-class data on `Symbol.metadata`. Not all
// runtimes ship it yet; this shim matches the key esbuild/TypeScript fall back to.
(Symbol as { metadata?: symbol }).metadata ??= Symbol.for('Symbol.metadata');

export type PropertyType =
  StringConstructor | NumberConstructor | BooleanConstructor | ObjectConstructor | ArrayConstructor;

export interface AttributeConverter<T = unknown> {
  fromAttribute?(value: string | null, type?: PropertyType): T;
  toAttribute?(value: T, type?: PropertyType): string | null;
}

export interface PropertyOptions<T = unknown> {
  /** Drives attribute ⇄ property conversion. Defaults to `String`. */
  type?: PropertyType;
  /**
   * Observed attribute name. Defaults to the kebab-cased property name;
   * `false` disables attribute observation.
   */
  attribute?: string | false;
  /** Write the property back to the attribute after each update. */
  reflect?: boolean;
  converter?: AttributeConverter<T>;
  /** Defaults to `!Object.is(value, old)`. */
  hasChanged?(value: T, old: T): boolean;
}

export interface PropertyDeclaration extends PropertyOptions {
  name: string;
  /** Resolved attribute name, or `null` when not observed. */
  attributeName: string | null;
  /** Internal reactive state (never an attribute, not public API). */
  state: boolean;
}

const PROPS = Symbol('kerno.props');

type Metadata = DecoratorMetadataObject & { [PROPS]?: Map<string, PropertyDeclaration> };

export const kebabCase = (name: string): string =>
  name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** Registers a declaration on the class metadata, inheriting the parent's map. */
export function declareProperty(
  metadata: DecoratorMetadataObject,
  name: string,
  options: PropertyOptions,
  state = false,
): PropertyDeclaration {
  const meta = metadata as Metadata;
  if (!Object.hasOwn(meta, PROPS)) meta[PROPS] = new Map(meta[PROPS]);
  const declaration: PropertyDeclaration = {
    ...options,
    name,
    state,
    attributeName:
      state || options.attribute === false
        ? null
        : typeof options.attribute === 'string'
          ? options.attribute
          : kebabCase(name),
  };
  meta[PROPS]!.set(name, declaration);
  return declaration;
}

/** Declarations for a class, including inherited ones. */
export function getPropertyDeclarations(ctor: object): ReadonlyMap<string, PropertyDeclaration> {
  const meta = (ctor as { [Symbol.metadata]?: Metadata | null })[Symbol.metadata];
  return meta?.[PROPS] ?? new Map();
}

export const defaultConverter: Required<AttributeConverter> = {
  fromAttribute(value, type) {
    if (type === Boolean) return value !== null;
    if (value === null) return null;
    if (type === Number) return Number(value);
    if (type === Object || type === Array) {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        return null;
      }
    }
    return value;
  },
  toAttribute(value, type) {
    return type === Boolean
      ? value
        ? ''
        : null
      : value == null
        ? null
        : type === Object || type === Array
          ? JSON.stringify(value)
          : String(value);
  },
};

export const notEqual = (value: unknown, old: unknown): boolean => !Object.is(value, old);

const VALUES = Symbol('kerno.values');

export type PropertySpecMap<T> = {
  readonly [K in keyof T]?: readonly [
    defaultValue: T[K],
    options?: PropertyOptions<T[K]>,
    isState?: boolean,
  ];
};

/**
 * Installs reactive prototype accessors and metadata declarations on `ctor`
 * without TC39 decorator runtime helpers (`tslib`).
 */
export function installProperties<
  T extends { requestUpdate(name?: PropertyKey, oldValue?: unknown): void },
>(ctor: { readonly prototype: T }, specs: PropertySpecMap<T>): void {
  const metaKey = Symbol.metadata;
  const rec = ctor as unknown as Record<symbol, DecoratorMetadataObject | null>;
  const meta = (
    Object.hasOwn(ctor, metaKey) && rec[metaKey]
      ? rec[metaKey]
      : Object.create(
          (Object.getPrototypeOf(ctor) as Record<symbol, DecoratorMetadataObject | null>)?.[
            metaKey
          ] ?? null,
        )
  ) as DecoratorMetadataObject;
  rec[metaKey] = meta;

  for (const [key, spec] of Object.entries(specs) as [
    string,
    readonly [unknown, PropertyOptions?, boolean?],
  ][]) {
    if (!spec) continue;
    const [defaultValue, options = {}, isState = false] = spec;
    declareProperty(meta, key, options, isState);
    if (key.startsWith('#')) continue;
    const hasChanged = options.hasChanged ?? notEqual;
    Object.defineProperty(ctor.prototype, key, {
      configurable: true,
      enumerable: true,
      get(this: T & { [VALUES]?: Record<string, unknown> }) {
        const store = this[VALUES];
        return store && key in store ? store[key] : defaultValue;
      },
      set(this: T & { [VALUES]?: Record<string, unknown> }, value: unknown) {
        const store = (this[VALUES] ??= {});
        const old = key in store ? store[key] : defaultValue;
        if (!hasChanged(value, old)) return;
        store[key] = value;
        this.requestUpdate(key, old);
      },
    });
  }
}
