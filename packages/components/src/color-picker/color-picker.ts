import {
  AriaForwardingController,
  FormAssociatedElement,
  autoPosition,
  emit,
  enterTopLayer,
  exitTopLayer,
  overlayManager,
  prop,
  setLabels,
  uniqueId,
  type PropertyValues,
} from '@kerno/core';
import { fadeOut, slideIn, type MotionHandle } from '@kerno/effects/motion';
import type { CornerKind } from '@kerno/effects/shape';
import { LazyShapeOutlineController } from '@kerno/effects/shape/lazy';
import type { KButton } from '@kerno/primitives/button';
import { getIcon } from '@kerno/primitives/icon';
import type { KInput } from '@kerno/primitives/input';
import type { KNumberInput } from '@kerno/primitives/number-input';
import {
  formatColor,
  formatHasAlpha,
  generateHarmonies,
  generateTonalScale,
  getContrastInfo,
  hslaToHsva,
  hsvaToRgba,
  parseColor,
  rgbaToHsla,
  rgbaToHsva,
  type ColorFormat,
  type Hsva,
} from './color.js';
import { colorInputStyles, colorPickerStyles } from './color-picker.styles.js';

export type ColorInputSize = 'sm' | 'md' | 'lg';
export type ColorPickerModel = 'rgb' | 'hsv' | 'hsl';

export interface ColorChangeDetail {
  value: string;
  hex: string;
  rgba: string;
  hsla: string;
}

interface EyeDropperCtor {
  new (): { open(): Promise<{ sRGBHex: string }> };
}

const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));

/**
 * Kerno Architectural Color Instrument — a zero-dependency HSVA / HSL / RGB
 * color picker built around Kerno's design philosophy ("Build interfaces with
 * structure"):
 * - Parametric `shape` (`rounded` | `chamfer` | `scallop` | `notch`) & `acrylic` surface
 * - Live chromatic ambient light halo tinted by the active color
 * - 2D Hue × Saturation chromatic stage with precision crosshairs & contrast-adaptive reticle
 * - Interactive 5-step live tonal scale rail (click any tint or shade to jump immediately)
 * - Live telemetry bar: A/B split specimen (click original half to revert), one-click
 *   copyable readout, real-time WCAG 2.1 contrast ratio badge, and optional EyeDropper
 * - Collapsible color-space inspector composed with Kerno's `<k-input>`, `<k-number-input>`,
 *   and `<k-button>`, featuring RGB / HSV / HSL segmented switching and live color harmonies
 *
 * @tag k-color-picker
 *
 * @csspart shell - Outer architectural surface container.
 * @csspart header - Optional heading title.
 * @csspart spectrum - 2D hue/saturation chromatic stage (aliased as `saturation`).
 * @csspart tonal-rail - Interactive 5-step live tint/shade rail (aliased as `preview`).
 * @csspart telemetry - Live specimen, copyable readout, and WCAG contrast bar.
 * @csspart value - Horizontal brightness/value slider bar.
 * @csspart alpha - Horizontal alpha opacity slider bar.
 * @csspart more-toggle - Collapsible inspector toggle button.
 * @csspart details - Expandable RGB/HSV/HSL/HEX inspector & harmony strip.
 * @csspart swatches - Preset swatch palette grid.
 * @csspart actions - Optional Done / Cancel button bar.
 *
 * @fires k-color-change - Fired when selected color changes (`{ value, hex, rgba, hsla }`).
 * @fires k-confirm - Fired when Done is clicked in `with-actions` mode (`{ value, hex, rgba, hsla }`).
 * @fires k-cancel - Fired when Cancel is clicked in `with-actions` mode.
 * @fires input - Fired continuously while dragging or typing.
 * @fires change - Fired when selection commits.
 */
