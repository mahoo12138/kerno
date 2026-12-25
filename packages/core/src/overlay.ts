import { isServer } from './env.js';
import { isComposing } from './events.js';
import { getActiveElement, getTabbableElements } from './focus.js';

export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

export interface FloatingOptions {
  placement?: Placement;
  offset?: number;
  padding?: number;
  flip?: boolean;
  shift?: boolean;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloatingCoords {
  x: number;
  y: number;
  placement: Placement;
}

const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;

/**
 * Pure geometry solver for anchored floating overlays (Popover, Tooltip, Dropdown).
 * Supports 12 placements, main-axis viewport flipping and cross-axis clamping.
 */
export function computeFloatingPosition(
  anchor: Rect,
  floating: { width: number; height: number },
  viewport: { width: number; height: number },
  options: FloatingOptions = {},
): FloatingCoords {
  const {
    placement: requested = 'bottom',
    offset = 8,
    padding = 8,
    flip = true,
    shift = true,
  } = options;

  const [baseSide, align] = requested.split('-') as [
    'top' | 'bottom' | 'left' | 'right',
    'start' | 'end' | undefined,
  ];

  let side = baseSide;
  const isVert = (): boolean => side === 'top' || side === 'bottom';

  if (flip) {
    const space = {
      top: anchor.y,
      bottom: viewport.height - anchor.y - anchor.height,
      left: anchor.x,
      right: viewport.width - anchor.x - anchor.width,
    };
    const opp = OPPOSITE[side];
    if (
      (isVert() ? floating.height : floating.width) + offset + padding > space[side] &&
      space[opp] > space[side]
    ) {
      side = opp;
    }
  }

  const alignAxis = (aPos: number, aLen: number, fLen: number, vLen: number): number => {
    const pos =
      align === 'start' ? aPos : align === 'end' ? aPos + aLen - fLen : aPos + (aLen - fLen) / 2;
    return shift ? Math.min(Math.max(padding, vLen - fLen - padding), Math.max(padding, pos)) : pos;
  };

  let x: number;
  let y: number;
  if (isVert()) {
    y = side === 'top' ? anchor.y - floating.height - offset : anchor.y + anchor.height + offset;
    x = alignAxis(anchor.x, anchor.width, floating.width, viewport.width);
  } else {
    x = side === 'left' ? anchor.x - floating.width - offset : anchor.x + anchor.width + offset;
    y = alignAxis(anchor.y, anchor.height, floating.height, viewport.height);
  }

  const finalPlacement = (align ? `${side}-${align}` : side) as Placement;
  return {
    x: Math.round(x),
    y: Math.round(y),
    placement: finalPlacement,
  };
}

interface Positioner {
  measure(): FloatingCoords;
  apply(coords: FloatingCoords): void;
}

const pendingPositioners = new Set<Positioner>();
let positionFrame: number | null = null;

/** Repositions every scheduled overlay: all reads first, then all writes (one layout pass). */
function flushPositions(): void {
  positionFrame = null;
  const batch = [...pendingPositioners];
  pendingPositioners.clear();
  const coords = batch.map((p) => p.measure());
  batch.forEach((p, i) => p.apply(coords[i]!));
}

function schedulePosition(positioner: Positioner): void {
  pendingPositioners.add(positioner);
  positionFrame ??= requestAnimationFrame(flushPositions);
}

/**
 * Positions `floating` (`position: fixed`) relative to `anchor` and keeps it
 * synchronized until the returned cleanup function is called.
 *
 * Scroll and resize updates are coalesced into one animation frame shared by
 * every open overlay, so several overlays or nested scrollers never force a
 * layout per event. Size changes (ResizeObserver) apply immediately.
 */
export function autoPosition(
  anchor: Element,
  floating: HTMLElement,
  options: FloatingOptions = {},
  onUpdate?: (coords: FloatingCoords) => void,
): () => void {
  if (isServer) return () => {};

  const positioner: Positioner = {
    measure() {
      const a = anchor.getBoundingClientRect();
      const f = floating.getBoundingClientRect();
      return computeFloatingPosition(
        a,
        { width: f.width || floating.offsetWidth, height: f.height || floating.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        options,
      );
    },
    apply(coords) {
      const s = floating.style;
      s.position = 'fixed';
      s.left = `${coords.x}px`;
      s.top = `${coords.y}px`;
      floating.dataset.placement = coords.placement;
      onUpdate?.(coords);
    },
  };
  const update = (): void => positioner.apply(positioner.measure());
  const schedule = (): void => schedulePosition(positioner);

  update();
  const bind = (on: boolean): void => {
    const fn = on ? window.addEventListener : window.removeEventListener;
    fn.call(window, 'resize', schedule as EventListener, { passive: true });
    fn.call(window, 'scroll', schedule as EventListener, { capture: true, passive: true });
  };
  bind(true);

  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(schedule);
    ro.observe(anchor);
    ro.observe(floating);
  }

  return () => {
    bind(false);
    ro?.disconnect();
    pendingPositioners.delete(positioner);
    if (pendingPositioners.size === 0 && positionFrame !== null) {
      cancelAnimationFrame(positionFrame);
      positionFrame = null;
    }
  };
}

export const supportsPopoverApi: boolean =
  !isServer &&
  typeof HTMLElement !== 'undefined' &&
  typeof HTMLElement.prototype.showPopover === 'function';

/**
 * Promotes `el` into the browser Top Layer via `popover="manual"` so floating
 * overlays escape ancestor `transform`, `filter`, `overflow` and `z-index`
 * stacking contexts. Falls back gracefully where Popover API is unavailable.
 */
const POPOVER_OPEN = ':popover-open';

export function enterTopLayer(el: HTMLElement): boolean {
  if (!supportsPopoverApi || !el.isConnected) return false;
  if (el.getAttribute('popover') !== 'manual') el.setAttribute('popover', 'manual');
  try {
    if (!el.matches(POPOVER_OPEN)) el.showPopover();
    return true;
  } catch {
    return false;
  }
}

/** Removes `el` from the browser Top Layer. */
export function exitTopLayer(el: HTMLElement): void {
  if (!supportsPopoverApi) return;
  try {
    if (el.matches(POPOVER_OPEN)) el.hidePopover();
  } catch {
    // Element may already be disconnected or closed.
  }
}

export type OverlayCloseReason = 'escape' | 'outside-click' | 'programmatic';

export interface OverlayConfig {
  readonly id: string;
  /** The overlay surface/panel element. */
  readonly content: HTMLElement;
  /** Optional trigger element that should not count as an outside click. */
  readonly trigger?: Element | null;
  /** Traps Tab focus within `content`. */
  readonly trapFocus?: boolean;
  /** Locks document scrolling while open. */
  readonly lockScroll?: boolean;
  /** Restores focus to the previously active element when closed. */
  readonly restoreFocus?: boolean;
  /** Dismisses when `Escape` is pressed while this overlay is on top. Defaults to `true`. */
  readonly closeOnEscape?: boolean;
  /** Dismisses on pointerdown outside `content` and `trigger`. Defaults to `true`. */
  readonly closeOnOutsideClick?: boolean;
  readonly onRequestClose?: (reason: OverlayCloseReason) => void;
}

interface ActiveOverlay extends OverlayConfig {
  readonly prev: HTMLElement | null;
  noRestore: boolean;
}

/**
 * Document-wide LIFO overlay stack managing `Escape` dismissal, outside-click
 * detection across Shadow DOM, focus trapping, focus restoration, and scroll lock.
 */
class OverlayManager {
  #s: ActiveOverlay[] = [];
  #on = false;
  /** Inline styles replaced while page scrolling is locked; `null` when unlocked. */
  #lock: { overflow: string; paddingRight: string } | null = null;

