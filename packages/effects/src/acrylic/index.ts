import { isServer } from '@kerno/core';
import { tokenName } from '@kerno/tokens';

export interface AcrylicMaterialParams {
  tint: string;
  tintOpacity: number;
  blur: string;
  saturation: string;
  brightness: string;
  noiseOpacity: number;
  border: string;
  fallback: string;
  reducedTransparency: boolean;
}

const DEFAULT_ACRYLIC: Omit<AcrylicMaterialParams, 'reducedTransparency'> = {
  tint: '#ffffff',
  tintOpacity: 0.55,
  blur: '24px',
  saturation: '190%',
  brightness: '104%',
  noiseOpacity: 0.035,
  border: 'rgba(255, 255, 255, 0.55)',
  fallback: '#f5f5f7',
};

/**
 * Checks whether the environment or user preference requests reduced
 * transparency (or lacks `backdrop-filter` support).
 */
export function prefersReducedTransparency(): boolean {
  if (isServer) return false;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-transparency: reduce)').matches
  ) {
    return true;
  }
  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    const supported =
      CSS.supports('backdrop-filter', 'blur(1px)') ||
      CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
    if (!supported) return true;
  }
  return false;
}

/**
 * Reads `--k-surface-acrylic-*` custom properties from `el` (with optional
 * overrides).
 */
export function resolveAcrylicParams(
  el: Element,
  overrides: Partial<AcrylicMaterialParams> = {},
): AcrylicMaterialParams {
  if (isServer || typeof getComputedStyle === 'undefined') {
    return {
      ...DEFAULT_ACRYLIC,
      reducedTransparency: false,
      ...overrides,
    };
  }
  const style = getComputedStyle(el);
  const read = (key: keyof typeof DEFAULT_ACRYLIC): string =>
    style.getPropertyValue(tokenName(`surface.acrylic.${key}` as const)).trim();

  const tint = overrides.tint ?? (read('tint') || DEFAULT_ACRYLIC.tint);
  const rawTintOpacity = Number.parseFloat(read('tintOpacity'));
  const tintOpacity =
    overrides.tintOpacity ??
    (Number.isFinite(rawTintOpacity) ? rawTintOpacity : DEFAULT_ACRYLIC.tintOpacity);
  const blur = overrides.blur ?? (read('blur') || DEFAULT_ACRYLIC.blur);
  const saturation = overrides.saturation ?? (read('saturation') || DEFAULT_ACRYLIC.saturation);
  const brightness = overrides.brightness ?? (read('brightness') || DEFAULT_ACRYLIC.brightness);
  const rawNoise = Number.parseFloat(read('noiseOpacity'));
  const noiseOpacity =
    overrides.noiseOpacity ?? (Number.isFinite(rawNoise) ? rawNoise : DEFAULT_ACRYLIC.noiseOpacity);
  const border = overrides.border ?? (read('border') || DEFAULT_ACRYLIC.border);
  const fallback = overrides.fallback ?? (read('fallback') || DEFAULT_ACRYLIC.fallback);
  const reducedTransparency = overrides.reducedTransparency ?? prefersReducedTransparency();

  return {
    tint,
    tintOpacity: Math.min(1, Math.max(0, tintOpacity)),
    blur,
    saturation,
    brightness,
    noiseOpacity: Math.min(1, Math.max(0, noiseOpacity)),
    border,
    fallback,
    reducedTransparency,
  };
}

const noiseTiles = new Map<number, HTMLCanvasElement>();
let cachedNoisePattern: CanvasPattern | null | undefined;

let backdropClipPathCache: boolean | null = null;

/**
 * Returns whether the current browser engine should clip non-rectangular
 * `backdrop-filter` layers with `clip-path: path(...)` rather than SVG
 * `mask-image`.
 *
 * - **Chromium (Blink)** returns `false`: Blink ignores `clip-path` for
 *   `backdrop-filter` whenever any ancestor clips overflow with `border-radius`,
 *   leaking unclipped blurry corners; SVG `mask-image` clips cleanly.
 * - **Gecko (Firefox)** and **WebKit (Safari)** return `true`: they drop frames
 *   when rapidly replacing `mask-image` data URLs during animations/drags, while
 *   their `clip-path: path(...)` clips `backdrop-filter` reliably.
 */
export function shouldCutBackdropWithClipPath(): boolean {
  if (backdropClipPathCache !== null) return backdropClipPathCache;
  if (isServer || typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  const hasPathClip = CSS.supports('clip-path', 'path("M0 0H1V1Z")');
  const isGecko = CSS.supports('-moz-appearance', 'none');
  const isWebKit = typeof navigator !== 'undefined' && navigator.vendor === 'Apple Computer, Inc.';
  backdropClipPathCache = hasPathClip && (isGecko || isWebKit);
  return backdropClipPathCache;
}

/**
 * Generates (and caches) a deterministic variable-alpha grayscale noise tile
 * `<canvas>` of `(size × size)` pixels (defaults to `128×128` for seamless
 * frosted glass grain). Zero network requests; shared across all Acrylic surfaces.
 */
export function getNoiseTile(size = 128): HTMLCanvasElement | null {
  if (isServer) return null;
  const cached = noiseTiles.get(size);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const image = ctx.createImageData(size, size);
  const data = image.data;
  // Deterministic xorshift32 PRNG for reproducible variable-alpha monochrome grain.
  let seed = 0x6d2b79f5;
  for (let i = 0; i < data.length; i += 4) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const v = (seed >>> 0) & 0xff;
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const a = (seed >>> 0) & 0xff;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = a;
  }
  ctx.putImageData(image, 0, 0);
  noiseTiles.set(size, canvas);
  return canvas;
}

/**
 * Draws the Acrylic tint and procedural noise grain inside `fillPath` on a 2D
 * canvas context. When `params.reducedTransparency` is true, draws the opaque
 * fallback fill and skips the noise pass.
 */
export function paintAcrylicCanvas(
  ctx: CanvasRenderingContext2D,
  fillPath: Path2D,
  params: AcrylicMaterialParams,
): void {
  ctx.save();
  if (params.reducedTransparency) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = params.fallback;
    ctx.fill(fillPath);
    ctx.restore();
    return;
  }

  if (params.tintOpacity > 0) {
    ctx.globalAlpha = params.tintOpacity;
    ctx.fillStyle = params.tint;
    ctx.fill(fillPath);
  }

  if (params.noiseOpacity > 0) {
    if (cachedNoisePattern === undefined) {
      const tile = getNoiseTile();
      cachedNoisePattern = tile ? ctx.createPattern(tile, 'repeat') : null;
    }
    if (cachedNoisePattern) {
      ctx.globalAlpha = params.noiseOpacity;
      ctx.fillStyle = cachedNoisePattern;
      ctx.fill(fillPath);
    }
  }
  ctx.restore();
}
