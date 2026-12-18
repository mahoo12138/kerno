import { isServer, type ReactiveController, type ReactiveControllerHost } from '@kerno/core';
import { prefersReducedMotion } from '../motion/index.js';

export type TiltMode = 'absolute' | 'relative';

export interface PressureOptions {
  /** Tilt calculation mode: `'absolute'` (physical pixel sink depth) or `'relative'` (maxTilt degrees). */
  mode?: TiltMode;
  /** Maximum tilt angle in degrees at edges (used in `'relative'` mode). Defaults to `4`. */
  maxTilt?: number;
  /** Physical edge depression depth in pixels (used in `'absolute'` mode). Defaults to `1.5`. */
  depth?: number;
  /** Center Z depression depth in pixels (used in `'absolute'` mode). Defaults to `0.8`. */
  zoom?: number;
  /** Invert tilt direction (pull toward viewer instead of pushing away). Defaults to `false`. */
  invert?: boolean;
  /** Scale factor when pressed at center (used in `'relative'` mode). Defaults to `0.985`. */
  pressScale?: number;
  /** Perspective distance in pixels. Defaults to `600`. */
  perspective?: number;
  /** Optional custom transform writer (avoids mutating `host.style.transform` when parent layouts position host via transform). */
  onTransform?: (cssTransform: string | null) => void;
}

export interface TiltTransform {
  rotateX: number;
  rotateY: number;
  translateZ?: number;
  scale: number;
  cssTransform: string;
}

/**
 * Computes Axiom / WinUI physical 3D tilt where the pressed edge sinks by an
 * exact pixel `depth` (`arcsin(depth / halfAxis)`) regardless of element size,
 * and center presses sink along Z by `zoom` pixels (`ax-design/surface/src/tilt.ts`).
 */
export function computePhysicalTilt(
  localX: number,
  localY: number,
  width: number,
  height: number,
  options: PressureOptions = {},
): TiltTransform {
  if (width <= 0 || height <= 0) {
    return { rotateX: 0, rotateY: 0, translateZ: 0, scale: 1, cssTransform: 'none' };
  }
  const depth = options.depth ?? 1.5;
  const zoom = options.zoom ?? 0.8;
  const perspective = options.perspective ?? 600;
  const sign = options.invert ? -1 : 1;

  const halfW = width / 2;
  const halfH = height / 2;
  const cx = Math.max(-halfW, Math.min(halfW, localX - halfW));
  const cy = Math.max(-halfH, Math.min(halfH, localY - halfH));

  let degX: number;
  let degY: number;
  if (options.mode === 'relative') {
    const maxDeg = options.maxTilt ?? 10;
    degX = (cx / halfW) * maxDeg;
    degY = (cy / halfH) * maxDeg;
  } else {
    const sinX = Math.min(0.99, Math.max(0, depth / halfW));
    const sinY = Math.min(0.99, Math.max(0, depth / halfH));
    degX = (((cx / halfW) * Math.asin(sinX) * 180) / Math.PI) * 2;
    degY = (((cy / halfH) * Math.asin(sinY) * 180) / Math.PI) * 2;
  }

  const rotateX = Number((-degY * sign).toFixed(3));
  const rotateY = Number((degX * sign).toFixed(3));
  const denom = halfW * halfW + halfH * halfH;
  const zRatio = denom > 0 ? (cx * cx + cy * cy) / denom - 1 : 0;
  const translateZ = Number((zRatio * zoom * sign).toFixed(3));

  return {
    rotateX,
    rotateY,
    translateZ,
    scale: 1,
    cssTransform: `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${translateZ}px)`,
  };
}

/**
 * Computes a 3D perspective tilt and depression transform from a pointer
 * press at `(localX, localY)` on a surface of `(width × height)`.
 */
export function computePressureTransform(
  localX: number,
  localY: number,
  width: number,
  height: number,
  options: PressureOptions = {},
): TiltTransform {
  if (options.mode === 'absolute') {
    return computePhysicalTilt(localX, localY, width, height, options);
  }
  const maxTilt = options.maxTilt ?? 4;
  const pressScale = options.pressScale ?? 0.985;
  const perspective = options.perspective ?? 600;

  if (width <= 0 || height <= 0) {
    return { rotateX: 0, rotateY: 0, scale: 1, cssTransform: 'none' };
  }

  // Normalized coordinates in [-1, 1] from center
  const nx = Math.max(-1, Math.min(1, (localX / width) * 2 - 1));
  const ny = Math.max(-1, Math.min(1, (localY / height) * 2 - 1));

  // Pressing top tilts top away (-rotateX); pressing right tilts right away (+rotateY)
  const rotateX = Number((-ny * maxTilt).toFixed(2));
  const rotateY = Number((nx * maxTilt).toFixed(2));
  const scale = pressScale;

  return {
    rotateX,
    rotateY,
    scale,
    cssTransform: `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`,
  };
}