  get stack(): readonly OverlayConfig[] {
    return this.#s;
  }

  get top(): OverlayConfig | undefined {
    return this.#s.at(-1);
  }

  /** Pushes an overlay onto the top of the stack. */
  add(config: OverlayConfig): () => void {
    this.remove(config.id, false);
    const active = isServer ? null : getActiveElement();
    const entry: ActiveOverlay = {
      closeOnEscape: true,
      closeOnOutsideClick: true,
      restoreFocus: true,
      ...config,
      prev: active instanceof HTMLElement ? active : null,
      noRestore: false,
    };
    this.#s.push(entry);
    this.#syncOn();
    this.#syncLock();

    if (!isServer && entry.trapFocus) {
      queueMicrotask(() => {
        if (!this.#s.includes(entry)) return;
        const tabbables = getTabbableElements(entry.content);
        (tabbables[0] ?? entry.content).focus();
      });
    }

    return () => this.remove(config.id);
  }

  /**
   * Updates an active overlay's options in place without altering stack order,
   * overwriting `previouslyFocused`, or re-stealing focus.
   */
  update(id: string, patch: Partial<Omit<OverlayConfig, 'id'>>): void {
    const idx = this.#idx(id);
    if (idx === -1) return;
    this.#s[idx] = { ...this.#s[idx]!, ...patch };
    this.#syncLock();
  }

  /** Removes an overlay from the stack and optionally restores focus. */
  remove(id: string, restoreFocus = true): void {
    const idx = this.#idx(id);
    if (idx === -1) return;
    const [removed] = this.#s.splice(idx, 1);
    this.#syncOn();
    this.#syncLock();

    if (
      restoreFocus &&
      removed &&
      !removed.noRestore &&
      removed.restoreFocus &&
      removed.prev?.isConnected
    ) {
      removed.prev.focus();
    }
  }

  has(id: string): boolean {
    return this.#idx(id) !== -1;
  }

  #idx(id: string): number {
    return this.#s.findIndex((e) => e.id === id);
  }

