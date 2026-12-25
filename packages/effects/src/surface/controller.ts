import { isServer, type ReactiveController, type ReactiveControllerHost } from '@kerno/core';
import {
  resolveAcrylicParams,
  shouldCutBackdropWithClipPath,
  type AcrylicMaterialParams,
} from '../acrylic/index.js';
import {
  elevationToken,
  normalizeElevation,
  resolveShadowLayers,
  type ElevationInput,
} from '../elevation/index.js';
import {
  borderInner,
  createPath2D,
  isRoundedOnly,
  readElementShapeCss,
  resolveShape,
  toClipPath,
  toMaskImage,
  toParametricSpec,
  traceContour,
  traceInner,
  type Quad,
  type ShapeInput,
  type ShapeSpec,
} from '../shape/index.js';
import { observeSurfaceEnvironment } from './env-observer.js';
import { defaultSurfaceLayers, type SurfaceLayer, type SurfaceRenderState } from './layers.js';
import { cancelFrame, scheduleFrame } from './scheduler.js';

export interface SurfaceControllerConfig {
  readonly canvas: HTMLCanvasElement;
  readonly shadowCanvas?: HTMLCanvasElement;
  readonly backdropTarget?: HTMLElement;
  readonly clipTarget?: HTMLElement;
  getShape(): ShapeInput | ShapeSpec;
  getElevation(): ElevationInput;
  getAcrylic(): boolean;
  getAcrylicOverrides?(): Partial<AcrylicMaterialParams> | undefined;
  getFillColor(): string;
  getStrokeColor(): string;
  getStrokeWidth(): number;
  getBorderWidths?(): Quad<number>;
  getLayers?(): readonly SurfaceLayer[];
  onEnvironmentChange?(): void;
}

interface CachedSurfaceScene {
  readonly paintLeft: number;
  readonly paintTop: number;
  readonly paintW: number;
  readonly paintH: number;
  readonly state: SurfaceRenderState;
}

/**
 * Coordinates geometry clipping, HiDPI canvas sizing, visibility throttling,
 * and frame-batched layer rendering for a host element.
 */
