import { HTMLElementBase } from './env.js';
import {
  defaultConverter,
  getPropertyDeclarations,
  type PropertyDeclaration,
} from './properties.js';
import { adoptStyles, type CSSInput } from './styles.js';

/** Changed properties of an update cycle, mapped to their previous values. */
export type PropertyValues = Map<PropertyKey, unknown>;

/**
 * Reusable behavior attached to a host element (focus rings, pointer tracking,
 * visual effects…). Lets cross-cutting logic live outside component classes.
 */
export interface ReactiveController {
  hostConnected?(): void;
  hostDisconnected?(): void;
  /** Before the host's `update()`. */
  hostUpdate?(): void;
  /** After the host's `updated()`. */
  hostUpdated?(): void;
  /** When an observed attribute on the host changes. */
  hostAttributeChanged?(name: string, oldValue: string | null, newValue: string | null): void;
}

export interface ReactiveControllerHost {
  addController(controller: ReactiveController): void;
  removeController(controller: ReactiveController): void;
  requestUpdate(): void;
  readonly updateComplete: Promise<void>;
}

export const ARIA_FORWARDED_ATTRIBUTES = [
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-description',
] as const;

export function setAttr(el: Element, name: string, value: string | null): void {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}
const templates = new WeakMap<object, HTMLTemplateElement>();
const attributeMaps = new WeakMap<object, Map<string, PropertyDeclaration>>();

function attributeMap(ctor: object): Map<string, PropertyDeclaration> {
  let map = attributeMaps.get(ctor);
  if (!map) {
    map = new Map();
    for (const decl of getPropertyDeclarations(ctor).values()) {
      if (decl.attributeName) map.set(decl.attributeName, decl);
    }
    attributeMaps.set(ctor, map);
  }
  return map;
}

interface CommittedUpdate {
  readonly el: KernoElement;
  readonly changed: PropertyValues;
  readonly isFirst: boolean;
}

/**
 * Base class for every Kerno element.
 *
 * Rendering model: the static `template` is parsed once per class and cloned
 * into the shadow root once per instance. Updates are batched into a shared
 * two-phase microtask queue and applied imperatively in `update()` — no virtual
 * DOM, no template engine.
 *
 * Lifecycle (per update): `willUpdate` → attribute reflection → `update` →
 * `firstUpdated` (first time only) → `updated`.
 */
export abstract class KernoElement extends HTMLElementBase implements ReactiveControllerHost {
  /** Styles adopted into every instance's shadow root. */
  static styles?: CSSInput;
  /** Static shadow DOM markup, stamped once per instance. */
  static template = '';
  static shadowRootOptions: ShadowRootInit = { mode: 'open' };
  /** Opts into observing `aria-*` forwarding attributes natively without a `MutationObserver`. */
  static observeAriaAttributes = false;

  static readonly #q = new Set<KernoElement>();
  static readonly #pq = new Map<KernoElement, CommittedUpdate>();
  static #sched = false;

