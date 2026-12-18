import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

/**
 * Public customization surface for `<k-text>`:
 *
 * --k-text-color
 * --k-text-font-family
 * --k-text-font-size
 * --k-text-font-weight
 * --k-text-line-height
 * --k-text-letter-spacing
 * --k-text-max-width
 */
export const textStyles = css`
  :host {
    --_family: ${token('font.family.sans')};
    --_size: ${token('type.bodyMd.size')};
    --_line-height: ${token('type.bodyMd.lineHeight')};
    --_tracking: ${token('type.bodyMd.tracking')};
    --_weight: ${token('type.bodyMd.weight')};
    --_color: ${token('color.fg.default')};

    display: block;
    margin: 0;
    color: var(--k-text-color, var(--_color));
    font-family: var(--k-text-font-family, var(--_family));
    font-size: var(--k-text-font-size, var(--_size));
    font-weight: var(--k-text-font-weight, var(--_weight));
    line-height: var(--k-text-line-height, var(--_line-height));
    letter-spacing: var(--k-text-letter-spacing, var(--_tracking));
    font-optical-sizing: auto;
    text-autospace: normal;
  }

  :host([hidden]) {
    display: none;
  }

  /* ── Semantic Type Variants ─────────────────────────────────────────────── */

  :host([variant='display']) {
    --_family: ${token('font.family.display')};
    --_size: ${token('type.display.size')};
    --_line-height: ${token('type.display.lineHeight')};
    --_tracking: ${token('type.display.tracking')};
    --_weight: ${token('type.display.weight')};
    text-wrap: balance;
  }

  :host([variant='heading-xl']) {
    --_family: ${token('font.family.display')};
    --_size: ${token('type.headingXl.size')};
    --_line-height: ${token('type.headingXl.lineHeight')};
    --_tracking: ${token('type.headingXl.tracking')};
    --_weight: ${token('type.headingXl.weight')};
    text-wrap: balance;
  }

  :host([variant='heading-lg']) {
    --_family: ${token('font.family.display')};
    --_size: ${token('type.headingLg.size')};
    --_line-height: ${token('type.headingLg.lineHeight')};
    --_tracking: ${token('type.headingLg.tracking')};
    --_weight: ${token('type.headingLg.weight')};
    text-wrap: balance;
  }

  :host([variant='heading-md']) {
    --_size: ${token('type.headingMd.size')};
    --_line-height: ${token('type.headingMd.lineHeight')};
    --_tracking: ${token('type.headingMd.tracking')};
    --_weight: ${token('type.headingMd.weight')};
    text-wrap: balance;
  }

  :host([variant='heading-sm']) {
    --_size: ${token('type.headingSm.size')};
    --_line-height: ${token('type.headingSm.lineHeight')};
    --_tracking: ${token('type.headingSm.tracking')};
    --_weight: ${token('type.headingSm.weight')};
    text-wrap: balance;
  }

  :host([variant='body-lg']) {
    --_size: ${token('type.bodyLg.size')};
    --_line-height: ${token('type.bodyLg.lineHeight')};
    --_tracking: ${token('type.bodyLg.tracking')};
    --_weight: ${token('type.bodyLg.weight')};
    text-wrap: pretty;
  }

  :host([variant='body-md']) {
    --_size: ${token('type.bodyMd.size')};
    --_line-height: ${token('type.bodyMd.lineHeight')};
    --_tracking: ${token('type.bodyMd.tracking')};
    --_weight: ${token('type.bodyMd.weight')};
    text-wrap: pretty;
  }

  :host([variant='body-sm']) {
    --_size: ${token('type.bodySm.size')};
    --_line-height: ${token('type.bodySm.lineHeight')};
    --_tracking: ${token('type.bodySm.tracking')};
    --_weight: ${token('type.bodySm.weight')};
    text-wrap: pretty;
  }

  :host([variant='label-md']) {
    display: inline-block;
    --_size: ${token('type.labelMd.size')};
    --_line-height: ${token('type.labelMd.lineHeight')};
    --_tracking: ${token('type.labelMd.tracking')};
    --_weight: ${token('type.labelMd.weight')};
  }

  :host([variant='label-sm']) {
    display: inline-block;
    --_size: ${token('type.labelSm.size')};
    --_line-height: ${token('type.labelSm.lineHeight')};
    --_tracking: ${token('type.labelSm.tracking')};
    --_weight: ${token('type.labelSm.weight')};
  }

  :host([variant='micro']) {
    display: inline-block;
    --_size: ${token('type.micro.size')};
    --_line-height: ${token('type.micro.lineHeight')};
    --_tracking: ${token('type.micro.tracking')};
    --_weight: ${token('type.micro.weight')};
  }

  :host([variant='data']) {
    display: inline-block;
    --_size: inherit;
    --_line-height: inherit;
    --_tracking: 0em;
    --_weight: ${token('font.weight.medium')};
    font-variant-numeric: tabular-nums lining-nums slashed-zero;
    font-feature-settings:
      'tnum' 1,
      'lnum' 1,
      'zero' 1;
  }

  :host([variant='code']) {
    display: inline;
    --_family: ${token('font.family.mono')};
    --_size: 0.875em;
    --_line-height: ${token('font.lineHeight.normal')};
    --_tracking: 0em;
    --_weight: ${token('font.weight.regular')};
  }

  /* ── Layout Overrides ───────────────────────────────────────────────────── */

  :host([inline]) {
    display: inline;
  }

  :host([align='start']) {
    text-align: start;
  }

  :host([align='center']) {
    text-align: center;
  }

  :host([align='end']) {
    text-align: end;
  }

  /* ── Weight Modifiers (Orthogonal to Variant) ───────────────────────────── */

  :host([weight='regular']) {
    --_weight: ${token('font.weight.regular')};
  }

  :host([weight='medium']) {
    --_weight: ${token('font.weight.medium')};
  }

  :host([weight='strong']) {
    --_weight: ${token('font.weight.semibold')};
  }

  :host([weight='stronger']) {
    --_weight: ${token('font.weight.bold')};
  }

  /* ── Semantic Tones ─────────────────────────────────────────────────────── */

  :host([tone='secondary']) {
    --_color: ${token('color.fg.secondary')};
  }

  :host([tone='tertiary']) {
    --_color: ${token('color.fg.tertiary')};
  }

  :host([tone='disabled']) {
    --_color: ${token('color.fg.disabled')};
  }

  :host([tone='accent']) {
    --_color: ${token('color.accent.text')};
  }

  :host([tone='info']) {
    --_color: ${token('color.status.info.fg')};
  }

  :host([tone='success']) {
    --_color: ${token('color.status.success.fg')};
  }

  :host([tone='warning']) {
    --_color: ${token('color.status.warning.fg')};
  }

  :host([tone='danger']) {
    --_color: ${token('color.status.danger.fg')};
  }

  :host([tone='inherit']) {
    --_color: inherit;
  }

  /* ── Surface-Aware Legibility (Acrylic Compensation) ────────────────────── */

  :host([surface='acrylic'][tone='tertiary']) {
    --_color: ${token('color.fg.secondary')};
  }

  :host([surface='acrylic'][variant='body-sm']),
  :host([surface='acrylic'][variant='label-md']),
  :host([surface='acrylic'][variant='label-sm']),
  :host([surface='acrylic'][variant='micro']) {
    --_weight: ${token('font.weight.medium')};
  }

  :host([surface='acrylic']) .base {
    text-shadow: 0 0 1px color-mix(in srgb, ${token('color.bg.canvas')} 35%, transparent);
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([surface='acrylic']) .base {
      text-shadow: none;
    }
  }

  /* ── Optical & Data Features ────────────────────────────────────────────── */

  :host([tabular]) {
    font-variant-numeric: tabular-nums lining-nums slashed-zero;
    font-feature-settings:
      'tnum' 1,
      'lnum' 1,
      'zero' 1;
  }

  :host([balance]) {
    text-wrap: balance;
  }

  :host([pretty]) {
    text-wrap: pretty;
  }

  :host([measure='narrow']) {
    max-width: var(--k-text-max-width, ${token('font.measure.narrow')});
  }

  :host([measure='normal']) {
    max-width: var(--k-text-max-width, ${token('font.measure.normal')});
  }

  :host([measure='wide']) {
    max-width: var(--k-text-max-width, ${token('font.measure.wide')});
  }

  :host([trim]) .base {
    text-box-trim: trim-both;
    text-box-edge: cap alphabetic;
  }

  /* ── Truncation ─────────────────────────────────────────────────────────── */

  .base {
    display: inherit;
    max-width: 100%;
  }

  :host([truncate='1']) .base {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :host([truncate]:not([truncate='0']):not([truncate='1'])) .base {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--_clamp, 2);
    overflow: hidden;
  }
`;