export class SurfaceController implements ReactiveController {
  readonly host: ReactiveControllerHost & HTMLElement;
  #config: SurfaceControllerConfig | null = null;
  #resizeObserver: ResizeObserver | null = null;
  #intersectionObserver: IntersectionObserver | null = null;
  #stopEnvObserver: (() => void) | null = null;
  #width = 0;
  #height = 0;
  #visible = true;
  #dirty = false;
  #sceneDirty = true;
  #cachedScene: CachedSurfaceScene | null = null;
  #paintCount = 0;
  #lastGeometryKey = '';
  #lastShadowKey = '';

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.host = host;
    host.addController(this);
  }

  /** Number of completed canvas paint passes (exposed for diagnostics and tests). */
  get paintCount(): number {
    return this.#paintCount;
  }

  get width(): number {
    return this.#width;
  }

  get height(): number {
    return this.#height;
  }

  get isVisible(): boolean {
    return this.#visible;
  }

  bind(config: SurfaceControllerConfig): void {
    this.#config = config;
    this.invalidate(true);
  }

  hostConnected(): void {
    if (isServer) return;
    if (typeof ResizeObserver === 'function' && !this.#resizeObserver) {
      this.#resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const box = entry.borderBoxSize?.[0];
        const w = box ? box.inlineSize : entry.contentRect.width;
        const h = box ? box.blockSize : entry.contentRect.height;
        if (w !== this.#width || h !== this.#height) {
          this.#width = w;
          this.#height = h;
          this.invalidate(true);
        }
      });
      this.#resizeObserver.observe(this.host);
    }

    if (typeof IntersectionObserver === 'function' && !this.#intersectionObserver) {
      this.#intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          this.setVisible(entry.isIntersecting);
        },
        { rootMargin: '200px' },
      );
      this.#intersectionObserver.observe(this.host);
    }

    if (!this.#stopEnvObserver) {
      this.#stopEnvObserver = observeSurfaceEnvironment(this.host, () => {
        this.#config?.onEnvironmentChange?.();
        this.invalidate(true);
      });
    }

    this.invalidate(true);
  }

  hostUpdated(): void {
    this.invalidate(true);
  }

  hostDisconnected(): void {
    cancelFrame(this.#paintTask);
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    this.#intersectionObserver?.disconnect();
    this.#intersectionObserver = null;
    this.#stopEnvObserver?.();
    this.#stopEnvObserver = null;
    this.#lastGeometryKey = '';
    this.#lastShadowKey = '';
    this.#cachedScene = null;
    this.#sceneDirty = true;
    const layers = this.#config?.getLayers?.() ?? defaultSurfaceLayers;
    for (const layer of layers) layer.destroy?.();
  }

  /** Updates visibility state; when resuming visibility with pending changes, repaints immediately. */
  setVisible(visible: boolean): void {
    if (this.#visible === visible) return;
    this.#visible = visible;
    if (!visible) {
      cancelFrame(this.#paintTask);
    } else if (this.#dirty) {
      this.paintNow();
    }
  }

  /**
   * Requests a coalesced redraw on the next animation frame.
   *
   * Pass `sceneChanged = false` for pointer-only animations (such as 60/120fps
   * Reveal Highlight tracking and press waves) to reuse cached `Path2D` contours,
   * resolved CSS tokens, and the Gaussian-blurred knockout `shadowCanvas`.
   */
  invalidate(sceneChanged = true): void {
    this.#dirty = true;
    if (sceneChanged) this.#sceneDirty = true;
    if (!this.#visible) return;
    scheduleFrame(this.#paintTask);
  }

  /** Immediately executes a paint pass if dirty or forced. */
  paintNow(): void {
    this.#sceneDirty = true;
    cancelFrame(this.#paintTask);
    this.#paintTask();
  }

  #measureFallback(): void {
    if (isServer) return;
    if (this.#width === 0 && this.#height === 0) {
      const rect = this.host.getBoundingClientRect();
      this.#width = rect.width;
      this.#height = rect.height;
    }
  }

  #paintTask = (): void => {
    if (!this.#config || !this.#visible) return;
    this.#measureFallback();
    const w = this.#width;
    const h = this.#height;
    if (w <= 0 || h <= 0) return;

    this.#dirty = false;
    const cfg = this.#config;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;

    // Fast path for 60/120fps Reveal pointer frames: reuse cached contours, styles, and shadowCanvas.
    if (
      !this.#sceneDirty &&
      this.#cachedScene &&
      this.#cachedScene.state.width === w &&
      this.#cachedScene.state.height === h &&
      this.#cachedScene.state.dpr === dpr
    ) {
      const { paintLeft, paintTop, paintW, paintH, state } = this.#cachedScene;
      const ctx = cfg.canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, -paintLeft * dpr, -paintTop * dpr);
      ctx.clearRect(paintLeft, paintTop, paintW, paintH);
      const layers = cfg.getLayers?.() ?? defaultSurfaceLayers;
      for (const layer of layers) {
        layer.draw(ctx, state);
      }
      this.#paintCount++;
      return;
    }

    this.#sceneDirty = false;
    const shape = readElementShapeCss(this.host, w, h, cfg.getShape());
    const roundedOnly = isRoundedOnly(shape);
    const acrylic = cfg.getAcrylic();
    const clipEl = cfg.clipTarget ?? this.host;
    const backdropEl = cfg.backdropTarget;

    const rawWidths = cfg.getBorderWidths?.();
    const baseStroke = Math.max(0, cfg.getStrokeWidth());
    const borderWidths: Quad<number> = rawWidths
      ? [
          Math.max(0, rawWidths[0]),
          Math.max(0, rawWidths[1]),
          Math.max(0, rawWidths[2]),
          Math.max(0, rawWidths[3]),
        ]
      : [baseStroke, baseStroke, baseStroke, baseStroke];
    const strokeWidth = Math.max(...borderWidths);

    // Resolve parametric shape bounds first so outward edge features (callout tails,
    // folder tabs, outward arcs) expand the paint box of `.canvas` & `.backdrop`
    // instead of being clipped at `(0..w, 0..h)`.
    const resolved =
      !roundedOnly || strokeWidth > 0
        ? resolveShape(toParametricSpec(w, h, shape, 0), { borderWidths })
        : null;
    const paintLeft = resolved ? Math.floor(Math.min(0, resolved.bounds.left)) : 0;
    const paintTop = resolved ? Math.floor(Math.min(0, resolved.bounds.top)) : 0;
    const paintRight = resolved ? Math.ceil(Math.max(w, resolved.bounds.right)) : w;
    const paintBottom = resolved ? Math.ceil(Math.max(h, resolved.bounds.bottom)) : h;
    const paintW = Math.max(1, paintRight - paintLeft);
    const paintH = Math.max(1, paintBottom - paintTop);
    const hasOutward = paintLeft < 0 || paintTop < 0 || paintRight > w || paintBottom > h;

    // 1. Geometry clip, backdrop mask & border-radius sync (cached to avoid
    //    re-decoding SVG data URLs during 60fps Reveal hover repaints).
    const clipCss = roundedOnly ? '' : toClipPath(w, h, shape);
    const shapeFingerprint = roundedOnly
      ? `${shape.topLeft.radius},${shape.topRight.radius},${shape.bottomRight.radius},${shape.bottomLeft.radius}`
      : clipCss;
    const geometryKey = `${w}|${h}|${paintLeft},${paintTop},${paintW},${paintH}|${acrylic ? 1 : 0}|${shapeFingerprint}`;
    if (geometryKey !== this.#lastGeometryKey) {
      this.#lastGeometryKey = geometryKey;
      const syncBox = (el: HTMLElement): void => {
        if (hasOutward) {
          el.style.left = `${paintLeft}px`;
          el.style.top = `${paintTop}px`;
          el.style.right = 'auto';
          el.style.bottom = 'auto';
          el.style.width = `${paintW}px`;
          el.style.height = `${paintH}px`;
        } else {
          el.style.left = '';
          el.style.top = '';
          el.style.right = '';
          el.style.bottom = '';
          el.style.width = '';
          el.style.height = '';
        }
      };
      syncBox(cfg.canvas);
      if (backdropEl) syncBox(backdropEl);

      if (roundedOnly) {
        const radiusCss = `${shape.topLeft.radius}px ${shape.topRight.radius}px ${shape.bottomRight.radius}px ${shape.bottomLeft.radius}px`;
        clipEl.style.clipPath = '';
        clipEl.style.borderRadius = radiusCss;
        cfg.canvas.style.borderRadius = radiusCss;
        if (backdropEl) {
          backdropEl.style.borderRadius = radiusCss;
          backdropEl.style.clipPath = '';
          backdropEl.style.maskImage = '';
          backdropEl.style.webkitMaskImage = '';
        }
      } else {
        clipEl.style.borderRadius = '0px';
        clipEl.style.clipPath = clipCss;
        cfg.canvas.style.borderRadius = '0px';
        if (backdropEl) {
          backdropEl.style.borderRadius = '0px';
          if (acrylic) {
            if (shouldCutBackdropWithClipPath() && !hasOutward) {
              backdropEl.style.maskImage = '';
              backdropEl.style.webkitMaskImage = '';
              backdropEl.style.clipPath = clipCss;
            } else {
              const mask = toMaskImage(
                w,
                h,
                shape,
                0,
                hasOutward
                  ? { left: paintLeft, top: paintTop, width: paintW, height: paintH }
                  : undefined,
              );
              backdropEl.style.clipPath = '';
              backdropEl.style.maskImage = mask;
              backdropEl.style.webkitMaskImage = mask;
            }
          } else {
            backdropEl.style.clipPath = '';
            backdropEl.style.maskImage = '';
            backdropEl.style.webkitMaskImage = '';
          }
        }
      }
    }

    // 2. Elevation sync
    const elevation = normalizeElevation(cfg.getElevation());
    const nextShadow = elevation === 0 || !roundedOnly ? 'none' : elevationToken(elevation);
    if (cfg.canvas.style.boxShadow !== nextShadow) cfg.canvas.style.boxShadow = nextShadow;

    // 3. HiDPI Canvas draw
    const canvas = cfg.canvas;
    const targetW = Math.max(1, Math.round(paintW * dpr));
    const targetH = Math.max(1, Math.round(paintH * dpr));
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, -paintLeft * dpr, -paintTop * dpr);
    ctx.clearRect(paintLeft, paintTop, paintW, paintH);

    const fillPath = createPath2D(w, h, shape, 0);
    const strokePath = strokeWidth > 0 ? createPath2D(w, h, shape, strokeWidth / 2) : fillPath;

    let borderRingPath: Path2D | undefined;
    if (strokeWidth > 0 && resolved && typeof Path2D !== 'undefined') {
      const { inner } = borderInner(resolved.outline, { widths: borderWidths });
      const ring = new Path2D();
      traceContour(ring, resolved.outline);
      traceInner(ring, inner);
      borderRingPath = ring;
    }

    if (cfg.shadowCanvas) {
      const effectiveShadowElevation = roundedOnly ? 0 : elevation;
      const shadowLayers =
        effectiveShadowElevation > 0
          ? resolveShadowLayers(this.host, effectiveShadowElevation)
          : [];
      const shadowKey =
        shadowLayers.length === 0
          ? 'none'
          : `${w}|${h}|${dpr}|${shapeFingerprint}|${shadowLayers.map((l) => `${l.offsetX},${l.offsetY},${l.blur},${l.color}`).join(';')}`;
      if (shadowKey !== this.#lastShadowKey) {
        this.#lastShadowKey = shadowKey;
        this.#paintShadowCanvas(cfg.shadowCanvas, w, h, dpr, fillPath, shadowLayers);
      }
    }

    const acrylicOverrides = cfg.getAcrylicOverrides?.();
    const acrylicParams = acrylic ? resolveAcrylicParams(this.host, acrylicOverrides) : undefined;

    const state: SurfaceRenderState = {
      host: this.host,
      width: w,
      height: h,
      dpr,
      shape,
      fillPath,
      strokePath,
      strokeWidth,
      borderWidths,
      ...(borderRingPath ? { borderRingPath } : {}),
      fillColor: cfg.getFillColor(),
      strokeColor: cfg.getStrokeColor(),
      acrylic,
      acrylicOverrides,
      ...(acrylicParams ? { acrylicParams } : {}),
    };

    this.#cachedScene = { paintLeft, paintTop, paintW, paintH, state };

    const layers = cfg.getLayers?.() ?? defaultSurfaceLayers;
    for (const layer of layers) {
      layer.draw(ctx, state);
    }
    this.#paintCount++;
  };

  #paintShadowCanvas(
    shadowCanvas: HTMLCanvasElement,
    w: number,
    h: number,
    dpr: number,
    fillPath: Path2D,
    layers: readonly { offsetX: number; offsetY: number; blur: number; color: string }[],
  ): void {
    if (layers.length === 0) {
      shadowCanvas.hidden = true;
      return;
    }
    shadowCanvas.hidden = false;
    const pad = 48;
    const totalW = w + pad * 2;
    const totalH = h + pad * 2;
    const pxW = Math.max(1, Math.round(totalW * dpr));
    const pxH = Math.max(1, Math.round(totalH * dpr));
    if (shadowCanvas.width !== pxW) shadowCanvas.width = pxW;
    if (shadowCanvas.height !== pxH) shadowCanvas.height = pxH;

    const sctx = shadowCanvas.getContext('2d');
    if (!sctx) return;

    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, totalW, totalH);
    sctx.save();
    sctx.translate(pad, pad);

    // Draw outer shadow for each elevation layer using a far off-screen caster offset
    // or filling and then knocking out the shape interior with destination-out.
    for (const layer of layers) {
      sctx.save();
      sctx.shadowOffsetX = layer.offsetX;
      sctx.shadowOffsetY = layer.offsetY;
      sctx.shadowBlur = layer.blur;
      sctx.shadowColor = layer.color;
      sctx.fillStyle = '#000000';
      sctx.fill(fillPath);
      sctx.restore();
    }

    // Punch out the interior so Acrylic remains 100% translucent with zero dark backing.
    sctx.globalCompositeOperation = 'destination-out';
    sctx.fillStyle = '#000000';
    sctx.fill(fillPath);
    sctx.restore();
  }
}
