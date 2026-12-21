import { css } from '@kerno/core';
import { token } from '@kerno/tokens';

export const sidebarStyles = css`
  :host {
    display: block;
    width: var(--k-sidebar-width, 268px);
    flex-shrink: 0;
    box-sizing: border-box;
    transition: width ${token('motion.duration.normal')} ${token('motion.easing.decelerate')};
  }

  :host([hidden]) {
    display: none;
  }

  :host([sticky]) {
    position: sticky;
    top: 0;
    height: 100vh;
    max-height: 100vh;
  }

  :host([collapsed]) {
    width: var(--k-sidebar-collapsed-width, 0px);
    overflow: hidden;
  }

  .base {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    background: var(--k-sidebar-bg, ${token('color.bg.layer')});
    color: ${token('color.fg.default')};
  }

  :host([bordered]:not([placement='end'])) .base {
    border-right: 1px solid ${token('color.stroke.default')};
  }

  :host([bordered][placement='end']) .base {
    border-left: 1px solid ${token('color.stroke.default')};
  }

  :host([acrylic]) .base {
    background: color-mix(in srgb, ${token('surface.acrylic.tint')} 78%, transparent);
    backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
    -webkit-backdrop-filter: blur(${token('surface.acrylic.blur')})
      saturate(${token('surface.acrylic.saturation')});
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([acrylic]) .base {
      background: ${token('surface.acrylic.fallback')};
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  .header {
    flex-shrink: 0;
    padding: var(--k-sidebar-header-padding, 16px 14px 12px);
    border-bottom: 1px solid ${token('color.stroke.subtle')};
  }

  .header:not(.has-content) {
    display: none;
  }

  .body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: var(--k-sidebar-body-padding, 12px 10px 20px);
    scrollbar-width: thin;
  }

  .footer {
    flex-shrink: 0;
    padding: var(--k-sidebar-footer-padding, 12px 14px);
    border-top: 1px solid ${token('color.stroke.subtle')};
  }

  .footer:not(.has-content) {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      transition: none;
    }
  }
`;