  static #plan(): void {
    if (this.#sched) return;
    this.#sched = true;
    queueMicrotask(() => this.#flush());
  }

  static #flush(): void {
    this.#sched = false;
    let err: unknown;
    let fail = false;
    const guard = (fn: () => void): void => {
      try {
        fn();
      } catch (e) {
        if (!fail) {
          fail = true;
          err = e;
        }
      }
    };

    for (const el of [...this.#q]) {
      this.#q.delete(el);
      const prev = this.#pq.get(el);
      if (prev) {
        this.#pq.delete(el);
        guard(() => el.#post(prev.changed, prev.isFirst));
      }
      guard(() => {
        const entry = el.#write();
        if (entry) this.#pq.set(el, entry);
      });
    }

    for (const { el, changed, isFirst } of [...this.#pq.values()]) {
      this.#pq.delete(el);
      guard(() => el.#post(changed, isFirst));
      el.#settle();
    }

    if (this.#q.size || this.#pq.size) this.#plan();
    if (fail) throw err;
  }

  static get observedAttributes(): string[] {
    const keys = [...attributeMap(this).keys()];
    if (this.observeAriaAttributes) {
      for (const attr of ARIA_FORWARDED_ATTRIBUTES) if (!keys.includes(attr)) keys.push(attr);
    }
    return keys;
  }

  readonly internals: ElementInternals;
  readonly renderRoot: ShadowRoot;

  #chg: PropertyValues = new Map();
  #dirty = new Set<PropertyKey>();
  #pend = false;
  #upd = false;
  #ready = false;
  #ctrls = new Set<ReactiveController>();
  #refl: string | null = null;
  #done: { promise: Promise<void>; resolve: () => void } | null = null;
  #hyd = false;

  constructor() {
    super();
    const ctor = this.constructor as typeof KernoElement;
    this.internals = this.attachInternals();
    const declarative = this.internals.shadowRoot;
    this.#hyd = declarative !== null;
    this.renderRoot = declarative ?? this.attachShadow(ctor.shadowRootOptions);
    adoptStyles(this.renderRoot, ctor.styles);
    for (const key of getPropertyDeclarations(ctor).keys()) {
      this.#chg.set(key, undefined);
    }
    this.#enq();
  }

  /** Resolves once pending updates (including deferred post-update hooks) have been applied. */
  get updateComplete(): Promise<void> {
    if (!this.#pend && !KernoElement.#pq.has(this)) return Promise.resolve();
    if (!this.#done) {
      let resolve!: () => void;
      this.#done = { promise: new Promise<void>((r) => (resolve = r)), resolve };
    }
    return this.#done.promise;
  }

  get hasUpdated(): boolean {
    return this.#upd;
  }

  addController(controller: ReactiveController): void {
    this.#ctrls.add(controller);
    if (this.isConnected) controller.hostConnected?.();
  }

  removeController(controller: ReactiveController): void {
    this.#ctrls.delete(controller);
  }

  /**
   * Schedules an update. Called automatically by `@prop`/`@state` setters;
   * call manually after mutating non-reactive data.
   */
  requestUpdate(name?: PropertyKey, oldValue?: unknown, markDirty = true): void {
    if (name !== undefined) {
      if (!this.#chg.has(name)) this.#chg.set(name, oldValue);
      if (markDirty) this.#dirty.add(name);
    }
    this.#enq();
  }

  #enq(): void {
    this.#pend = true;
    if (this.#upd || this.#ready) {
      KernoElement.#q.add(this);
      KernoElement.#plan();
    }
  }

  connectedCallback(): void {
    if (!this.#ready) {
      this.#upProps();
      this.#init();
    }
    for (const c of this.#ctrls) c.hostConnected?.();
    if (this.#pend && !this.#upd) {
      KernoElement.#q.delete(this);
      const entry = this.#write();
      if (entry) {
        KernoElement.#pq.set(this, entry);
        KernoElement.#plan();
      }
    } else if (this.#pend) {
      KernoElement.#q.add(this);
      KernoElement.#plan();
    }
  }

  disconnectedCallback(): void {
    for (const c of this.#ctrls) c.hostDisconnected?.();
  }

  attributeChangedCallback(attribute: string, old: string | null, value: string | null): void {
    if (old === value || attribute === this.#refl) return;
    const decl = attributeMap(this.constructor).get(attribute);
    if (decl) {
      const converter = decl.converter?.fromAttribute ?? defaultConverter.fromAttribute;
      (this as Record<string, unknown>)[decl.name] = converter(value, decl.type);
    }
    for (const c of this.#ctrls) {
      c.hostAttributeChanged?.(attribute, old, value);
    }
  }

  // ---------------------------------------------------------------------------
  // Overridable hooks
  // ---------------------------------------------------------------------------

  /** Creates the initial shadow DOM. Defaults to cloning the static `template`. */
  protected render(): Node | null {
    const ctor = this.constructor as typeof KernoElement;
    if (!ctor.template) return null;
    let template = templates.get(ctor);
    if (!template) {
      template = document.createElement('template');
      template.innerHTML = ctor.template;
      templates.set(ctor, template);
    }
    return template.content.cloneNode(true);
  }

  /**
   * Runs once, after the shadow DOM exists (stamped or hydrated from SSR) and
   * before the first update. Query internal nodes and bind listeners here.
   */
  protected setup(): void {}

  /** Compute derived state before rendering. Property sets here do not re-trigger. */
  protected willUpdate(_changed: PropertyValues): void {}

  /** Apply state to the DOM. */
  protected update(_changed: PropertyValues): void {}

  protected firstUpdated(_changed: PropertyValues): void {}

  protected updated(_changed: PropertyValues): void {}

  // ---------------------------------------------------------------------------

  #init(): void {
    this.#ready = true;
    if (!this.#hyd) {
      const content = this.render();
      if (content) this.renderRoot.append(content);
    }
    this.setup();
  }

  /** Re-applies values set on the instance before the element was upgraded. */
  #upProps(): void {
    const self = this as Record<string, unknown>;
    for (const name of getPropertyDeclarations(this.constructor).keys()) {
      if (Object.hasOwn(this, name)) {
        const value = self[name];
        delete self[name];
        self[name] = value;
      }
    }
  }

  #write(): CommittedUpdate | null {
    if (!this.#pend || (!this.#upd && !this.#ready)) return null;

    let committed = false;
    try {
      this.willUpdate(this.#chg);
      const changed = this.#chg;
      const dirty = this.#dirty;
      this.#chg = new Map();
      this.#dirty = new Set();
      this.#pend = false;
      committed = true;

      for (const c of this.#ctrls) c.hostUpdate?.();
      this.#reflect(changed, dirty);
      this.update(changed);
      const isFirst = !this.#upd;
      if (isFirst) this.#upd = true;
      return { el: this, changed, isFirst };
    } catch (error) {
      if (!committed) {
        this.#chg = new Map();
        this.#dirty = new Set();
        this.#pend = false;
      }
      this.#settle();
      throw error;
    }
  }

  #post(changed: PropertyValues, isFirst: boolean): void {
    if (isFirst) this.firstUpdated(changed);
    for (const c of this.#ctrls) c.hostUpdated?.();
    this.updated(changed);
  }

  #settle(): void {
    if (!this.#pend && !KernoElement.#pq.has(this) && this.#done) {
      this.#done.resolve();
      this.#done = null;
    }
  }

  #reflect(changed: PropertyValues, dirty: ReadonlySet<PropertyKey>): void {
    const decls = getPropertyDeclarations(this.constructor);
    for (const name of changed.keys()) {
      const decl = decls.get(name as string);
      const attr = decl?.reflect ? decl.attributeName : null;
      if (!decl || !attr) continue;
      const value = (decl.converter?.toAttribute ?? defaultConverter.toAttribute)(
        (this as Record<string, unknown>)[decl.name],
        decl.type,
      );
      if (value === '' && decl.type !== Boolean && !dirty.has(name) && !this.hasAttribute(attr)) {
        continue;
      }
      this.#refl = attr;
      setAttr(this, attr, value);
      this.#refl = null;
    }
  }
}
