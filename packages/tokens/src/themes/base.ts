import type { KernoTokens } from '../types.js';

/** Tokens that do not depend on the color scheme. */
export type SchemeIndependentTokens = Omit<KernoTokens, 'color' | 'elevation' | 'surface'>;

export const baseTokens: SchemeIndependentTokens = {
  font: {
    family: {
      sans: "system-ui, -apple-system, 'Segoe UI Variable Text', 'Segoe UI', Roboto, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif",
      display:
        "'Segoe UI Variable Display', -apple-system, system-ui, 'Segoe UI', Roboto, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', sans-serif",
      mono: "ui-monospace, 'Cascadia Code', 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace",
    },
    size: {
      '3xs': '0.625rem',
      '2xs': '0.6875rem',
      xs: '0.75rem',
      sm: '0.875rem',
      md: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '2rem',
      '4xl': '3rem',
    },
    weight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
    lineHeight: { tight: '1.25', normal: '1.5', relaxed: '1.75' },
    tracking: {
      tighter: '-0.03em',
      tight: '-0.015em',
      normal: '0em',
      wide: '0.01em',
      wider: '0.025em',
    },
    measure: {
      narrow: '45ch',
      normal: '65ch',
      wide: '78ch',
    },
  },
  type: {
    display: { size: '3rem', lineHeight: '3.5rem', tracking: '-0.03em', weight: '600' },
    headingXl: { size: '2rem', lineHeight: '2.5rem', tracking: '-0.025em', weight: '600' },
    headingLg: { size: '1.5rem', lineHeight: '2rem', tracking: '-0.02em', weight: '600' },
    headingMd: { size: '1.25rem', lineHeight: '1.75rem', tracking: '-0.015em', weight: '600' },
    headingSm: { size: '1rem', lineHeight: '1.5rem', tracking: '-0.01em', weight: '600' },
    bodyLg: { size: '1rem', lineHeight: '1.5rem', tracking: '0em', weight: '400' },
    bodyMd: { size: '0.875rem', lineHeight: '1.25rem', tracking: '0em', weight: '400' },
    bodySm: { size: '0.8125rem', lineHeight: '1.25rem', tracking: '0em', weight: '400' },
    labelMd: { size: '0.75rem', lineHeight: '1rem', tracking: '0.01em', weight: '500' },
    labelSm: { size: '0.6875rem', lineHeight: '1rem', tracking: '0.02em', weight: '500' },
    micro: { size: '0.625rem', lineHeight: '0.875rem', tracking: '0.03em', weight: '500' },
  },
  spacing: {
    none: '0',
    '2xs': '2px',
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px',
  },
  radius: { none: '0', sm: '2px', md: '4px', lg: '8px', xl: '12px', full: '9999px' },
  shape: { radius: { control: '0px', overlay: '0px', parametric: '6px' } },
  motion: {
    duration: { instant: '0ms', fast: '83ms', normal: '167ms', slow: '250ms', slower: '333ms' },
    easing: {
      standard: 'cubic-bezier(0.33, 0, 0.67, 1)',
      decelerate: 'cubic-bezier(0.1, 0.9, 0.2, 1)',
      accelerate: 'cubic-bezier(0.9, 0.1, 1, 0.2)',
      emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
    },
    loop: { spin: '850ms', pulse: '1500ms', indeterminate: '1200ms' },
  },
  zIndex: {
    base: '0',
    dropdown: '1000',
    sticky: '1100',
    overlay: '1200',
    modal: '1300',
    popover: '1400',
    toast: '1500',
    tooltip: '1600',
  },
  control: {
    height: { sm: '24px', md: '32px', lg: '40px' },
    paddingX: { sm: '8px', md: '12px', lg: '16px' },
    borderWidth: '1px',
  },
  focus: { ringWidth: '2px', ringOffset: '2px' },
};