export class KColorPicker extends FormAssociatedElement {
  static override styles = colorPickerStyles;
  static override template = /* html */ `<div part="shell" class="shell"><div class="header-row" hidden><div part="header" class="header"></div><span class="coord-tag"></span></div><div class="spectrum-row"><div part="spectrum saturation" class="spectrum" role="slider" aria-label="Color spectrum" tabindex="0"><div class="spectrum-sat"></div><div class="crosshair-x"></div><div class="crosshair-y"></div><div class="spectrum-thumb"></div></div><div part="tonal-rail preview" class="tonal-rail" role="group" aria-label="Tonal scale"><button class="tonal-step" type="button" data-step="0"><span class="tonal-step-fill"></span></button><button class="tonal-step" type="button" data-step="1"><span class="tonal-step-fill"></span></button><button class="tonal-step" type="button" data-step="2" data-current><span class="tonal-step-fill"></span></button><button class="tonal-step" type="button" data-step="3"><span class="tonal-step-fill"></span></button><button class="tonal-step" type="button" data-step="4"><span class="tonal-step-fill"></span></button></div></div><div part="telemetry" class="telemetry"><div class="specimen"><button class="specimen-orig" type="button" aria-label="Revert to original color"></button><div class="specimen-live"></div></div><button class="readout-btn" type="button" aria-label="Copy"><span class="readout-text"></span><span class="readout-icon" aria-hidden="true"></span></button><div class="contrast-pill" aria-label="Contrast ratio"><span class="contrast-sample">Aa</span><span class="contrast-grade"></span><span class="contrast-ratio"></span></div><button class="eye-btn" type="button" aria-label="Pick color from screen" hidden></button></div><div class="sliders"><div class="slider-group"><div class="slider-head"><span class="value-label">Brightness</span><span class="slider-val value-readout"></span></div><div part="value" class="bar value-bar" role="slider" aria-label="Brightness" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="bar-thumb value-thumb"></div></div></div><div class="slider-group alpha-group" hidden><div class="slider-head"><span class="alpha-label">Opacity</span><span class="slider-val alpha-readout"></span></div><div part="alpha" class="bar alpha-bar" role="slider" aria-label="Opacity" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="alpha-gradient"></div><div class="bar-thumb alpha-thumb"></div></div></div></div><div class="more-row"><span class="more-rule" aria-hidden="true"></span><button part="more-toggle" class="more-btn" type="button" aria-expanded="false"><span class="more-label">More</span><span class="more-chevron" aria-hidden="true"></span></button><span class="more-rule" aria-hidden="true"></span></div><div part="details" class="details" hidden><div class="details-top"><div class="model-seg" role="radiogroup" aria-label="Color model"><button class="seg-btn" type="button" role="radio" data-model="rgb" aria-checked="true">RGB</button><button class="seg-btn" type="button" role="radio" data-model="hsv" aria-checked="false">HSV</button><button class="seg-btn" type="button" role="radio" data-model="hsl" aria-checked="false">HSL</button></div><k-input class="hex-input" size="sm" autocomplete="off" maxlength="8" aria-label="Hex"><span slot="prefix" class="hex-prefix">#</span></k-input></div><div class="channels"><div class="channel-cell"><span class="channel-label" data-ch-label="0">R</span><k-number-input class="channel-input" size="sm" hide-steppers data-ch="0" min="0" max="255" step="1"></k-number-input></div><div class="channel-cell"><span class="channel-label" data-ch-label="1">G</span><k-number-input class="channel-input" size="sm" hide-steppers data-ch="1" min="0" max="255" step="1"></k-number-input></div><div class="channel-cell"><span class="channel-label" data-ch-label="2">B</span><k-number-input class="channel-input" size="sm" hide-steppers data-ch="2" min="0" max="255" step="1"></k-number-input></div><div class="channel-cell channel-alpha" hidden><span class="channel-label" data-ch-label="3">A%</span><k-number-input class="channel-input" size="sm" hide-steppers data-ch="3" min="0" max="100" step="1"></k-number-input></div></div><div class="harmonies-row"><span class="harmonies-label">Harmonies</span><div class="harmonies"><button class="harmony-chip" type="button" data-harmony="0"></button><button class="harmony-chip" type="button" data-harmony="1"></button><button class="harmony-chip" type="button" data-harmony="2"></button><button class="harmony-chip" type="button" data-harmony="3"></button></div></div></div><div part="swatches" class="swatches"></div><div part="actions" class="actions" hidden><k-button part="confirm-button" class="action-btn confirm-btn" variant="accent" size="sm">Done</k-button><k-button part="cancel-button" class="action-btn cancel-btn" variant="standard" size="sm">Cancel</k-button></div></div>`;

  @prop({ reflect: true }) accessor value = '#0d9488';
  @prop({ reflect: true }) accessor format: ColorFormat = 'hex';
  @prop({ reflect: true }) accessor heading = '';
  @prop({ reflect: true }) accessor shape: CornerKind = 'rounded';
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;
  @prop({ type: Boolean, reflect: true }) accessor bare = false;
  @prop({ type: Boolean, attribute: 'with-alpha', reflect: true }) accessor withAlpha = false;
  @prop({ type: Boolean, attribute: 'full-width', reflect: true }) accessor fullWidth = false;
  @prop({ type: Boolean, attribute: 'hide-more', reflect: true }) accessor hideMore = false;
  @prop({ type: Boolean, attribute: 'more-expanded', reflect: true })
  accessor moreExpanded = false;
  @prop({ type: Boolean, attribute: 'with-actions', reflect: true }) accessor withActions = false;
  @prop({ attribute: false }) accessor swatches: readonly string[] = [];

  #shellEl!: HTMLDivElement;
  #headerRow!: HTMLDivElement;
  #headerEl!: HTMLDivElement;
  #coordTag!: HTMLSpanElement;
  #spectrumEl!: HTMLDivElement;
  #crossX!: HTMLDivElement;
  #crossY!: HTMLDivElement;
  #spectrumThumb!: HTMLDivElement;
  #tonalSteps!: HTMLButtonElement[];
  #tonalFills!: HTMLSpanElement[];
  #specimenOrig!: HTMLButtonElement;
  #specimenLive!: HTMLDivElement;
  #readoutBtn!: HTMLButtonElement;
  #readoutText!: HTMLSpanElement;
  #readoutIcon!: HTMLSpanElement;
  #contrastPill!: HTMLDivElement;
  #contrastSample!: HTMLSpanElement;
  #contrastGrade!: HTMLSpanElement;
  #contrastRatio!: HTMLSpanElement;
  #eyeBtn!: HTMLButtonElement;
  #valueLabel!: HTMLSpanElement;
  #valueReadout!: HTMLSpanElement;
  #valueBar!: HTMLDivElement;
  #valueThumb!: HTMLDivElement;
  #alphaGroup!: HTMLDivElement;
  #alphaLabel!: HTMLSpanElement;
  #alphaReadout!: HTMLSpanElement;
  #alphaBar!: HTMLDivElement;
  #alphaGrad!: HTMLDivElement;
  #alphaThumb!: HTMLDivElement;
  #moreRow!: HTMLDivElement;
  #moreBtn!: HTMLButtonElement;
  #moreLabel!: HTMLSpanElement;
  #detailsEl!: HTMLDivElement;
  #segBtns!: HTMLButtonElement[];
  #hexInput!: KInput;
  #channelsEl!: HTMLDivElement;
  #channelInputs!: KNumberInput[];
  #channelLabels!: HTMLSpanElement[];
  #channelAlphaCell!: HTMLDivElement;
  #harmoniesLabel!: HTMLSpanElement;
  #harmonyChips!: HTMLButtonElement[];
  #swatchesEl!: HTMLDivElement;
  #actionsEl!: HTMLDivElement;
  #confirmBtn!: KButton;
  #cancelBtn!: KButton;

  #model: ColorPickerModel = 'rgb';
  #hsva: Hsva = { h: 175, s: 91, v: 58, a: 1 };
  #committedHsva: Hsva = { h: 175, s: 91, v: 58, a: 1 };
  #tonalValues: Hsva[] = [];
  #harmonyValues: Hsva[] = [];
  #defaultValue = '#0d9488';
  #defaultCaptured = false;
  #copyTimer: ReturnType<typeof setTimeout> | null = null;