  #syncOn(): void {
    const next = !isServer && this.#s.length > 0;
    if (next === this.#on) return;
    this.#on = next;
    const fn = next ? document.addEventListener : document.removeEventListener;
    fn.call(document, 'keydown', this.#onKey as EventListener, true);
    fn.call(document, 'pointerdown', this.#onPtr as EventListener, true);
  }

  #syncLock(): void {
    if (isServer) return;
    const shouldLock = this.#s.some((e) => e.lockScroll);
    const { body, documentElement: root } = document;
    if (shouldLock && !this.#lock && body) {
      const gap = getComputedStyle(root).getPropertyValue('scrollbar-gutter').includes('stable')
        ? 0
        : Math.max(0, window.innerWidth - root.clientWidth);
      this.#lock = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
      if (gap > 0) {
        body.style.paddingRight = `${(Number.parseFloat(getComputedStyle(body).paddingRight) || 0) + gap}px`;
      }
      root.style.setProperty('--k-scrollbar-width', `${gap}px`);
      body.style.overflow = 'hidden';
    } else if (!shouldLock && this.#lock) {
      const saved = this.#lock;
      this.#lock = null;
      body.style.overflow = saved.overflow;
      body.style.paddingRight = saved.paddingRight;
      root.style.removeProperty('--k-scrollbar-width');
    }
  }

  #onKey = (event: KeyboardEvent): void => {
    const top = this.#s.at(-1);
    if (!top || isComposing(event)) return;

    if (event.key === 'Escape') {
      if (top.closeOnEscape === false || !top.onRequestClose) return;
      event.preventDefault();
      event.stopPropagation();
      top.onRequestClose('escape');
      return;
    }

    if (event.key === 'Tab' && top.trapFocus) {
      const tabbables = getTabbableElements(top.content);
      if (!tabbables.length) {
        event.preventDefault();
        top.content.focus();
        return;
      }
      const first = tabbables[0]!;
      const last = tabbables.at(-1)!;
      const active = getActiveElement();
      const edge = event.shiftKey ? first : last;
      const wrap = event.shiftKey ? last : first;
      if (active === edge || !tabbables.includes(active as HTMLElement)) {
        event.preventDefault();
        wrap.focus();
      }
    }
  };

  #onPtr = (event: PointerEvent): void => {
    const top = this.#s.at(-1);
    if (!top || top.closeOnOutsideClick === false) return;

    const path = event.composedPath();
    if (path.includes(top.content)) return;
    if (top.trigger && path.includes(top.trigger)) return;

    top.noRestore = !top.trapFocus;
    top.onRequestClose?.('outside-click');
  };
}

/**
 * Versioned by the manager's protocol, not the package version: every copy of
 * `@kerno/core` on a page (e.g. two Kerno versions in different bundles) shares
 * one stack, so Escape closes one layer at a time and only one set of document
 * listeners exists.
 */
const OVERLAY_MANAGER_KEY = Symbol.for('kerno.overlay-manager.v1');

export const overlayManager: OverlayManager = ((
  globalThis as unknown as Record<symbol, OverlayManager | undefined>
)[OVERLAY_MANAGER_KEY] ??= new OverlayManager());
