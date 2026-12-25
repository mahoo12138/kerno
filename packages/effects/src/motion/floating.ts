import {
  autoPosition,
  enterTopLayer,
  exitTopLayer,
  overlayManager,
  prefersReducedMotion,
  uniqueId,
  type Placement,
  type ReactiveController,
  type ReactiveControllerHost,
} from '@kerno/core';
import { fadeOut, slideIn } from './index.js';

export interface ExitMotionLike {
  readonly finished: Promise<unknown>;
  cancel(): void;
}

export interface FloatingOverlayConfig {
  /** Floating surface element promoted into the browser Top Layer. */
  getPanel(): HTMLElement | null | undefined;
  /** Anchor element used for geometry positioning. */
  getAnchor(): Element;
  /** Trigger element excluded from outside-click dismissal (defaults to `getAnchor()`). */
  getTrigger?(): Element | null;
  /** Floating placement (defaults to `'bottom-start'`). */
  getPlacement?(): Placement;
  /** Main-axis offset in px from anchor (defaults to `6`). */
  getOffset?(): number;
  /** Runs after `enterTopLayer(panel)` and immediately before `autoPosition` measures `panel`. */
  onBeforePosition?: (panel: HTMLElement) => void;
  /** Restores focus to the previously focused element on close (defaults to `false`). */
  restoreFocus?: boolean;
  /** Dismisses when `Escape` is pressed while top-most (defaults to `true`). */
  closeOnEscape?: boolean;
  /** Dismisses on pointerdown outside `panel` and `trigger` (defaults to `true`). */
  closeOnOutsideClick?: boolean;
  /** Invoked when `Escape` or outside click requests dismissal. */
  onRequestClose(): void;
  /** Custom enter transition (defaults to `slideIn(panel, { y: -4 }, { duration: 'fast' })`). */
  enter?: (panel: HTMLElement) => void;
  /** Custom exit transition (defaults to `fadeOut(panel, { duration: 'fast' })`). */
  exit?: (panel: HTMLElement) => ExitMotionLike;
}

export type OverlaySyncState = 'opened' | 'closed' | 'unchanged';

/**
 * Selection-acknowledgement exit animation used by menu/select surfaces:
 * briefly holds the chosen item visible (`110ms`) before drifting upward, or
 * falls back to an immediate `fadeOut` on regular dismissal / reduced motion.
 */
export function selectionExit(panel: HTMLElement, fromSelection: boolean): ExitMotionLike {
  if (fromSelection && !prefersReducedMotion() && typeof panel.animate === 'function') {
    const anim = panel.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-3px)' },
      ],
      { delay: 110, duration: 150, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
    );
    return {
      finished: anim.finished.then(
        () => undefined,
        () => undefined,
      ),
      cancel: () => anim.cancel(),
    };
  }
  return fadeOut(panel, { duration: 'fast' });
}

/**
 * Deep reactive controller coordinating Top-Layer promotion, `autoPosition`,
 * `overlayManager` stack registration, `.closing` pointer lock, enter/exit
 * motion cancellation, and automatic disconnect teardown for floating panels.
 */
export class FloatingOverlayController implements ReactiveController {
  readonly #id = uniqueId('k-ov');
  readonly #cfg: FloatingOverlayConfig;
  #open = false;
  #stop: (() => void) | null = null;
  #exit: ExitMotionLike | null = null;

  constructor(host: ReactiveControllerHost, config: FloatingOverlayConfig) {
    this.#cfg = config;
    host.addController(this);
  }

  get isOpen(): boolean {
    return this.#open;
  }

  hostDisconnected(): void {
    this.cleanup(false);
  }

  /** Synchronizes the overlay lifecycle with `open`, returning the transition performed. */
  sync(open: boolean): OverlaySyncState {
    if (open && !this.#open) {
      const panel = this.#cfg.getPanel();
      if (!panel) return 'unchanged';
      this.#open = true;
      this.#cancelExit(panel);
      enterTopLayer(panel);
      this.#cfg.onBeforePosition?.(panel);
      this.reposition();
      const restore = this.#cfg.restoreFocus ?? false;
      overlayManager.add({
        id: this.#id,
        content: panel,
        trigger: this.#cfg.getTrigger ? this.#cfg.getTrigger() : this.#cfg.getAnchor(),
        trapFocus: false,
        lockScroll: false,
        restoreFocus: restore,
        closeOnEscape: this.#cfg.closeOnEscape ?? true,
        closeOnOutsideClick: this.#cfg.closeOnOutsideClick ?? true,
        onRequestClose: this.#cfg.onRequestClose,
      });
      if (this.#cfg.enter) this.#cfg.enter(panel);
      else slideIn(panel, { y: -4 }, { duration: 'fast' });
      return 'opened';
    }

    if (!open && this.#open) {
      this.#open = false;
      overlayManager.remove(this.#id, this.#cfg.restoreFocus ?? false);
      const panel = this.#cfg.getPanel();
      if (panel) {
        this.#playExit(panel);
      } else {
        this.#stopPos();
      }
      return 'closed';
    }

    return 'unchanged';
  }

  /** Re-binds `autoPosition` using the latest anchor, placement, and offset. */
  reposition(): void {
    this.#stopPos();
    const panel = this.#cfg.getPanel();
    if (!panel || !this.#open) return;
    this.#stop = autoPosition(this.#cfg.getAnchor(), panel, {
      placement: this.#cfg.getPlacement?.() ?? 'bottom-start',
      offset: this.#cfg.getOffset?.() ?? 6,
    });
  }

  /** Immediately tears down positioning, exit motion, Top Layer state, and stack entry. */
  cleanup(restoreFocus = false): void {
    const panel = this.#cfg.getPanel();
    this.#cancelExit(panel);
    this.#stopPos();
    if (panel) exitTopLayer(panel);
    overlayManager.remove(this.#id, restoreFocus);
    this.#open = false;
  }

  #playExit(panel: HTMLElement): void {
    panel.classList.add('closing');
    const anim = this.#cfg.exit ? this.#cfg.exit(panel) : fadeOut(panel, { duration: 'fast' });
    this.#exit = anim;
    void anim.finished.then(() => {
      if (this.#open || this.#exit !== anim) return;
      panel.classList.remove('closing');
      this.#stopPos();
      exitTopLayer(panel);
      this.#exit = null;
    });
  }

  #cancelExit(panel: HTMLElement | null | undefined): void {
    this.#exit?.cancel();
    this.#exit = null;
    panel?.classList.remove('closing');
  }

  #stopPos(): void {
    this.#stop?.();
    this.#stop = null;
  }
}