/**
 * Reactive controller applying tactile press/tilt feedback to a host element
 * on pointer press, automatically respecting `prefers-reduced-motion`.
 */
export class PressureController implements ReactiveController {
  readonly host: ReactiveControllerHost & HTMLElement;
  #enabled = false;
  #options: PressureOptions;
  #listening = false;
  #pressed = false;

  constructor(host: ReactiveControllerHost & HTMLElement, options: PressureOptions = {}) {
    this.host = host;
    this.#options = options;
    host.addController(this);
  }

  get enabled(): boolean {
    return this.#enabled;
  }

  set enabled(value: boolean) {
    if (this.#enabled === value) return;
    this.#enabled = value;
    this.#syncListeners();
    if (!value) this.reset();
  }

  get isPressed(): boolean {
    return this.#pressed;
  }

  /** Overrides how the computed tilt CSS transform is applied (e.g., to internal shadow planes). */
  setTransformHandler(handler: ((cssTransform: string | null) => void) | undefined): void {
    this.#options = { ...this.#options, ...(handler ? { onTransform: handler } : {}) };
    if (!handler) delete this.#options.onTransform;
  }

  /** Applies pressure at `(localX, localY)` relative to the host's top-left corner. */
  pressAt(localX: number, localY: number): void {
    if (!this.#enabled || prefersReducedMotion()) return;
    const rect = this.host.getBoundingClientRect();
    const opts: PressureOptions = { ...this.#options };
    if (typeof getComputedStyle === 'function') {
      const cs = getComputedStyle(this.host);
      const rawMode = cs.getPropertyValue('--k-tilt-mode').trim();
      if (rawMode === 'relative' || rawMode === 'absolute') opts.mode = rawMode;
      const rawDepth = Number.parseFloat(cs.getPropertyValue('--k-tilt-depth'));
      if (Number.isFinite(rawDepth) && rawDepth >= 0) opts.depth = rawDepth;
      const rawZoom = Number.parseFloat(cs.getPropertyValue('--k-tilt-zoom'));
      if (Number.isFinite(rawZoom) && rawZoom >= 0) opts.zoom = rawZoom;
      const rawPersp = Number.parseFloat(cs.getPropertyValue('--k-tilt-perspective'));
      if (Number.isFinite(rawPersp) && rawPersp > 0) opts.perspective = rawPersp;
    }
    const { cssTransform } = computePressureTransform(
      localX,
      localY,
      rect.width,
      rect.height,
      opts,
    );
    this.#pressed = true;
    if (this.#options.onTransform) {
      this.#options.onTransform(cssTransform);
    } else {
      this.host.style.transform = cssTransform;
    }
  }

  reset(): void {
    if (!this.#pressed) return;
    this.#pressed = false;
    if (this.#options.onTransform) {
      this.#options.onTransform(null);
    } else {
      this.host.style.transform = '';
    }
  }

  hostConnected(): void {
    this.#syncListeners();
  }

  hostDisconnected(): void {
    this.#removeListeners();
    this.reset();
  }

  #syncListeners(): void {
    if (isServer) return;
    if (this.#enabled && this.host.isConnected && !this.#listening) {
      this.#listening = true;
      this.host.addEventListener('pointerdown', this.#onPointerDown);
      window.addEventListener('pointerup', this.#onPointerUp, { passive: true });
      window.addEventListener('pointercancel', this.#onPointerUp, { passive: true });
    } else if ((!this.#enabled || !this.host.isConnected) && this.#listening) {
      this.#removeListeners();
    }
  }

  #removeListeners(): void {
    if (!this.#listening) return;
    this.#listening = false;
    this.host.removeEventListener('pointerdown', this.#onPointerDown);
    window.removeEventListener('pointerup', this.#onPointerUp);
    window.removeEventListener('pointercancel', this.#onPointerUp);
  }

  #onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    const rect = this.host.getBoundingClientRect();
    this.pressAt(event.clientX - rect.left, event.clientY - rect.top);
  };

  #onPointerUp = (): void => {
    this.reset();
  };
}

export interface TactileOptions {
  /** Maximum 3D tilt angle in degrees on press. Defaults to `3.5`. */
  maxTilt?: number;
  /** Scale factor on press. Defaults to `0.975`. */
  pressScale?: number;
  /** Perspective distance in pixels. Defaults to `520`. */
  perspective?: number;
  /** Whether to spawn a luminous radial ripple on press. Defaults to `true`. */
  ripple?: boolean;
  /** Ripple tint CSS color. Defaults to `var(--k-color-accent-default, currentColor)`. */
  rippleColor?: string;
  /** Ripple duration in ms. Defaults to `460`. */
  rippleDuration?: number;
  /** Whether to track pointer position for hover spotlight (`--_kx`, `--_ky`, `[data-hovering]`). Defaults to `true`. */
  hoverLight?: boolean;
  /** Predicate to skip tactile feedback on disabled elements. */
  isDisabled?: (el: HTMLElement) => boolean;
}

function isElDisabled(el: HTMLElement, custom?: (el: HTMLElement) => boolean): boolean {
  if (custom?.(el)) return true;
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return true;
  return el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('disabled');
}

/**
 * Spawns a pointer-originated radial luminous wave inside `el` using WAAPI.
 * Respects `prefers-reduced-motion` and cleans itself up automatically.
 */
export function spawnTactileRipple(
  el: HTMLElement,
  localX: number,
  localY: number,
  options: Pick<TactileOptions, 'rippleColor' | 'rippleDuration'> = {},
): void {
  if (isServer || prefersReducedMotion()) return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const radius = Math.hypot(
    Math.max(localX, rect.width - localX),
    Math.max(localY, rect.height - localY),
  );
  const diameter = radius * 2;
  const color = options.rippleColor ?? 'var(--k-color-accent-default, currentColor)';
  const duration = options.rippleDuration ?? 460;

  const wave = document.createElement('span');
  wave.className = 'k-ripple';
  wave.setAttribute('aria-hidden', 'true');
  wave.style.cssText =
    `position:absolute;pointer-events:none;border-radius:9999px;z-index:0;` +
    `left:${localX}px;top:${localY}px;width:${diameter}px;height:${diameter}px;` +
    `margin-left:${-radius}px;margin-top:${-radius}px;will-change:transform,opacity;` +
    `background:radial-gradient(circle,color-mix(in srgb,${color} 28%,transparent) 0%,` +
    `color-mix(in srgb,${color} 14%,transparent) 52%,transparent 72%);`;

  el.append(wave);

  if (typeof wave.animate === 'function') {
    const anim = wave.animate(
      [
        { transform: 'scale(0)', opacity: 0.95 },
        { transform: 'scale(1)', opacity: 0.55, offset: 0.55 },
        { transform: 'scale(1.18)', opacity: 0 },
      ],
      { duration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
    );
    const cleanup = (): void => wave.remove();
    anim.addEventListener('finish', cleanup, { once: true });
    anim.addEventListener('cancel', cleanup, { once: true });
  } else {
    wave.remove();
  }
}

/**
 * Attaches Kerno's tactile feedback (pointer-tracked Reveal hover spotlight,
 * 3D physical pressure tilt + spring rebound, and pointer-originated luminous
 * ripple diffusion) directly to an interactive element.
 */
export function attachTactileFeedback(el: HTMLElement, options: TactileOptions = {}): () => void {
  if (isServer) return () => {};

  const maxTilt = options.maxTilt ?? 3.5;
  const pressScale = options.pressScale ?? 0.975;
  const perspective = options.perspective ?? 520;
  const enableRipple = options.ripple ?? true;
  const trackHover = options.hoverLight ?? true;
  let pressed = false;

  const release = (): void => {
    if (!pressed) return;
    pressed = false;
    delete el.dataset.pressing;
    el.style.transform = '';
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!trackHover || isElDisabled(el, options.isDisabled)) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--_kx', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--_ky', `${(e.clientY - rect.top).toFixed(1)}px`);
    el.dataset.hovering = '';
  };

  const onPointerLeave = (): void => {
    delete el.dataset.hovering;
    release();
  };

  const onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 || isElDisabled(el, options.isDisabled)) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (enableRipple) spawnTactileRipple(el, x, y, options);

    if (!prefersReducedMotion()) {
      const { cssTransform } = computePressureTransform(x, y, rect.width, rect.height, {
        mode: 'relative',
        maxTilt,
        pressScale,
        perspective,
      });
      pressed = true;
      el.dataset.pressing = '';
      el.style.transform = cssTransform;
    }
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if ((e.key !== 'Enter' && e.key !== ' ') || isElDisabled(el, options.isDisabled)) return;
    const rect = el.getBoundingClientRect();
    if (enableRipple) spawnTactileRipple(el, rect.width / 2, rect.height / 2, options);
    if (!prefersReducedMotion()) {
      pressed = true;
      el.dataset.pressing = '';
      el.style.transform = `perspective(${perspective}px) scale(${pressScale})`;
      setTimeout(release, 95);
    }
  };

  el.addEventListener('pointermove', onPointerMove, { passive: true });
  el.addEventListener('pointerleave', onPointerLeave, { passive: true });
  el.addEventListener('pointerdown', onPointerDown, { passive: true });
  el.addEventListener('keydown', onKeyDown, { passive: true });
  window.addEventListener('pointerup', release, { passive: true });
  window.addEventListener('pointercancel', release, { passive: true });

  return () => {
    release();
    delete el.dataset.hovering;
    el.removeEventListener('pointermove', onPointerMove);
    el.removeEventListener('pointerleave', onPointerLeave);
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
  };
}

/**
 * Event-delegated variant of `attachTactileFeedback` for dynamic option lists
 * (e.g. `<k-autocomplete>`, `<k-cascader>`, `<k-multi-select>`, `<k-tags-input>`)
 * where option elements are re-rendered on input or navigation.
 */
export function attachDelegatedTactile(
  container: HTMLElement,
  selector: string,
  options: TactileOptions = {},
): () => void {
  if (isServer) return () => {};

  const maxTilt = options.maxTilt ?? 3.5;
  const pressScale = options.pressScale ?? 0.975;
  const perspective = options.perspective ?? 520;
  const enableRipple = options.ripple ?? true;
  const trackHover = options.hoverLight ?? true;

  let hoveredEl: HTMLElement | null = null;
  let pressedEl: HTMLElement | null = null;

  const findItem = (target: EventTarget | null): HTMLElement | null => {
    if (!(target instanceof Element)) return null;
    const match = target.closest<HTMLElement>(selector);
    return match && container.contains(match) ? match : null;
  };

  const clearHover = (): void => {
    if (hoveredEl) {
      delete hoveredEl.dataset.hovering;
      hoveredEl = null;
    }
  };

  const release = (): void => {
    if (pressedEl) {
      delete pressedEl.dataset.pressing;
      pressedEl.style.transform = '';
      pressedEl = null;
    }
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!trackHover) return;
    const item = findItem(e.target);
    if (hoveredEl && hoveredEl !== item) {
      delete hoveredEl.dataset.hovering;
      if (pressedEl === hoveredEl) release();
    }
    if (!item || isElDisabled(item, options.isDisabled)) {
      hoveredEl = null;
      return;
    }
    hoveredEl = item;
    const rect = item.getBoundingClientRect();
    item.style.setProperty('--_kx', `${(e.clientX - rect.left).toFixed(1)}px`);
    item.style.setProperty('--_ky', `${(e.clientY - rect.top).toFixed(1)}px`);
    item.dataset.hovering = '';
  };

  const onPointerLeave = (): void => {
    clearHover();
    release();
  };

  const onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    const item = findItem(e.target);
    if (!item || isElDisabled(item, options.isDisabled)) return;
    const rect = item.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (enableRipple) spawnTactileRipple(item, x, y, options);

    if (!prefersReducedMotion()) {
      release();
      const { cssTransform } = computePressureTransform(x, y, rect.width, rect.height, {
        mode: 'relative',
        maxTilt,
        pressScale,
        perspective,
      });
      pressedEl = item;
      item.dataset.pressing = '';
      item.style.transform = cssTransform;
    }
  };

  container.addEventListener('pointermove', onPointerMove, { passive: true });
  container.addEventListener('pointerleave', onPointerLeave, { passive: true });
  container.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', release, { passive: true });
  window.addEventListener('pointercancel', release, { passive: true });

  return () => {
    clearHover();
    release();
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerleave', onPointerLeave);
    container.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
  };
}