  readonly #shapeOutline = new LazyShapeOutlineController(this, {
    getTarget: () => (this.bare ? null : (this.#shellEl ?? null)),
    getKind: () => this.shape,
  });

  override connectedCallback(): void {
    if (!this.#defaultCaptured) {
      this.#defaultValue = this.getAttribute('value') ?? this.value;
      const parsed = parseColor(this.#defaultValue);
      if (parsed) this.#committedHsva = { ...parsed };
      this.#defaultCaptured = true;
    }
    super.connectedCallback();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.#copyTimer !== null) {
      clearTimeout(this.#copyTimer);
      this.#copyTimer = null;
    }
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.value = this.#defaultValue;
    this.#syncFromValue();
    this.#committedHsva = { ...this.#hsva };
    this.#renderAll();
    this.#syncForm();
  }

  protected override setup(): void {
    const q = <T extends Element>(sel: string): T => this.renderRoot.querySelector(sel) as T;
    this.#shellEl = q('.shell');
    this.#headerRow = q('.header-row');
    this.#headerEl = q('.header');
    this.#coordTag = q('.coord-tag');
    this.#spectrumEl = q('.spectrum');
    this.#crossX = q('.crosshair-x');
    this.#crossY = q('.crosshair-y');
    this.#spectrumThumb = q('.spectrum-thumb');
    this.#tonalSteps = Array.from(
      this.renderRoot.querySelectorAll<HTMLButtonElement>('.tonal-step'),
    );
    this.#tonalFills = Array.from(
      this.renderRoot.querySelectorAll<HTMLSpanElement>('.tonal-step-fill'),
    );
    this.#specimenOrig = q('.specimen-orig');
    this.#specimenLive = q('.specimen-live');
    this.#readoutBtn = q('.readout-btn');
    this.#readoutText = q('.readout-text');
    this.#readoutIcon = q('.readout-icon');
    this.#contrastPill = q('.contrast-pill');
    this.#contrastSample = q('.contrast-sample');
    this.#contrastGrade = q('.contrast-grade');
    this.#contrastRatio = q('.contrast-ratio');
    this.#eyeBtn = q('.eye-btn');
    this.#valueLabel = q('.value-label');
    this.#valueReadout = q('.value-readout');
    this.#valueBar = q('.value-bar');
    this.#valueThumb = q('.value-thumb');
    this.#alphaGroup = q('.alpha-group');
    this.#alphaLabel = q('.alpha-label');
    this.#alphaReadout = q('.alpha-readout');
    this.#alphaBar = q('.alpha-bar');
    this.#alphaGrad = q('.alpha-gradient');
    this.#alphaThumb = q('.alpha-thumb');
    this.#moreRow = q('.more-row');
    this.#moreBtn = q('.more-btn');
    this.#moreLabel = q('.more-label');
    this.#detailsEl = q('.details');
    this.#segBtns = Array.from(this.renderRoot.querySelectorAll<HTMLButtonElement>('.seg-btn'));
    this.#hexInput = q('.hex-input');
    this.#channelsEl = q('.channels');
    this.#channelInputs = Array.from(
      this.renderRoot.querySelectorAll<KNumberInput>('.channel-input'),
    );
    this.#channelLabels = Array.from(
      this.renderRoot.querySelectorAll<HTMLSpanElement>('.channel-label'),
    );
    this.#channelAlphaCell = q('.channel-alpha');
    this.#harmoniesLabel = q('.harmonies-label');
    this.#harmonyChips = Array.from(
      this.renderRoot.querySelectorAll<HTMLButtonElement>('.harmony-chip'),
    );
    this.#swatchesEl = q('.swatches');
    this.#actionsEl = q('.actions');
    this.#confirmBtn = q('.confirm-btn');
    this.#cancelBtn = q('.cancel-btn');

    const moreChevron = this.renderRoot.querySelector('.more-chevron');
    if (moreChevron) {
      moreChevron.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${getIcon('chevron-down') ?? ''}</svg>`;
    }
    this.#setCopyIcon(false);
    this.#eyeBtn.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${getIcon('pipette') ?? ''}</svg>`;

    // 2D Hue (X) × Saturation (Y, top=100%, bottom=0%) chromatic stage
    this.#bindDrag(
      this.#spectrumEl,
      (rx, ry) => {
        this.#hsva = {
          ...this.#hsva,
          h: Math.round(rx * 360),
          s: Math.round((1 - ry) * 100),
        };
        this.#commitHsva(false);
      },
      (dragging) => {
        this.#spectrumEl.classList.toggle('dragging', dragging);
      },
    );

    // Brightness / Value slider
    this.#bindDrag(this.#valueBar, (rx) => {
      this.#hsva = { ...this.#hsva, v: Math.round(rx * 100) };
      this.#commitHsva(false);
    });

    // Opacity / Alpha slider
    this.#bindDrag(this.#alphaBar, (rx) => {
      this.#hsva = { ...this.#hsva, a: Number(rx.toFixed(2)) };
      this.#commitHsva(false);
    });

    this.#spectrumEl.addEventListener('keydown', (e) => {
      if (this.isDisabled) return;
      const hDelta = e.shiftKey ? 15 : 5;
      const sDelta = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowRight') this.#hsva.h = (this.#hsva.h + hDelta) % 360;
      else if (e.key === 'ArrowLeft') this.#hsva.h = (this.#hsva.h - hDelta + 360) % 360;
      else if (e.key === 'ArrowUp') this.#hsva.s = Math.min(100, this.#hsva.s + sDelta);
      else if (e.key === 'ArrowDown') this.#hsva.s = Math.max(0, this.#hsva.s - sDelta);
      else return;
      e.preventDefault();
      this.#commitHsva(true);
    });

    this.#valueBar.addEventListener('keydown', (e) => {
      if (this.isDisabled) return;
      const delta = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
        this.#hsva.v = Math.min(100, this.#hsva.v + delta);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
        this.#hsva.v = Math.max(0, this.#hsva.v - delta);
      else return;
      e.preventDefault();
      this.#commitHsva(true);
    });

    this.#alphaBar.addEventListener('keydown', (e) => {
      if (this.isDisabled) return;
      const delta = e.shiftKey ? 0.1 : 0.05;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
        this.#hsva.a = Math.min(1, Number((this.#hsva.a + delta).toFixed(2)));
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
        this.#hsva.a = Math.max(0, Number((this.#hsva.a - delta).toFixed(2)));
      else return;
      e.preventDefault();
      this.#commitHsva(true);
    });

    // Interactive 5-step tonal rail
    for (const stepBtn of this.#tonalSteps) {
      stepBtn.addEventListener('click', () => {
        if (this.isDisabled) return;
        const idx = Number(stepBtn.dataset.step);
        if (idx === 2) return;
        const next = this.#tonalValues[idx];
        if (!next) return;
        this.#hsva = { ...next };
        this.#commitHsva(true);
      });
    }

    // Click original half of A/B specimen to instant-revert
    this.#specimenOrig.addEventListener('click', () => {
      if (this.isDisabled) return;
      this.#hsva = { ...this.#committedHsva };
      this.#commitHsva(true);
    });

    // One-click copy formatted color readout
    this.#readoutBtn.addEventListener('click', () => {
      if (this.isDisabled) return;
      const text = this.#readoutText.textContent ?? this.value;
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(text).catch(() => {});
      }
      this.#readoutBtn.setAttribute('data-copied', '');
      this.#setCopyIcon(true);
      if (this.#copyTimer !== null) clearTimeout(this.#copyTimer);
      this.#copyTimer = setTimeout(() => {
        this.#readoutBtn.removeAttribute('data-copied');
        this.#setCopyIcon(false);
        this.#copyTimer = null;
      }, 1200);
    });

    // Built-in EyeDropper
    this.#eyeBtn.addEventListener('click', async () => {
      if (this.isDisabled) return;
      const EyeDropperAPI = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
      if (!EyeDropperAPI) return;
      try {
        const result = await new EyeDropperAPI().open();
        const parsed = parseColor(result.sRGBHex);
        if (parsed) {
          this.#hsva = { ...parsed, a: this.#hsva.a };
          this.#commitHsva(true);
        }
      } catch {
        // User canceled eyedropper
      }
    });

    this.#moreBtn.addEventListener('click', () => {
      if (this.isDisabled) return;
      this.moreExpanded = !this.moreExpanded;
    });

    // Segmented RGB / HSV / HSL switcher
    for (const segBtn of this.#segBtns) {
      segBtn.addEventListener('click', () => {
        if (this.isDisabled) return;
        const m = segBtn.dataset.model as ColorPickerModel | undefined;
        if (!m || m === this.#model) return;
        this.#model = m;
        this.#renderDetails();
      });
    }

    this.#hexInput.addEventListener('input', (e) => {
      e.stopPropagation();
      if (this.isDisabled) return;
      const cleaned = this.#hexInput.value.trim().replace(/^#/, '');
      if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(cleaned)) return;
      const parsed = parseColor(`#${cleaned}`);
      if (!parsed) return;
      this.#hsva = { ...parsed, a: cleaned.length === 8 ? parsed.a : this.#hsva.a };
      this.#commitHsva(true);
    });

    this.#hexInput.addEventListener('change', (e) => {
      e.stopPropagation();
    });

    this.#hexInput.addEventListener('blur', () => {
      this.#renderDetails();
    });

    for (const input of this.#channelInputs) {
      const handleChannel = (e: Event): void => {
        e.stopPropagation();
        if (this.isDisabled) return;
        const ch = Number(input.dataset.ch);
        const raw = input.value;
        if (raw === null || !Number.isFinite(raw)) return;

        if (ch === 3) {
          this.#hsva = { ...this.#hsva, a: Number((clamp(raw, 0, 100) / 100).toFixed(2)) };
          this.#commitHsva(true);
          return;
        }

        if (this.#model === 'rgb') {
          const rgba = hsvaToRgba(this.#hsva);
          if (ch === 0) rgba.r = clamp(Math.round(raw), 0, 255);
          else if (ch === 1) rgba.g = clamp(Math.round(raw), 0, 255);
          else if (ch === 2) rgba.b = clamp(Math.round(raw), 0, 255);
          this.#hsva = rgbaToHsva(rgba);
        } else if (this.#model === 'hsv') {
          if (ch === 0) this.#hsva = { ...this.#hsva, h: clamp(Math.round(raw), 0, 360) };
          else if (ch === 1) this.#hsva = { ...this.#hsva, s: clamp(Math.round(raw), 0, 100) };
          else if (ch === 2) this.#hsva = { ...this.#hsva, v: clamp(Math.round(raw), 0, 100) };
        } else {
          const hsla = rgbaToHsla(hsvaToRgba(this.#hsva));
          if (ch === 0) hsla.h = clamp(Math.round(raw), 0, 360);
          else if (ch === 1) hsla.s = clamp(Math.round(raw), 0, 100);
          else if (ch === 2) hsla.l = clamp(Math.round(raw), 0, 100);
          this.#hsva = hslaToHsva(hsla.h, hsla.s, hsla.l, this.#hsva.a);
        }
        this.#commitHsva(true);
      };

      input.addEventListener('input', handleChannel);
      input.addEventListener('change', (e) => {
        e.stopPropagation();
      });
      input.addEventListener('blur', () => {
        this.#renderDetails();
      });
    }

    // Live color harmonies
    for (const chip of this.#harmonyChips) {
      chip.addEventListener('click', () => {
        if (this.isDisabled) return;
        const idx = Number(chip.dataset.harmony);
        const target = this.#harmonyValues[idx];
        if (!target) return;
        this.#hsva = { ...target };
        this.#commitHsva(true);
      });
    }

    this.#confirmBtn.addEventListener('click', () => {
      if (this.isDisabled) return;
      this.#committedHsva = { ...this.#hsva };
      this.#renderAll();
      const detail = this.#buildDetail();
      emit<ColorChangeDetail>(this, 'k-confirm', detail);
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });

    this.#cancelBtn.addEventListener('click', () => {
      if (this.isDisabled) return;
      this.#hsva = { ...this.#committedHsva };
      const formatted = formatColor(this.#hsva, this.format);
      this.value = formatted;
      this.#renderAll();
      this.#renderSwatches();
      this.#syncForm();
      emit<ColorChangeDetail>(this, 'k-color-change', this.#buildDetail());
      emit<void>(this, 'k-cancel', undefined);
    });
  }

  protected override update(changed: PropertyValues): void {
    setLabels(this.renderRoot, [
      ['.spectrum', this.localize.term('colorArea')],
      ['.tonal-rail', this.localize.term('tonalScale')],
      ['.specimen-orig', this.localize.term('revertColor')],
      ['.readout-btn', this.localize.term('copy')],
      ['.contrast-pill', this.localize.term('contrastRatio')],
      ['.eye-btn', this.localize.term('pickScreenColor')],
      ['.value-bar', this.localize.term('brightness')],
      ['.alpha-bar', this.localize.term('opacity')],
      ['.model-seg', this.localize.term('colorModel')],
      ['.hex-input', this.localize.term('hex')],
    ]);

    if (changed.has('value')) {
      this.#syncFromValue();
    }
    if (changed.has('format')) {
      this.value = formatColor(this.#hsva, this.format);
    }

    this.#headerRow.hidden = !this.heading;
    this.#headerEl.textContent = this.heading;
    this.#valueLabel.textContent = this.localize.term('brightness');
    this.#alphaLabel.textContent = this.localize.term('opacity');
    this.#harmoniesLabel.textContent = this.localize.term('harmonies');

    const hasEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;
    this.#eyeBtn.hidden = !hasEyeDropper;

    this.#moreRow.hidden = this.hideMore;
    const expanded = !this.hideMore && this.moreExpanded;
    this.#moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    this.#moreLabel.textContent = expanded
      ? this.localize.term('less')
      : this.localize.term('more');
    this.#detailsEl.hidden = !expanded;

    const disabled = this.isDisabled;
    this.#hexInput.disabled = disabled;
    for (const input of this.#channelInputs) input.disabled = disabled;
    this.#confirmBtn.disabled = disabled;
    this.#cancelBtn.disabled = disabled;

    this.#actionsEl.hidden = !this.withActions;
    this.#confirmBtn.textContent = this.getAttribute('confirm-label') || this.localize.term('done');
    this.#cancelBtn.textContent = this.getAttribute('cancel-label') || this.localize.term('cancel');

    this.#renderAll();
    if (changed.size === 0 || changed.has('swatches') || changed.has('value')) {
      this.#renderSwatches();
    }
    this.#syncForm();
    this.#shapeOutline.sync();
  }

  #setCopyIcon(copied: boolean): void {
    this.#readoutIcon.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${getIcon(copied ? 'check' : 'copy') ?? ''}</svg>`;
  }

  #bindDrag(
    el: HTMLElement,
    onMove: (rx: number, ry: number) => void,
    onState?: (dragging: boolean) => void,
  ): void {
    let dragging = false;
    const sample = (e: PointerEvent): void => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const rx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ry = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      onMove(rx, ry);
    };
    el.addEventListener('pointerdown', (e) => {
      if (this.isDisabled || e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      onState?.(true);
      el.focus();
      el.setPointerCapture(e.pointerId);
      sample(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      sample(e);
    });
    const stop = (): void => {
      if (!dragging) return;
      dragging = false;
      onState?.(false);
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
  }

  #syncFromValue(): void {
    const parsed = parseColor(this.value);
    if (parsed) this.#hsva = parsed;
  }

  #showAlpha(): boolean {
    return this.withAlpha || formatHasAlpha(this.format);
  }

  #renderAll(): void {
    const { h, s, v, a } = this.#hsva;
    const showAlpha = this.#showAlpha();
    const rgba = hsvaToRgba(this.#hsva);
    const fullBright = hsvaToRgba({ h, s, v: 100, a: 1 });
    const contrast = getContrastInfo(rgba);
    const liveCss = `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${a})`;
    const origRgba = hsvaToRgba(this.#committedHsva);
    const origCss = `rgba(${origRgba.r}, ${origRgba.g}, ${origRgba.b}, ${origRgba.a})`;

    // Subtle live chromatic ambient glow on outer shell
    this.style.setProperty('--_glow', `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, 0.16)`);
    this.style.setProperty('--_center-ink', contrast.ink);

    // Coordinate telemetry in header
    this.#coordTag.textContent = `H ${Math.round(h)}° · S ${Math.round(s)}%`;

    // Position 2D spectrum reticle & crosshairs
    const leftPct = `${(clamp(h, 0, 360) / 360) * 100}%`;
    const topPct = `${100 - clamp(s, 0, 100)}%`;
    this.#spectrumThumb.style.left = leftPct;
    this.#spectrumThumb.style.top = topPct;
    this.#spectrumThumb.style.backgroundColor = `rgb(${fullBright.r}, ${fullBright.g}, ${fullBright.b})`;
    this.#crossX.style.left = leftPct;
    this.#crossY.style.top = topPct;
    const spectrumLuma = 0.299 * fullBright.r + 0.587 * fullBright.g + 0.114 * fullBright.b;
    this.#spectrumThumb.classList.toggle('light', spectrumLuma < 125);

    // Interactive 5-step tonal scale rail
    this.#tonalValues = generateTonalScale(this.#hsva);
    for (let i = 0; i < this.#tonalSteps.length; i++) {
      const stepHsva = this.#tonalValues[i]!;
      const stepRgba = hsvaToRgba(stepHsva);
      const stepHex = formatColor(stepHsva, 'hex').toUpperCase();
      this.#tonalFills[i]!.style.backgroundColor =
        `rgba(${stepRgba.r}, ${stepRgba.g}, ${stepRgba.b}, ${stepRgba.a})`;
      this.#tonalSteps[i]!.setAttribute('aria-label', this.localize.term('selectColor', stepHex));
      this.#tonalSteps[i]!.title = stepHex;
    }

    // Telemetry strip: A/B specimen, copyable readout, WCAG contrast badge
    this.#specimenOrig.style.backgroundColor = origCss;
    this.#specimenOrig.title = `${this.localize.term('revertColor')} (${formatColor(this.#committedHsva, 'hex').toUpperCase()})`;
    this.#specimenLive.style.backgroundColor = liveCss;
    this.#readoutText.textContent = formatColor(
      this.#hsva,
      showAlpha ? 'hexa' : 'hex',
    ).toUpperCase();
    this.#contrastPill.dataset.grade = contrast.grade;
    this.#contrastSample.style.backgroundColor = `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`;
    this.#contrastSample.style.color = contrast.ink;
    this.#contrastGrade.textContent = contrast.grade;
    this.#contrastRatio.textContent = `${contrast.ratio}`;

    // Value / Brightness slider
    const vRounded = Math.round(v);
    this.#valueBar.style.background = `linear-gradient(to right, #000000, rgb(${fullBright.r}, ${fullBright.g}, ${fullBright.b}))`;
    this.#valueThumb.style.left = `${clamp(v, 0, 100)}%`;
    this.#valueBar.setAttribute('aria-valuenow', String(vRounded));
    this.#valueReadout.textContent = `${vRounded}%`;

    // Opacity / Alpha slider
    this.#alphaGroup.hidden = !showAlpha;
    if (showAlpha) {
      const aPct = Math.round(a * 100);
      this.#alphaGrad.style.background = `linear-gradient(to right, rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, 0), rgb(${rgba.r}, ${rgba.g}, ${rgba.b}))`;
      this.#alphaThumb.style.left = `${a * 100}%`;
      this.#alphaBar.setAttribute('aria-valuenow', String(aPct));
      this.#alphaReadout.textContent = `${aPct}%`;
    }

    this.#renderDetails();
  }

  #renderDetails(): void {
    const showAlpha = this.#showAlpha();
    const rgba = hsvaToRgba(this.#hsva);
    const hsla = rgbaToHsla(rgba);
    const active = this.renderRoot.activeElement;

    for (const btn of this.#segBtns) {
      btn.setAttribute('aria-checked', btn.dataset.model === this.#model ? 'true' : 'false');
    }

    this.#hexInput.maxLength = showAlpha ? 8 : 6;
    if (active !== this.#hexInput) {
      this.#hexInput.value = formatColor(this.#hsva, showAlpha ? 'hexa' : 'hex')
        .slice(1)
        .toUpperCase();
    }

    const specs: Array<{ short: string; label: string; value: number; max: number }> =
      this.#model === 'rgb'
        ? [
            { short: 'R', label: this.localize.term('red'), value: rgba.r, max: 255 },
            { short: 'G', label: this.localize.term('green'), value: rgba.g, max: 255 },
            { short: 'B', label: this.localize.term('blue'), value: rgba.b, max: 255 },
          ]
        : this.#model === 'hsv'
          ? [
              {
                short: 'H',
                label: this.localize.term('hue'),
                value: Math.round(this.#hsva.h),
                max: 360,
              },
              {
                short: 'S',
                label: this.localize.term('saturation'),
                value: Math.round(this.#hsva.s),
                max: 100,
              },
              {
                short: 'V',
                label: this.localize.term('brightness'),
                value: Math.round(this.#hsva.v),
                max: 100,
              },
            ]
          : [
              { short: 'H', label: this.localize.term('hue'), value: hsla.h, max: 360 },
              { short: 'S', label: this.localize.term('saturation'), value: hsla.s, max: 100 },
              { short: 'L', label: this.localize.term('lightness'), value: hsla.l, max: 100 },
            ];

    for (let i = 0; i < 3; i++) {
      const spec = specs[i]!;
      const input = this.#channelInputs[i]!;
      const label = this.#channelLabels[i]!;
      input.max = spec.max;
      input.setAttribute('aria-label', spec.label);
      if (active !== input) input.value = spec.value;
      label.textContent = spec.short;
      label.title = spec.label;
    }

    this.#channelsEl.classList.toggle('has-alpha', showAlpha);
    this.#channelAlphaCell.hidden = !showAlpha;
    if (showAlpha) {
      const alphaInput = this.#channelInputs[3]!;
      const alphaLabel = this.#channelLabels[3]!;
      const text = `${this.localize.term('opacity')} (%)`;
      alphaInput.setAttribute('aria-label', text);
      if (active !== alphaInput) alphaInput.value = Math.round(this.#hsva.a * 100);
      alphaLabel.textContent = 'A%';
      alphaLabel.title = text;
    }

    // Live color harmonies
    const harmonies = generateHarmonies(this.#hsva);
    this.#harmonyValues = harmonies.map((entry) => entry.hsva);
    for (let i = 0; i < this.#harmonyChips.length; i++) {
      const entry = harmonies[i]!;
      const chip = this.#harmonyChips[i]!;
      const hRgba = hsvaToRgba(entry.hsva);
      const hHex = formatColor(entry.hsva, 'hex').toUpperCase();
      const hContrast = getContrastInfo(hRgba);
      chip.style.backgroundColor = `rgb(${hRgba.r}, ${hRgba.g}, ${hRgba.b})`;
      chip.style.color = hContrast.ink;
      chip.textContent = entry.label;
      chip.title = `${entry.label} ${hHex}`;
      chip.setAttribute('aria-label', this.localize.term('selectColor', hHex));
    }
  }

  #renderSwatches(): void {
    this.#swatchesEl.innerHTML = '';
    const currentHex = formatColor(this.#hsva, 'hex').toLowerCase();
    for (const color of this.swatches) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.setAttribute('aria-label', this.localize.term('selectColor', color));
      const parsed = parseColor(color);
      const swatchHex = parsed ? formatColor(parsed, 'hex').toLowerCase() : color.toLowerCase();
      btn.setAttribute('aria-pressed', swatchHex === currentHex ? 'true' : 'false');

      const fill = document.createElement('span');
      fill.className = 'swatch-fill';
      fill.style.backgroundColor = color;
      btn.append(fill);

      btn.addEventListener('click', () => {
        if (!parsed) return;
        this.#hsva = parsed;
        this.#commitHsva(true);
      });
      this.#swatchesEl.append(btn);
    }
  }

  #buildDetail(): ColorChangeDetail {
    return {
      value: formatColor(this.#hsva, this.format),
      hex: formatColor(this.#hsva, 'hex'),
      rgba: formatColor(this.#hsva, 'rgba'),
      hsla: formatColor(this.#hsva, 'hsla'),
    };
  }

  #commitHsva(commitChange: boolean): void {
    const detail = this.#buildDetail();
    this.value = detail.value;
    this.#renderAll();
    this.#renderSwatches();
    this.markInteracted();
    this.#syncForm();

    emit<ColorChangeDetail>(this, 'k-color-change', detail);
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    if (commitChange) {
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
  }

  #syncForm(): void {
    this.setFormValue(this.isDisabled || !this.value ? null : this.value);
  }
}

/**
 * Form-associated color text input paired with a live swatch trigger, optional
 * EyeDropper button, and a Top-Layer Acrylic `<k-color-picker>` dropdown.
 *
 * @tag k-color-input
 *
 * @csspart control - Input container.
 * @csspart panel - Top-Layer color picker popover.
 *
 * @fires k-color-change - Fired when the color changes (`{ value, hex, rgba, hsla }`).
 */
export class KColorInput extends FormAssociatedElement {
  static override styles = colorInputStyles;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override template = /* html */ `<div part="control" class="control"><button class="swatch-btn" type="button" aria-label="Toggle color picker"><span class="swatch-btn-fill"></span></button><input class="input" type="text" autocomplete="off" spellcheck="false" /><button class="icon-btn eye-btn" type="button" aria-label="Pick color from screen" hidden></button><button class="icon-btn clear-btn" type="button" aria-label="Clear color" hidden></button></div><div part="panel" class="panel" role="dialog" aria-label="Color picker"></div>`;

  @prop({ reflect: true }) accessor value = '';
  @prop({ reflect: true }) accessor format: ColorFormat = 'hex';
  @prop({ reflect: true }) accessor placeholder = '#0d9488';
  @prop({ reflect: true }) accessor size: ColorInputSize = 'md';
  @prop({ reflect: true }) accessor shape: CornerKind = 'rounded';
  @prop({ type: Boolean, attribute: 'with-alpha', reflect: true }) accessor withAlpha = false;
  @prop({ type: Boolean, attribute: 'with-eye-dropper', reflect: true })
  accessor withEyeDropper = true;
  @prop({ type: Boolean, reflect: true }) accessor clearable = false;
  @prop({ type: Boolean, reflect: true }) accessor acrylic = false;
  @prop({ type: Boolean, reflect: true }) accessor readonly = false;
  @prop({ type: Boolean, reflect: true }) accessor open = false;
  @prop({ attribute: false }) accessor swatches: readonly string[] = [];

  readonly #overlayId = uniqueId('k-colorinput');

  #control!: HTMLDivElement;
  #swatchBtn!: HTMLButtonElement;
  #swatchFill!: HTMLSpanElement;
  #input!: HTMLInputElement;
  #eyeBtn!: HTMLButtonElement;
  #clearBtn!: HTMLButtonElement;
  #panel!: HTMLDivElement;
  #picker!: KColorPicker;

  #wasOpen = false;
  #stopPosition: (() => void) | null = null;
  #exitAnim: MotionHandle | null = null;
  #defaultValue = '';
  #defaultCaptured = false;

  readonly #shapeOutline = new LazyShapeOutlineController(this, {
    getTarget: () => this.#control ?? null,
    getKind: () => this.shape,
  });

  constructor() {
    super();
    // Forward host aria-label / aria-labelledby / <label for> to the focused inner input.
    new AriaForwardingController(this, { getTarget: () => this.#input });
  }

  override connectedCallback(): void {
    if (!this.#defaultCaptured) {
      this.#defaultValue = this.getAttribute('value') ?? this.value;
      this.#defaultCaptured = true;
    }
    super.connectedCallback();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#cleanupOverlay();
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.value = this.#defaultValue;
    this.#syncFormAndValidity();
  }

  protected override setup(): void {
    this.#control = this.renderRoot.querySelector('.control') as HTMLDivElement;
    this.#swatchBtn = this.renderRoot.querySelector('.swatch-btn') as HTMLButtonElement;
    this.#swatchFill = this.renderRoot.querySelector('.swatch-btn-fill') as HTMLSpanElement;
    this.#input = this.renderRoot.querySelector('.input') as HTMLInputElement;
    this.#eyeBtn = this.renderRoot.querySelector('.eye-btn') as HTMLButtonElement;
    this.#clearBtn = this.renderRoot.querySelector('.clear-btn') as HTMLButtonElement;
    this.#panel = this.renderRoot.querySelector('.panel') as HTMLDivElement;

    this.#eyeBtn.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${getIcon('pipette') ?? ''}</svg>`;
    this.#clearBtn.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${getIcon('close') ?? ''}</svg>`;

    this.#picker = new KColorPicker();
    this.#picker.bare = true;
    this.#picker.addEventListener('k-color-change', (e) => {
      e.stopPropagation();
      const detail = (e as CustomEvent<ColorChangeDetail>).detail;
      this.value = detail.value;
      this.#input.value = detail.value;
      this.#swatchFill.style.backgroundColor = detail.rgba;
      this.markInteracted();
      this.#syncFormAndValidity();
      emit<ColorChangeDetail>(this, 'k-color-change', detail);
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });
    this.#panel.append(this.#picker);

    this.#swatchBtn.addEventListener('click', () => {
      if (this.isDisabled || this.readonly) return;
      this.open = !this.open;
    });

    this.#input.addEventListener('focus', () => {
      if (!this.isDisabled && !this.readonly && !this.open) {
        this.open = true;
      }
    });

    this.#input.addEventListener('input', () => {
      if (this.isDisabled || this.readonly) return;
      this.value = this.#input.value;
      const parsed = parseColor(this.value);
      if (parsed) {
        this.#picker.value = this.value;
        this.#swatchFill.style.backgroundColor = formatColor(parsed, 'rgba');
        emit<ColorChangeDetail>(this, 'k-color-change', {
          value: this.value,
          hex: formatColor(parsed, 'hex'),
          rgba: formatColor(parsed, 'rgba'),
          hsla: formatColor(parsed, 'hsla'),
        });
      } else {
        this.#swatchFill.style.backgroundColor = 'transparent';
      }
      this.markInteracted();
      this.#syncFormAndValidity();
    });

    this.#clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.isDisabled || this.readonly) return;
      this.value = '';
      this.#input.value = '';
      this.#swatchFill.style.backgroundColor = 'transparent';
      this.markInteracted();
      this.#syncFormAndValidity();
      emit<ColorChangeDetail>(this, 'k-color-change', { value: '', hex: '', rgba: '', hsla: '' });
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });

    this.#eyeBtn.addEventListener('click', async () => {
      if (this.isDisabled || this.readonly) return;
      const EyeDropperAPI = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
      if (!EyeDropperAPI) return;
      try {
        const result = await new EyeDropperAPI().open();
        const parsed = parseColor(result.sRGBHex);
        if (parsed) {
          const formatted = formatColor(parsed, this.format);
          this.value = formatted;
          this.#picker.value = formatted;
          this.#input.value = formatted;
          this.#swatchFill.style.backgroundColor = formatColor(parsed, 'rgba');
          this.markInteracted();
          this.#syncFormAndValidity();
          emit<ColorChangeDetail>(this, 'k-color-change', {
            value: formatted,
            hex: formatColor(parsed, 'hex'),
            rgba: formatColor(parsed, 'rgba'),
            hsla: formatColor(parsed, 'hsla'),
          });
          this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
        }
      } catch {
        // User canceled eyedropper
      }
    });
  }

  protected override update(changed: PropertyValues): void {
    setLabels(this.renderRoot, [
      ['.swatch-btn', this.localize.term('toggleColorPicker')],
      ['.eye-btn', this.localize.term('pickScreenColor')],
      ['.clear-btn', this.localize.term('clearColor')],
      ['.panel', this.localize.term('colorPicker')],
    ]);
    const disabled = this.isDisabled;
    const hasEyeDropper =
      typeof window !== 'undefined' && 'EyeDropper' in window && this.withEyeDropper;

    let parsed = parseColor(this.value);
    if (changed.has('format') && parsed) {
      this.value = formatColor(parsed, this.format);
      parsed = parseColor(this.value);
    }

    this.#control.classList.toggle('disabled', disabled);
    this.#swatchBtn.disabled = disabled;
    this.#input.disabled = disabled;
    this.#input.readOnly = this.readonly;
    this.#input.placeholder = this.placeholder;
    if (this.#input.value !== this.value) this.#input.value = this.value;

    this.#swatchFill.style.backgroundColor = parsed ? formatColor(parsed, 'rgba') : 'transparent';

    this.#eyeBtn.hidden = !hasEyeDropper || disabled || this.readonly;
    this.#clearBtn.hidden = !this.clearable || disabled || this.readonly || !this.value;

    this.#picker.format = this.format;
    this.#picker.withAlpha = this.withAlpha;
    this.#picker.swatches = this.swatches;
    if (parsed) this.#picker.value = this.value;

    this.#syncFormAndValidity();
    this.#shapeOutline.sync();

    if (this.open && !this.#wasOpen && !disabled && !this.readonly) {
      this.#openOverlay();
    } else if ((!this.open || disabled || this.readonly) && this.#wasOpen) {
      this.#closeOverlay();
    }
    this.#wasOpen = this.open && !disabled && !this.readonly;
  }

  #openOverlay(): void {
    if (this.#exitAnim) {
      this.#exitAnim.cancel();
      this.#exitAnim = null;
      this.#panel.classList.remove('closing');
    }
    enterTopLayer(this.#panel);
    this.#stopPosition = autoPosition(this.#control, this.#panel, {
      placement: 'bottom-start',
      offset: 6,
    });
    overlayManager.add({
      id: this.#overlayId,
      content: this.#panel,
      trigger: this.#control,
      trapFocus: false,
      restoreFocus: false,
      closeOnEscape: true,
      closeOnOutsideClick: true,
      onRequestClose: () => {
        this.open = false;
      },
    });
    slideIn(this.#panel, { y: -4 }, { duration: 'fast' });
  }

  #closeOverlay(): void {
    overlayManager.remove(this.#overlayId, false);
    this.#stopPosition?.();
    this.#stopPosition = null;
    this.#panel.classList.add('closing');
    this.#exitAnim = fadeOut(this.#panel, { duration: 'fast' });
    void this.#exitAnim.finished.then(() => {
      if (this.open) return;
      this.#panel.classList.remove('closing');
      exitTopLayer(this.#panel);
      this.#exitAnim = null;
    });
  }

  #cleanupOverlay(): void {
    this.#exitAnim?.cancel();
    this.#exitAnim = null;
    this.#stopPosition?.();
    this.#stopPosition = null;
    exitTopLayer(this.#panel);
    overlayManager.remove(this.#overlayId, false);
    this.#wasOpen = false;
  }

  #syncFormAndValidity(): void {
    this.setFormValue(this.isDisabled || !this.value ? null : this.value);
    if (this.isDisabled) {
      this.setValidity({});
      return;
    }
    if (this.required && !this.value) {
      this.setValidity({ valueMissing: true }, this.localize.term('colorRequired'), this.#input);
      return;
    }
    if (this.value && !parseColor(this.value)) {
      this.setValidity({ patternMismatch: true }, this.localize.term('invalidColor'), this.#input);
      return;
    }
    this.setValidity({});
  }
}
