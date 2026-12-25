import '@kerno/tokens/tokens.css';
import '@kerno/tokens/base.css';
import '@kerno/effects/define';
import '@kerno/primitives/define';
import '@kerno/components/define';
import '@kerno/tiles/define';
import '@kerno/charts/define';
import '@kerno/business-marketing/define';
import '@kerno/business-health/define';

import {
  toast,
  type KCommand,
  type KDrawer,
  type KForm,
  type KNav,
  type KSegmentedControl,
  type KTable,
  type NavSelectDetail,
} from '@kerno/components';
import {
  WINDOWS_EASINGS,
  animate,
  attachDelegatedTactile,
  bezierAt,
  computePressureTransform,
  fadeIn,
  fadeOut,
  parseShadowLayers,
  scaleIn,
  scaleOut,
  shouldCutBackdropWithClipPath,
  slideIn,
  slideOut,
  windowsEasing,
  type CornerKind,
  type ElevationLevel,
  type KSurface,
  type MotionDuration,
  type TiltMode,
  type WindowsEasingId,
} from '@kerno/effects';
import type { KInput, KSelect, KSlider, KSwitch } from '@kerno/primitives';
import {
  applyTheme,
  createTheme,
  darkTheme,
  lightTheme,
  themeToCss,
  type BuiltInThemeName,
} from '@kerno/tokens';

import {
  BUSINESS_CATEGORIES,
  BUSINESS_COMPONENT_DOCS,
  FOUNDATION_CATEGORIES,
} from './business-docs.ts';
import {
  ALL_COMPONENT_DOCS,
  COMPONENT_DOC_MAP,
  type ComponentDoc,
  type EventDoc,
  type PropDoc,
} from './component-docs.ts';
import { highlightCode } from './highlight.ts';
import {
  FRAMEWORK_SNIPPETS,
  KERNO_COMPONENTS,
  KERNO_PACKAGES,
  KERNO_PALETTE,
  KERNO_TOKENS,
  KERNO_TYPE_RAMP,
  PAGE_TITLES,
  type PageId,
  type PlatformId,
  type TokenRow,
} from './data.ts';

const DOC_MAP = new Map<string, ComponentDoc>([
  ...COMPONENT_DOC_MAP.entries(),
  ...BUSINESS_COMPONENT_DOCS.map((d) => [d.slug, d] as const),
]);

/* ============================================================================
 * State
 * ============================================================================ */
const state = {
  page: 'design-principles' as PageId,
  componentSlug: null as string | null,
  componentsExpanded: true,
  businessExpanded: true,
  expandedSubcats: new Set<string>(['cat-layout', 'biz-marketing', 'biz-health']),
  previewTheme: 'dark' as 'light' | 'dark',
  showPreviewCode: false,
  theme: 'light' as BuiltInThemeName,
  platform: 'web' as PlatformId,
  selectedArchLayer: 2,
  colorLab: {
    brand: 'azure' as 'azure' | 'emerald' | 'violet' | 'amber' | 'crimson',
    base: 'dark' as 'light' | 'dark',
    showCss: false,
  },
  elevationShape: 'chamfer' as CornerKind,
  elevationAcrylic: true,
  shapeLab: {
    shape: 'chamfer' as CornerKind,
    radius: 14,
    asymmetric: false,
    quad: [20, 4, 20, 4] as [number, number, number, number],
    elevation: 3 as ElevationLevel,
    acrylic: true,
    reveal: true,
    pressure: true,
  },
  acrylicLab: {
    blur: 24,
    tintOpacity: 0.56,
    noiseOpacity: 0.04,
    saturation: 190,
    tintPreset: 'auto' as 'auto' | 'light' | 'dark' | 'azure' | 'amber',
    reduced: false,
  },
  revealLab: {
    shape: 'chamfer' as CornerKind,
    acrylic: false,
    sizeMode: 'auto' as 'auto' | 'fixed',
    fixedSize: 160,
    pressSpeed: 2000,
    releaseAccel: 6,
  },
  pressureLab: {
    mode: 'absolute' as TiltMode,
    depth: 1.5,
    zoom: 0.8,
    perspective: 600,
  },
  motionLab: {
    curveId: 'fast-out-slow-in' as WindowsEasingId,
    curveDuration: 333,
    presetDuration: 'normal' as MotionDuration,
    staggerMs: 50,
    simulateReduced: false,
  },
  typePreview: 'Build interfaces with structure. 构建有结构的现代界面。',
  typeMode: 'productive' as 'productive' | 'expressive',
  typePreset: 'bilingual' as 'bilingual' | 'english' | 'chinese' | 'telemetry',
  typeWeight: '' as '' | 'strong' | 'stronger',
  typeShowGrid: false,
  typeAcrylicBlur: 20,
  tokenCategory: 'All',
  tokenFilter: '',
  compFilter: 'All',
  compSearch: '',
  wbShape: 'chamfer' as CornerKind,
  wbSwitch: true,
  wbSlider: 64,
};

let disposeTheme = (): void => {};
let disposePreviewTheme = (): void => {};
let disposePageEffects = (): void => {};

function setTheme(name: BuiltInThemeName): void {
  state.theme = name;
  disposeTheme();
  disposeTheme = applyTheme(name);
  const seg = document.querySelector<KSegmentedControl>('#theme-control');
  if (seg && seg.value !== name) seg.value = name;
  try {
    localStorage.setItem('kerno-website-theme', name);
  } catch {
    // ignore storage errors
  }
}

try {
  const saved = localStorage.getItem('kerno-website-theme');
  if (saved === 'light' || saved === 'dark' || saved === 'auto') {
    state.theme = saved;
  }
} catch {
  // ignore
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyText(value: string, label?: string): void {
  void navigator.clipboard?.writeText(value);
  toast.success(`已复制 ${label ?? value}`, {
    placement: 'top-end',
    acrylic: true,
    duration: 2000,
  });
}

/* ============================================================================
 * Sidebar Navigation Renderer (Powered by <k-sidebar-nav> + <k-nav-group> + <k-nav-item>)
 * ============================================================================ */
function buildNavHtml(): string {
  const item = (id: PageId, label: string, badge?: string): string => `
    <k-nav-item value="page:${id}">
      ${label}
      ${badge ? `<k-badge slot="suffix" variant="neutral">${badge}</k-badge>` : ''}
    </k-nav-item>
  `;

  const renderCategoryGroups = (categories: typeof FOUNDATION_CATEGORIES): string =>
    categories
      .map((group) => {
        const docs = group.slugs
          .map((s) => DOC_MAP.get(s))
          .filter((d): d is ComponentDoc => Boolean(d));
        const open = state.expandedSubcats.has(group.id);
        return `
          <k-nav-group label="${group.label}" variant="subtle" ${open ? 'open' : ''}>
            <span slot="suffix" class="sidebar-subcat-count">${docs.length}</span>
            ${docs.map((doc) => `<k-nav-item value="comp:${doc.slug}">${doc.name}</k-nav-item>`).join('')}
          </k-nav-group>`;
      })
      .join('');

  return `
    <div class="nav-section">
      <k-nav-group label="Get started">
        ${item('get-started', 'Quickstart & Install')}
      </k-nav-group>
    </div>

    <div class="nav-section">
      <k-nav-group label="Design language" open>
        ${item('design-principles', 'Design principles')}
        ${item('color', 'Color')}
        ${item('elevation', 'Elevation')}
        ${item('shapes', 'Shapes')}
        ${item('surface', 'Surface & Acrylic')}
        ${item('reveal', 'Reveal & Pressure')}
        ${item('motion', 'Motion')}
        ${item('typography', 'Typography')}
      </k-nav-group>
    </div>

    <div class="nav-section">
      <k-nav-group label="Web tokens">
        ${item('web-tokens', 'Token Explorer')}
      </k-nav-group>
    </div>

    <div class="platform-block">
      <k-select class="platform-select" value="${state.platform}">
        <k-option value="web">Web Components</k-option>
        <k-option value="react">React</k-option>
        <k-option value="vue">Vue 3</k-option>
        <k-option value="svelte">Svelte</k-option>
      </k-select>
      ${item('components', 'Overview', String(KERNO_COMPONENTS.length))}
      <k-nav-group label="Foundation Components" ${state.componentsExpanded ? 'open' : ''}>
        ${renderCategoryGroups(FOUNDATION_CATEGORIES)}
      </k-nav-group>
      <k-nav-group label="Business Components" ${state.businessExpanded ? 'open' : ''}>
        ${renderCategoryGroups(BUSINESS_CATEGORIES)}
      </k-nav-group>
    </div>
  `;
}

function syncSidebarActive(): void {
  const navValue =
    state.page === 'components' && state.componentSlug
      ? `comp:${state.componentSlug}`
      : `page:${state.page}`;
  document.querySelectorAll<KNav>('#desktop-nav, #mobile-nav').forEach((nav) => {
    nav.value = navValue;
    nav.revealActive();
  });
}

function renderSidebarNavs(): void {
  const html = buildNavHtml();
  const desktop = document.getElementById('desktop-nav-mount');
  const mobile = document.getElementById('mobile-nav-mount');
  if (desktop) desktop.innerHTML = html;
  if (mobile) mobile.innerHTML = html;

  document.querySelectorAll<KSelect>('.platform-select').forEach((sel) => {
    sel.addEventListener('change', () => {
      state.platform = (sel.value as PlatformId) || 'web';
      document.querySelectorAll<KSelect>('.platform-select').forEach((other) => {
        if (other !== sel) other.value = state.platform;
      });
      renderPage(false);
      toast.info(`已切换代码示例平台：${FRAMEWORK_SNIPPETS[state.platform].label}`, {
        placement: 'top-end',
        acrylic: true,
        duration: 1800,
      });
    });
  });
  syncSidebarActive();
}

/* ============================================================================
 * Page Renderers (Powered by Real Kerno Web Components)
 * ============================================================================ */
interface PageOutput {
  toc: Array<{ id: string; label: string }>;
  html: string;
  mount?: (root: HTMLElement) => void;
}

function renderDesignPrinciples(): PageOutput {
  const fw = FRAMEWORK_SNIPPETS[state.platform];
  const layer = KERNO_PACKAGES[state.selectedArchLayer]!;

  return {
    toc: [
      { id: 'sec-identity', label: 'Brand mark & geometry' },
      { id: 'sec-structure', label: 'Structure before ornament' },
      { id: 'sec-tactile', label: 'Tactile light & depth' },
      { id: 'sec-native', label: 'Native to the Web' },
      { id: 'sec-composable', label: 'Composable & yours' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">A Modular Web Component System</k-badge>
            <k-badge variant="neutral">Build interfaces with structure.</k-badge>
          </div>
          <h1 class="page-h1">Design principles</h1>
          <p class="page-lead">
            设计原则是表达共同愿景、指导工程与视觉决策的价值体系。Kerno 不只是又一个 Button、Input、Dialog 组件集合，而是一套面向现代 Web 应用的模块化 UI 基础设施。它吸收 Axiom 的几何与图形渲染思路，融合早期 Fluent 的光感、亚克力与空间层次理念，以原生 Web 标准构建可长期演进的设计语言。
          </p>

          <div class="hero-frame">
            <img src="/hero-kerno.jpg" alt="Kerno 3D frosted acrylic layers and modular structural geometry" />
          </div>
        </section>

        <section id="sec-identity" class="sec-block">
          <h2 class="sec-h2">Brand mark &amp; geometry</h2>
          <p class="sec-body">
            Kerno 标志以单字母 <strong>K</strong> 为核心，由三块 45° 切角（Chamfer）模块构成：左侧完整直柱代表稳定运行时内核，右上 Azure 斜翼与右下磨砂亚克力斜翼通过清晰的结构缝隙咬合，在 3D 材质主视觉与扁平矢量符号之间保持一致的几何秩序。
          </p>
          <div class="brand-showcase-grid">
            <div class="brand-hero-card">
              <img src="/kerno-logo-3d.jpg" alt="Kerno 3D chamfered acrylic and azure K hero mark" />
              <div class="media-caption-bar">
                <span class="mono-muted" style="font-size:12px">Hero Mark · Chamfer + Acrylic + Reveal</span>
                <a class="text-link" href="/kerno-logo.svg" download="kerno-logo.svg" style="font-size:12px;color:var(--k-color-accent-text)">下载 SVG →</a>
              </div>
            </div>
            <div class="brand-lockup-stack">
              <div class="brand-lockup-tile is-light">
                <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M6 3H9L11 5V27L9 29H6L4 27V5L6 3Z" fill="#1c1c1f" />
                  <path d="M13 13L23 3H27L28.5 4.5L14 19L13 18V13Z" fill="#1c1c1f" />
                  <path d="M15.5 20L19.5 16L28.5 27.5L27 29H22.5L15.5 20Z" fill="#1c1c1f" />
                </svg>
                <span class="brand-lockup-wordmark">Kerno</span>
              </div>
              <div class="brand-lockup-tile is-dark">
                <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M6 3H9L11 5V27L9 29H6L4 27V5L6 3Z" fill="#3d6bf5" />
                  <path d="M13 13L23 3H27L28.5 4.5L14 19L13 18V13Z" fill="#5f8cff" />
                  <path d="M15.5 20L19.5 16L28.5 27.5L27 29H22.5L15.5 20Z" fill="#b8cfff" />
                </svg>
                <span class="brand-lockup-wordmark">Kerno</span>
              </div>
            </div>
          </div>
        </section>

        <section id="sec-structure" class="sec-block">
          <h2 class="sec-h2">Structure before ornament</h2>
          <p class="sec-body">
            从 <strong>Shape</strong> 与 <strong>Surface</strong> 建立视觉底座，而非在布局完成后堆砌装饰。所有视觉参数均归属类型安全的语义令牌（默认控件圆角 <code class="inline-code">--k-shape-radius-control: 0px</code>），在需要品牌辨识度时由 <code class="inline-code">&lt;k-surface&gt;</code> 统一驱动参数化几何形态。
          </p>
          <div class="two-col">
            <div>
              <h3 class="sub-h3">What makes it functional?</h3>
              <p class="sub-body">
                统一的几何裁剪管线与双层语义 Token 消除了样式漂移；在浅色与深色模式下严格保证文本对比度 ≥4.5:1。
              </p>
            </div>
            <div>
              <h3 class="sub-h3">What makes it tactile?</h3>
              <p class="sub-body">
                克制的直角、45° 切角（Chamfer）、内凹弧角（Scallop）与阶梯缺口（Notch）赋予界面建筑般的秩序与辨识度。
              </p>
            </div>
          </div>

          <div class="hero-frame" style="margin-top:4px">
            <img src="/shapes-kerno.jpg" alt="Kerno four parametric shapes: rounded, chamfer, scallop, notch" />
            <div class="media-caption-bar">
              <div class="btn-group">
                <k-badge variant="neutral">rounded</k-badge>
                <k-badge variant="accent">chamfer</k-badge>
                <k-badge variant="neutral">scallop</k-badge>
                <k-badge variant="neutral">notch</k-badge>
              </div>
              <k-button variant="subtle" size="sm" data-page="shapes">在 Shape 实验室体验 →</k-button>
            </div>
          </div>
        </section>

        <section id="sec-tactile" class="sec-block">
          <h2 class="sec-h2">Tactile light &amp; depth</h2>
          <p class="sec-body">
            光线、材质与物理按压反馈让数字表面拥有真实的触感。下方三张卡片均由真实的 <code class="inline-code">&lt;k-surface acrylic reveal pressure&gt;</code> 渲染——移动指针并按住任意卡片即可直接体验 Kerno 视觉引擎。
          </p>
          <div class="two-col">
            <div>
              <h3 class="sub-h3">What makes it functional?</h3>
              <p class="sub-body">
                Reveal 光照在靠近边界时揭示可交互轮廓；6 级 Elevation 明确浮层层级；动效遵循 <code class="inline-code">83ms–333ms</code> 减速曲线并在减弱动态偏好下归零。
              </p>
            </div>
            <div>
              <h3 class="sub-h3">What makes it tactile?</h3>
              <p class="sub-body">
                128×128 确定性程序化噪点赋予亚克力细腻磨砂质感；按压时的 3D 透视倾斜让每次交互反馈干脆利落。
              </p>
            </div>
          </div>

          <div class="tactile-stage">
            <div class="stage-head">
              <span>真实 &lt;k-surface&gt; 实时渲染 · 移动指针感受 Reveal 光照，按住卡片体验 Pressure 倾斜</span>
              <k-button variant="subtle" size="sm" data-page="reveal">探索全部特效 →</k-button>
            </div>
            <div class="three-col">
              <k-surface shape="chamfer" radius="10" elevation="2" acrylic reveal pressure class="surface-card">
                <div class="surface-card-title">Reveal Highlight</div>
                <p class="surface-card-desc">指针驱动的动态边框与表面径向光照，精准照亮交互边界。</p>
              </k-surface>
              <k-surface shape="rounded" radius="8" elevation="2" acrylic reveal pressure class="surface-card">
                <div class="surface-card-title">Acrylic 24px</div>
                <p class="surface-card-desc">blur(24px) + 190% 饱和度提纯 + 128×128 程序化磨砂噪点。</p>
              </k-surface>
              <k-surface shape="notch" radius="10" elevation="2" acrylic reveal pressure class="surface-card">
                <div class="surface-card-title">3D Pressure</div>
                <p class="surface-card-desc">根据触点位置计算透视偏心倾斜，按压反馈自然直观。</p>
              </k-surface>
            </div>
          </div>
        </section>

        <section id="sec-native" class="sec-block">
          <h2 class="sec-h2">Native to the Web</h2>
          <p class="sec-body">
            基于 TypeScript 与原生 Web Standards（Custom Elements、Shadow DOM、Slots、<code class="inline-code">::part()</code> 与 <code class="inline-code">ElementInternals</code>）构建。零第三方运行时依赖，在 React、Vue、Svelte 与原生 HTML 间无缝复用。
          </p>

          <div class="code-box">
            <div class="code-bar">
              <k-segmented-control id="principle-fw-seg" value="${state.platform}" size="sm" variant="surface">
                <k-option value="web">Web Components</k-option>
                <k-option value="react">React</k-option>
                <k-option value="vue">Vue 3</k-option>
                <k-option value="svelte">Svelte</k-option>
              </k-segmented-control>
              <k-copy-button value="${escapeHtml(fw.code)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(fw.code, 'auto')}</code></pre>
          </div>
        </section>

        <section id="sec-composable" class="sec-block">
          <h2 class="sec-h2">Composable &amp; yours</h2>
          <p class="sec-body">
            功能逻辑与视觉表现彻底解耦。你可以整套引入 5 层 Monorepo 体系，也可以按需仅消费 <code class="inline-code">@kerno/tokens</code> 与 <code class="inline-code">@kerno/effects</code>，通过 CSS 变量与 Slots 塑造独特品牌气质。
          </p>

          <div class="arch-grid">
            <div class="arch-list">
              ${KERNO_PACKAGES.map(
                (item, i) => `
                <k-button
                  variant="${state.selectedArchLayer === i ? 'accent' : 'standard'}"
                  data-arch-idx="${i}"
                  style="width:100%"
                >${item.pkg}</k-button>
              `,
              ).join('')}
            </div>
            <k-surface shape="rounded" radius="6" elevation="1" class="arch-detail">
              <k-badge variant="accent">${layer.layer}</k-badge>
              <h3 class="sub-h3 mono" style="margin-top:10px;font-size:16px">${layer.pkg}</h3>
              <p class="sub-body" style="margin-bottom:14px">${layer.desc}</p>
              <k-separator></k-separator>
              <div style="margin-top:12px;font-size:12px;color:var(--k-color-fg-tertiary)">核心导出</div>
              <code class="mono" style="font-size:12px;display:block;margin-top:4px">${escapeHtml(layer.exports)}</code>
            </k-surface>
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const seg = root.querySelector<KSegmentedControl>('#principle-fw-seg');
      seg?.addEventListener('k-change', () => {
        state.platform = (seg.value as PlatformId) || 'web';
        renderSidebarNavs();
        renderPage(false);
      });
      root.querySelectorAll<HTMLElement>('[data-arch-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.selectedArchLayer = Number(btn.dataset.archIdx ?? 0);
          renderPage(false);
        });
      });
    },
  };
}

const COLOR_BRAND_PRESETS = {
  azure: {
    label: 'Brand Azure',
    default: '#2a52d9',
    hover: '#3d6bf5',
    active: '#2141ad',
    textLight: '#2141ad',
    textDark: '#8db1ff',
  },
  emerald: {
    label: 'Emerald',
    default: '#1f8457',
    hover: '#2ba16b',
    active: '#166542',
    textLight: '#166542',
    textDark: '#6ee7b7',
  },
  violet: {
    label: 'Violet',
    default: '#6d4aff',
    hover: '#8263ff',
    active: '#5332d6',
    textLight: '#5332d6',
    textDark: '#c4b5fd',
  },
  amber: {
    label: 'Amber',
    default: '#c27803',
    hover: '#d98c0b',
    active: '#9c5d00',
    textLight: '#9c5d00',
    textDark: '#fcd34d',
  },
  crimson: {
    label: 'Crimson',
    default: '#c4314b',
    hover: '#dc445e',
    active: '#9f2238',
    textLight: '#9f2238',
    textDark: '#fda4af',
  },
} as const;

function renderColorPage(): PageOutput {
  const c = state.colorLab;
  const preset = COLOR_BRAND_PRESETS[c.brand];
  const colorTokens = KERNO_TOKENS.filter((t) => t.category === 'Color');
  const customTheme = createTheme({
    name: `kerno-demo-${c.brand}-${c.base}`,
    base: c.base === 'dark' ? darkTheme : lightTheme,
    tokens: {
      color: {
        accent: {
          default: preset.default,
          hover: preset.hover,
          active: preset.active,
          text: c.base === 'dark' ? preset.textDark : preset.textLight,
        },
      },
    },
  });

  const themeSnippet = `import { createTheme, applyTheme, ${c.base === 'dark' ? 'darkTheme' : 'lightTheme'} } from '@kerno/tokens';

const ${c.brand}Theme = createTheme({
  name: '${c.brand}-${c.base}',
  base: ${c.base === 'dark' ? 'darkTheme' : 'lightTheme'},
  tokens: {
    color: {
      accent: {
        default: '${preset.default}',
        hover: '${preset.hover}',
        active: '${preset.active}',
        text: '${c.base === 'dark' ? preset.textDark : preset.textLight}',
      },
    },
  },
});

// 通过 Constructable Stylesheet 挂载到任意局部容器（支持嵌套与 ShadowRoot）
const restore = applyTheme(${c.brand}Theme, document.querySelector('#workspace-panel')!);`;

  const ssrCss = themeToCss(customTheme).split('\n').slice(0, 14).join('\n') + '\n  /* ... */\n}';

  return {
    toc: [
      { id: 'color-theme-lab', label: 'Scoped Theme Lab' },
      { id: 'color-azure', label: 'Brand Azure' },
      { id: 'color-neutral', label: 'Architectural Neutral' },
      { id: 'color-status', label: 'Semantic Status & WCAG' },
      { id: 'color-guidelines', label: 'Guidelines & Tokens' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">Constructable Stylesheets</k-badge>
            <k-badge variant="neutral">Scoped Nesting</k-badge>
            <k-badge variant="neutral">WCAG AA ≥ 4.5:1</k-badge>
          </div>
          <h1 class="page-h1">Color</h1>
          <p class="page-lead">
            Kerno 采用「原始色阶（Primitives）→ 语义角色（Semantic Tokens）」双层架构，并通过 <code class="inline-code">createTheme()</code> 与 <code class="inline-code">applyTheme()</code> 将自定义主题以 <code class="inline-code">adoptedStyleSheets</code> 零抖动注入任意局部容器或 ShadowRoot，支持页面内自由嵌套不同明暗与品牌主题。
          </p>
        </section>

        <section id="color-theme-lab" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Scoped theme &amp; createTheme() lab</h2>
            <k-segmented-control id="color-base-seg" value="${c.base}" size="sm">
              <k-option value="dark">局部深色基座 (darkTheme)</k-option>
              <k-option value="light">局部浅色基座 (lightTheme)</k-option>
            </k-segmented-control>
          </div>
          <p class="sec-body">
            下方沙盒容器独立调用 <code class="inline-code">applyTheme(customTheme, stageEl)</code>，不影响页面其余部分的全局主题，直观验证 Kerno 的局部主题隔离能力。
          </p>

          <div class="reveal-studio-controls">
            <div class="toolbar-row">
              <div class="btn-group">
                ${(Object.keys(COLOR_BRAND_PRESETS) as Array<keyof typeof COLOR_BRAND_PRESETS>)
                  .map(
                    (key) => `
                  <k-button size="sm" variant="${c.brand === key ? 'accent' : 'standard'}" data-color-brand="${key}">
                    <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background:${COLOR_BRAND_PRESETS[key].default};margin-right:6px"></span>
                    ${COLOR_BRAND_PRESETS[key].label}
                  </k-button>`,
                  )
                  .join('')}
              </div>
              <k-switch id="color-css-sw" ${c.showCss ? 'checked' : ''}>预览 themeToCss() SSR 输出</k-switch>
            </div>
          </div>

          <div class="theme-sandbox-shell">
            <div id="color-theme-sandbox" class="theme-sandbox-stage">
              <div class="toolbar-row">
                <div class="btn-group" style="align-items:center">
                  <k-badge variant="accent">data-k-theme="${customTheme.name}"</k-badge>
                  <k-badge variant="neutral">Nested Scope</k-badge>
                </div>
                <k-switch checked>Accent Switch</k-switch>
              </div>
              <div class="two-col">
                <k-surface shape="chamfer" radius="10" elevation="2" reveal pressure class="surface-card">
                  <div class="surface-card-title">Scoped Accent Controls</div>
                  <p class="surface-card-desc" style="margin-bottom:12px">所有按钮、滑块与高亮链接自动继承当前局部容器的 Accent 令牌。</p>
                  <div class="btn-group">
                    <k-button variant="accent" size="sm" shape="chamfer">Primary Action</k-button>
                    <k-button variant="standard" size="sm" shape="chamfer">Secondary</k-button>
                  </div>
                </k-surface>
                <k-surface shape="rounded" radius="8" elevation="1" class="surface-card">
                  <div class="surface-card-title">Interactive Slider &amp; Alert</div>
                  <div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
                    <k-slider value="68" min="0" max="100" unit="%" show-value></k-slider>
                    <k-alert variant="info" title="Scoped Info">局部容器内所有状态与描边令牌保持独立协调。</k-alert>
                  </div>
                </k-surface>
              </div>
            </div>
          </div>

          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">${c.showCss ? 'SSR CSS · themeToCss()' : 'TypeScript · @kerno/tokens'}</span>
              <k-copy-button value="${escapeHtml(c.showCss ? ssrCss : themeSnippet)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(c.showCss ? ssrCss : themeSnippet, c.showCss ? 'auto' : 'ts')}</code></pre>
          </div>
        </section>

        <section id="color-azure" class="sec-block">
          <h2 class="sec-h2">Brand Azure</h2>
          <p class="sec-body">点击任意色卡即可复制十六进制色值。</p>
          <div class="swatch-grid">
            ${KERNO_PALETTE.azure
              .map(([step, hex]) => {
                const dark = Number(step) >= 500;
                return `
                  <button type="button" class="swatch-btn" data-copy="${hex}" data-label="azure-${step}">
                    <div class="swatch-color" style="background:${hex};color:${dark ? '#fff' : '#121d40'}">${step}</div>
                    <div class="swatch-meta">${hex}</div>
                  </button>`;
              })
              .join('')}
          </div>
        </section>

        <section id="color-neutral" class="sec-block">
          <h2 class="sec-h2">Architectural Neutral</h2>
          <p class="sec-body">带有极微冷灰倾向的建筑中性色阶，在浅色底布（<code class="inline-code">#f4f4f5</code>）与深色层叠（<code class="inline-code">#1c1c1f / #232327 / #2c2c31</code>）间形成清晰层次。</p>
          <div class="swatch-grid">
            ${KERNO_PALETTE.neutral
              .map(([step, hex]) => {
                const dark = Number(step) >= 600;
                return `
                  <button type="button" class="swatch-btn" data-copy="${hex}" data-label="neutral-${step}">
                    <div class="swatch-color" style="background:${hex};color:${dark ? '#fff' : '#1c1c1f'}">${step}</div>
                    <div class="swatch-meta">${hex}</div>
                  </button>`;
              })
              .join('')}
          </div>
        </section>

        <section id="color-status" class="sec-block">
          <h2 class="sec-h2">Semantic status &amp; WCAG AA calibration</h2>
          <p class="sec-body">
            Kerno 的每一个语义色令牌都经过实测校准：浅色模式下 <code class="inline-code">fg.tertiary</code> 锁定 <code class="inline-code">0.56</code> 透明度、成功文字选用 <code class="inline-code">green-700</code>（避免 <code class="inline-code">green-600</code> 的 4.25:1 擦边）；深色模式下高亮实心状态按钮自动改用深色前景 <code class="inline-code">neutral-950</code> 确保清晰可读。
          </p>
          <div class="contrast-audit-grid">
            <div class="contrast-card">
              <div class="contrast-sample-chip" style="background:#f4f4f5;color:rgba(0,0,0,0.56)">
                <span>fg.tertiary (0.56)</span>
                <k-badge variant="success">≥ 4.5:1</k-badge>
              </div>
              <div class="surface-card-desc">占位符与辅助说明在所有浅色层面上均满足 AA 正文对比度。</div>
            </div>
            <div class="contrast-card">
              <div class="contrast-sample-chip" style="background:#f4f4f5;color:#15803d">
                <span>success.fg (green-700)</span>
                <k-badge variant="success">≥ 4.5:1</k-badge>
              </div>
              <div class="surface-card-desc">规避 green-600 在浅灰画布上仅 4.25:1 的可读性隐患。</div>
            </div>
            <div class="contrast-card">
              <div class="contrast-sample-chip" style="background:#f59e0b;color:#131315">
                <span>warning.onSolid</span>
                <k-badge variant="success">Dark Ink</k-badge>
              </div>
              <div class="surface-card-desc">高亮警示与深色模式实心状态底自动使用深色文字，消除白字发虚。</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            <k-alert variant="info" title="Info · --k-color-status-info-*">使用 Azure 语义色表达信息引导与上下文提示。</k-alert>
            <k-alert variant="success" title="Success · --k-color-status-success-*">使用高对比度 Green 语义色确认操作成功。</k-alert>
            <k-alert variant="warning" title="Warning · --k-color-status-warning-*">使用 Amber 语义色提醒边界条件与注意事项。</k-alert>
            <k-alert variant="danger" title="Danger · --k-color-status-danger-*">使用 Red 语义色标识校验错误与破坏性风险。</k-alert>
          </div>
        </section>

        <section id="color-guidelines" class="sec-block">
          <h2 class="sec-h2">Guidelines &amp; semantic tokens</h2>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Do</div>
              <ul class="do-dont-list">
                <li>业务样式一律引用 <code class="inline-code">--k-color-bg-* / --k-color-fg-* / --k-color-accent-*</code> 语义令牌，确保明暗与自定义主题自动适配。</li>
                <li>局部深色预览区或品牌卡片直接使用 <code class="inline-code">applyTheme(theme, el)</code>，无需手写覆盖选择器。</li>
                <li>SSR 场景使用 <code class="inline-code">themeToCss(theme)</code> 提前内联主题规则，避免首屏闪烁。</li>
              </ul>
            </div>
            <div class="dont-card">
              <div class="do-dont-title">✕ Don't</div>
              <ul class="do-dont-list">
                <li>不要在组件样式中硬编码 <code class="inline-code">#ffffff</code> 或原始调色板色号替代语义背景与前景色。</li>
                <li>不要在深色高亮实心底上强行使用纯白文字，应消费对应的 <code class="inline-code">onSolid</code> 令牌。</li>
                <li>不要用低透明度的黑色/白色替代 <code class="inline-code">--k-color-fg-tertiary</code>，以免跌破 WCAG 4.5:1 底线。</li>
              </ul>
            </div>
          </div>
          <k-table id="color-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      const sandbox = root.querySelector<HTMLElement>('#color-theme-sandbox');
      let restoreSandbox = (): void => {};
      if (sandbox) {
        restoreSandbox = applyTheme(customTheme, sandbox);
      }
      disposePageEffects = () => restoreSandbox();

      root.querySelectorAll<HTMLElement>('[data-color-brand]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.colorLab.brand =
            (btn.dataset.colorBrand as keyof typeof COLOR_BRAND_PRESETS) || 'azure';
          renderPage(false);
        });
      });

      root
        .querySelector<KSegmentedControl>('#color-base-seg')
        ?.addEventListener('k-change', (e) => {
          state.colorLab.base =
            ((e.currentTarget as KSegmentedControl).value as 'light' | 'dark') || 'dark';
          renderPage(false);
        });

      root.querySelector<KSwitch>('#color-css-sw')?.addEventListener('change', (e) => {
        state.colorLab.showCss = (e.currentTarget as KSwitch).checked;
        renderPage(false);
      });

      const tbl = root.querySelector<KTable<TokenRow>>('#color-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Light Value' },
          { key: 'dark', title: 'Dark Value' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = colorTokens;
      }
    },
  };
}

function renderElevationPage(): PageOutput {
  const levels: Array<{ lv: ElevationLevel; title: string; use: string; zToken: string }> = [
    { lv: 0, title: 'Level 0 · Flush', use: '底布与嵌入式区域', zToken: '--k-z-index-base (0)' },
    { lv: 1, title: 'Level 1 · Subtle', use: '静态卡片与信息面板', zToken: '--k-z-index-base (0)' },
    {
      lv: 2,
      title: 'Level 2 · Rest',
      use: '可交互卡片与导航浮块',
      zToken: '--k-z-index-sticky (1100)',
    },
    {
      lv: 3,
      title: 'Level 3 · Flyout',
      use: 'Dropdown / Popover / Tooltip',
      zToken: '--k-z-index-dropdown (1000)',
    },
    {
      lv: 4,
      title: 'Level 4 · Overlay',
      use: 'Drawer 与 Command 面板',
      zToken: '--k-z-index-overlay (1200)',
    },
    {
      lv: 5,
      title: 'Level 5 · Modal',
      use: 'Dialog 模态对话框',
      zToken: '--k-z-index-modal (1300)',
    },
  ];

  const zStack = [
    { token: '--k-z-index-tooltip', val: '1600', role: '轻量悬停提示（<k-tooltip>）' },
    { token: '--k-z-index-toast', val: '1500', role: 'Top Layer 通知栈（<k-toast>）' },
    {
      token: '--k-z-index-popover',
      val: '1400',
      role: '气泡浮层与悬浮预览卡（<k-popover> / <k-hover-card>）',
    },
    {
      token: '--k-z-index-modal',
      val: '1300',
      role: '模态对话框与命令面板（<k-dialog> / <k-command>）',
    },
    {
      token: '--k-z-index-overlay',
      val: '1200',
      role: '侧边抽屉与遮罩层（<k-drawer> / <k-loading-overlay>）',
    },
    { token: '--k-z-index-sticky', val: '1100', role: '吸顶顶栏、侧栏与表头' },
    {
      token: '--k-z-index-dropdown',
      val: '1000',
      role: '下拉菜单与选择器浮层（<k-dropdown> / <k-select>）',
    },
  ];

  const elevTokens = KERNO_TOKENS.filter((t) => t.category === 'Elevation');
  const sampleLayers = parseShadowLayers(lightTheme.tokens.elevation['4']);
  const elevCode = `<!-- 异形切角 + Acrylic 亚克力 + Elevation 4 抠空阴影同时生效 -->
<k-surface shape="${state.elevationShape}" radius="12" elevation="4" acrylic reveal>
  <!-- 内部 <canvas part="shadow"> 独立绘制外阴影，不破坏 backdrop-filter -->
</k-surface>

// 工具函数：在自定义 Canvas 渲染中解析任意等级的多层阴影参数
import { parseShadowLayers, resolveShadowLayers, elevationToken } from '@kerno/effects';
const layers = resolveShadowLayers(el, 4); // [{ offsetX, offsetY, blur, color }, ...]`;

  return {
    toc: [
      { id: 'elev-scale', label: 'Elevation 0–5 Stage' },
      { id: 'elev-knockout', label: 'Knockout Shadow Engine' },
      { id: 'elev-zindex', label: 'Z-Index Layer Scale' },
      { id: 'elev-guidelines', label: 'Guidelines & Tokens' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">Knockout Canvas Shadow</k-badge>
            <k-badge variant="neutral">Acrylic-Safe Elevation</k-badge>
            <k-badge variant="neutral">Key + Ambient Light</k-badge>
          </div>
          <h1 class="page-h1">Elevation</h1>
          <p class="page-lead">
            在传统 CSS 中，异形 <code class="inline-code">clip-path</code> 会裁掉 <code class="inline-code">box-shadow</code>，而使用 <code class="inline-code">filter: drop-shadow()</code> 又会建立独立层叠上下文导致子元素的 <code class="inline-code">backdrop-filter</code> 亚克力失效。Kerno 独创了独立的 <code class="inline-code">&lt;canvas part="shadow"&gt;</code> 抠空阴影层，让<strong>异形轮廓、亚克力模糊与 6 级双层阴影</strong>完美共存。
          </p>
        </section>

        <section id="elev-scale" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Elevation 0–5 interactive stage</h2>
            <div class="btn-group" style="align-items:center">
              <k-segmented-control id="elev-shape-seg" value="${state.elevationShape}" size="sm">
                <k-option value="rounded">Rounded</k-option>
                <k-option value="chamfer">Chamfer</k-option>
                <k-option value="notch">Notch</k-option>
                <k-option value="scallop">Scallop</k-option>
              </k-segmented-control>
              <k-switch id="elev-acrylic-sw" ${state.elevationAcrylic ? 'checked' : ''}>Acrylic 叠层</k-switch>
            </div>
          </div>

          <div class="elev-stage ${state.elevationAcrylic ? 'is-acrylic' : ''}">
            <div class="three-col">
              ${levels
                .map(
                  (item) => `
                <k-surface shape="${state.elevationShape}" radius="12" elevation="${item.lv}" ${state.elevationAcrylic ? 'acrylic' : ''} reveal class="surface-card">
                  <k-badge variant="${item.lv >= 3 ? 'accent' : 'neutral'}">elevation="${item.lv}"</k-badge>
                  <div class="surface-card-title" style="margin-top:10px">${item.title}</div>
                  <p class="surface-card-desc">${item.use}</p>
                </k-surface>`,
                )
                .join('')}
            </div>
          </div>
        </section>

        <section id="elev-knockout" class="sec-block">
          <h2 class="sec-h2">Dual-layer light &amp; knockout shadow engine</h2>
          <p class="sec-body">
            每一级阴影（Level 1–5）均由两层光源叠加而成，并由 <code class="inline-code">parseShadowLayers()</code> 解析至独立阴影 Canvas：先以实心路径投射柔和外影，再用 <code class="inline-code">destination-out</code> 精准抠空本体区域，保证半透明亚克力内部绝不被自身阴影污染。
          </p>
          <div class="two-col">
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">Layer 1 · Key Light（主方向光）</k-badge>
              <div class="surface-card-title" style="margin-top:10px">offsetY: ${sampleLayers[0]?.offsetY ?? 8}px · blur: ${sampleLayers[0]?.blur ?? 16}px</div>
              <p class="surface-card-desc">模拟自上而下的主光源投影，随 Elevation 等级升高呈指数递增（2 → 4 → 8 → 16 → 32px），拉开空间纵深。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="neutral">Layer 2 · Ambient Contact（环境接触光）</k-badge>
              <div class="surface-card-title" style="margin-top:10px">offsetY: ${sampleLayers[1]?.offsetY ?? 0}px · blur: ${sampleLayers[1]?.blur ?? 2}px</div>
              <p class="surface-card-desc">贴合异形边缘的微距轮廓影，在浅色与深色背景下都能稳固锚定卡片边界。</p>
            </k-surface>
          </div>
        </section>

        <section id="elev-zindex" class="sec-block">
          <h2 class="sec-h2">Semantic Z-Index scale</h2>
          <p class="sec-body">阴影表达视觉高度，Z-Index 令牌约束真实的层叠顺序，避免业务代码中出现随意的 <code class="inline-code">z-index: 9999</code> 冲突。</p>
          <div class="zindex-stack-list">
            ${zStack
              .map(
                (z) => `
              <div class="zindex-row">
                <code class="mono" style="font-size:12px;color:var(--k-color-accent-text)">${z.token}</code>
                <k-badge variant="neutral">${z.val}</k-badge>
                <span style="color:var(--k-color-fg-secondary)">${z.role}</span>
              </div>`,
              )
              .join('')}
          </div>
        </section>

        <section id="elev-guidelines" class="sec-block">
          <h2 class="sec-h2">Guidelines &amp; tokens</h2>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Do</div>
              <ul class="do-dont-list">
                <li>常规页面卡片控制在 <code class="inline-code">elevation="1"</code> 或 <code class="inline-code">"2"</code>，将 <code class="inline-code">3–5</code> 留给真正的瞬态浮层与模态框。</li>
                <li>异形亚克力卡片直接设置 <code class="inline-code">&lt;k-surface elevation="3" acrylic&gt;</code>，由引擎自动启用抠空阴影 Canvas。</li>
              </ul>
            </div>
            <div class="dont-card">
              <div class="do-dont-title">✕ Don't</div>
              <ul class="do-dont-list">
                <li>不要在带 <code class="inline-code">acrylic</code> 的元素或祖先节点上手动加 CSS <code class="inline-code">filter: drop-shadow()</code>，否则会导致毛玻璃失效。</li>
                <li>不要用高阴影等级替代清晰的排版层级与间距留白。</li>
              </ul>
            </div>
          </div>

          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">HTML &amp; TypeScript · @kerno/effects</span>
              <k-copy-button value="${escapeHtml(elevCode)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(elevCode, 'auto')}</code></pre>
          </div>
          <k-table id="elev-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      root
        .querySelector<KSegmentedControl>('#elev-shape-seg')
        ?.addEventListener('k-change', (e) => {
          state.elevationShape =
            ((e.currentTarget as KSegmentedControl).value as CornerKind) || 'chamfer';
          renderPage(false);
        });
      root.querySelector<KSwitch>('#elev-acrylic-sw')?.addEventListener('change', (e) => {
        state.elevationAcrylic = (e.currentTarget as KSwitch).checked;
        renderPage(false);
      });

      const tbl = root.querySelector<KTable<TokenRow>>('#elev-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Light Value' },
          { key: 'dark', title: 'Dark Value' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = elevTokens;
      }
    },
  };
}

function renderShapesPage(): PageOutput {
  const s = state.shapeLab;
  const radiusAttr = s.asymmetric ? s.quad.join(' ') : String(s.radius);
  const shapeTokens = KERNO_TOKENS.filter((t) => t.category === 'Shape');

  const buildCode = (radStr: string): string => `<k-surface
  shape="${s.shape}"
  radius="${radStr}"
  elevation="${s.elevation}"${s.acrylic ? '\n  acrylic' : ''}${s.reveal ? '\n  reveal' : ''}${s.pressure ? '\n  pressure' : ''}
>
  <!-- 支持 1–4 空格分隔四角独立半径，如 radius="20 4 20 4" -->
</k-surface>`;

  const code = buildCode(radiusAttr);

  const shapeFamilies: Array<{ kind: CornerKind; title: string; desc: string; rad: string }> = [
    {
      kind: 'rounded',
      title: 'Rounded',
      desc: '经典圆弧过渡，适合高频通用卡片与柔和容器。',
      rad: '14',
    },
    {
      kind: 'chamfer',
      title: 'Chamfer',
      desc: '45° 直线切角，Kerno 标志性建筑感几何语汇。',
      rad: '14',
    },
    {
      kind: 'scallop',
      title: 'Scallop',
      desc: '内凹反向圆弧，适合票券、徽章与装饰性面板。',
      rad: '14',
    },
    {
      kind: 'notch',
      title: 'Notch',
      desc: '90° 阶梯内切缺口，呈现硬朗的工业与数据终端气质。',
      rad: '12',
    },
  ];

  const quadPresets: Array<{ label: string; quad: [number, number, number, number] }> = [
    { label: '对角切角 (20 4 20 4)', quad: [20, 4, 20, 4] },
    { label: '顶部双切 (18 18 0 0)', quad: [18, 18, 0, 0] },
    { label: '阶梯不对称 (0 22 0 10)', quad: [0, 22, 0, 10] },
    { label: '聊天气泡 (16 16 4 16)', quad: [16, 16, 4, 16] },
  ];

  return {
    toc: [
      { id: 'shapes-families', label: 'Four Geometry Families' },
      { id: 'shapes-lab', label: 'Parametric & Quad Lab' },
      { id: 'shapes-borders', label: 'Per-Side Borders & 0px Rule' },
      { id: 'shapes-tokens', label: 'Markup & Tokens' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">4 Parametric Families</k-badge>
            <k-badge variant="neutral">1–4 Per-Corner Radius</k-badge>
            <k-badge variant="neutral">0px Control Default</k-badge>
          </div>
          <h1 class="page-h1">Shapes</h1>
          <p class="page-lead">
            Kerno 坚持「克制默认 + 参数化表达」：基础控件默认保持 <code class="inline-code">--k-shape-radius-control: 0px</code> 的利落直角；在需要结构辨识度时，由 <code class="inline-code">&lt;k-surface&gt;</code> 通过统一几何管线同步驱动 <strong>Rounded / Chamfer / Scallop / Notch</strong> 四种形态，并支持<strong>四角独立非对称半径</strong>与<strong>四边独立描边宽度</strong>。
          </p>
        </section>

        <section id="shapes-families" class="sec-block">
          <h2 class="sec-h2">Four parametric geometry families</h2>
          <div class="shape-four-grid">
            ${shapeFamilies
              .map(
                (f) => `
              <k-surface shape="${f.kind}" radius="${f.rad}" elevation="2" reveal pressure class="surface-card" data-lab-shape="${f.kind}" style="cursor:pointer">
                <k-badge variant="${s.shape === f.kind ? 'accent' : 'neutral'}">${f.kind}</k-badge>
                <div class="surface-card-title" style="margin-top:10px">${f.title}</div>
                <p class="surface-card-desc">${f.desc}</p>
              </k-surface>`,
              )
              .join('')}
          </div>
        </section>

        <section id="shapes-lab" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Parametric &amp; asymmetric quad lab</h2>
            <k-switch id="lab-asym-sw" ${s.asymmetric ? 'checked' : ''}>四角独立非对称模式 (TL TR BR BL)</k-switch>
          </div>

          <div class="lab-grid">
            <div class="lab-controls">
              <div>
                <div class="sub-h3" style="font-size:13px">Shape 几何形态</div>
                <div class="btn-group">
                  ${(['rounded', 'chamfer', 'scallop', 'notch'] as CornerKind[])
                    .map(
                      (sh) =>
                        `<k-button size="sm" variant="${s.shape === sh ? 'accent' : 'standard'}" data-lab-shape="${sh}">${sh}</k-button>`,
                    )
                    .join('')}
                </div>
              </div>

              ${
                s.asymmetric
                  ? `
                <div>
                  <div class="sub-h3" style="font-size:13px">建筑非对称预设</div>
                  <div class="btn-group">
                    ${quadPresets
                      .map(
                        (qp, idx) =>
                          `<k-button size="sm" variant="standard" data-quad-preset="${idx}">${qp.label}</k-button>`,
                      )
                      .join('')}
                  </div>
                </div>
                <div class="shape-quad-grid">
                  <k-slider id="lab-q0" label="Top-Left" min="0" max="28" value="${s.quad[0]}" unit="px" show-value></k-slider>
                  <k-slider id="lab-q1" label="Top-Right" min="0" max="28" value="${s.quad[1]}" unit="px" show-value></k-slider>
                  <k-slider id="lab-q3" label="Bottom-Left" min="0" max="28" value="${s.quad[3]}" unit="px" show-value></k-slider>
                  <k-slider id="lab-q2" label="Bottom-Right" min="0" max="28" value="${s.quad[2]}" unit="px" show-value></k-slider>
                </div>`
                  : `<k-slider id="lab-radius" label="Radius 统一半径" min="0" max="28" value="${s.radius}" unit="px" show-value></k-slider>`
              }

              <k-slider id="lab-elev" label="Elevation 层级" min="0" max="5" value="${s.elevation}" show-value></k-slider>

              <k-separator></k-separator>
              <k-switch id="lab-acrylic" ${s.acrylic ? 'checked' : ''}>Acrylic 亚克力材质</k-switch>
              <k-switch id="lab-reveal" ${s.reveal ? 'checked' : ''}>Reveal 指针光照</k-switch>
              <k-switch id="lab-pressure" ${s.pressure ? 'checked' : ''}>Pressure 3D 按压</k-switch>
            </div>

            <div class="lab-stage">
              <k-surface
                id="lab-surface"
                shape="${s.shape}"
                radius="${radiusAttr}"
                elevation="${s.elevation}"
                ${s.acrylic ? 'acrylic' : ''}
                ${s.reveal ? 'reveal' : ''}
                ${s.pressure ? 'pressure' : ''}
                style="width:300px;--k-surface-padding:22px"
              >
                <k-badge variant="accent">&lt;k-surface&gt;</k-badge>
                <div class="sub-h3" style="margin-top:10px;font-size:17px">${s.shape.toUpperCase()}</div>
                <p id="lab-surface-meta" class="sub-body mono" style="font-size:12px;margin-bottom:14px">
                  radius="${radiusAttr}" · elevation=${s.elevation}
                </p>
                <k-button variant="accent" size="sm" shape="${s.shape}">按住体验交互</k-button>
              </k-surface>
            </div>
          </div>
        </section>

        <section id="shapes-borders" class="sec-block">
          <h2 class="sec-h2">Per-side border widths &amp; 0px default rule</h2>
          <p class="sec-body">
            除了四角独立半径，<code class="inline-code">&lt;k-surface&gt;</code> 还支持通过 <code class="inline-code">--k-surface-border-{top,right,bottom,left}-width</code> 单独控制每条边的描边粗细，并自动与异形路径、Reveal 边框光精准咬合。
          </p>
          <div class="two-col">
            <k-surface
              shape="chamfer"
              radius="0 14 14 0"
              elevation="1"
              reveal
              class="surface-card"
              style="--k-surface-border-left-width:3px;--k-surface-border-top-width:1px;--k-surface-border-right-width:1px;--k-surface-border-bottom-width:1px;--k-surface-border-color:var(--k-color-accent-default)"
            >
              <k-badge variant="accent">Accent Left Rail + Right Chamfer</k-badge>
              <div class="surface-card-title" style="margin-top:10px">radius="0 14 14 0" · border-left: 3px</div>
              <p class="surface-card-desc">左侧加粗强调边配合右侧双切角，适合通知卡、导航激活面板与引用块。</p>
            </k-surface>
            <k-surface
              shape="notch"
              radius="12 0 12 0"
              elevation="1"
              reveal
              class="surface-card"
              style="--k-surface-border-top-width:2px;--k-surface-border-bottom-width:2px;--k-surface-border-left-width:0px;--k-surface-border-right-width:0px"
            >
              <k-badge variant="neutral">Top/Bottom Hairline + Diagonal Notch</k-badge>
              <div class="surface-card-title" style="margin-top:10px">radius="12 0 12 0" · border-y: 2px</div>
              <p class="surface-card-desc">仅保留上下结构边框，营造建筑感信息分隔卡片与仪表盘标题块。</p>
            </k-surface>
          </div>
        </section>

        <section id="shapes-tokens" class="sec-block">
          <h2 class="sec-h2">Live markup &amp; shape tokens</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">HTML</span>
              <k-copy-button id="lab-copy" value="${escapeHtml(code)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code id="lab-code-text">${highlightCode(code, 'html')}</code></pre>
          </div>
          <k-table id="shape-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      const sync = (): void => {
        const radStr = state.shapeLab.asymmetric
          ? state.shapeLab.quad.join(' ')
          : String(state.shapeLab.radius);
        const surf = root.querySelector<KSurface>('#lab-surface');
        if (surf) {
          surf.shape = state.shapeLab.shape;
          surf.radius = radStr;
          surf.elevation = state.shapeLab.elevation;
          surf.acrylic = state.shapeLab.acrylic;
          surf.reveal = state.shapeLab.reveal;
          surf.pressure = state.shapeLab.pressure;
        }
        const meta = root.querySelector('#lab-surface-meta');
        if (meta) meta.textContent = `radius="${radStr}" · elevation=${state.shapeLab.elevation}`;
        const nextCode = buildCode(radStr);
        const codeEl = root.querySelector('#lab-code-text');
        if (codeEl) codeEl.innerHTML = highlightCode(nextCode, 'html');
        const copyEl = root.querySelector('#lab-copy');
        if (copyEl) copyEl.setAttribute('value', nextCode);
      };

      root.querySelectorAll<HTMLElement>('[data-lab-shape]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.shapeLab.shape = (btn.dataset.labShape as CornerKind) || 'chamfer';
          renderPage(false);
        });
      });

      root.querySelector<KSwitch>('#lab-asym-sw')?.addEventListener('change', (e) => {
        state.shapeLab.asymmetric = (e.currentTarget as KSwitch).checked;
        renderPage(false);
      });

      root.querySelectorAll<HTMLElement>('[data-quad-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.quadPreset ?? 0);
          const preset = quadPresets[idx];
          if (preset) {
            state.shapeLab.quad = [...preset.quad] as [number, number, number, number];
            renderPage(false);
          }
        });
      });

      root.querySelector<KSlider>('#lab-radius')?.addEventListener('input', (e) => {
        state.shapeLab.radius = (e.currentTarget as KSlider).value;
        sync();
      });
      ([0, 1, 2, 3] as const).forEach((qi) => {
        root.querySelector<KSlider>(`#lab-q${qi}`)?.addEventListener('input', (e) => {
          state.shapeLab.quad[qi] = (e.currentTarget as KSlider).value;
          sync();
        });
      });
      root.querySelector<KSlider>('#lab-elev')?.addEventListener('input', (e) => {
        state.shapeLab.elevation = (e.currentTarget as KSlider).value as ElevationLevel;
        sync();
      });
      root.querySelector<KSwitch>('#lab-acrylic')?.addEventListener('change', (e) => {
        state.shapeLab.acrylic = (e.currentTarget as KSwitch).checked;
        sync();
      });
      root.querySelector<KSwitch>('#lab-reveal')?.addEventListener('change', (e) => {
        state.shapeLab.reveal = (e.currentTarget as KSwitch).checked;
        sync();
      });
      root.querySelector<KSwitch>('#lab-pressure')?.addEventListener('change', (e) => {
        state.shapeLab.pressure = (e.currentTarget as KSwitch).checked;
        sync();
      });

      const tbl = root.querySelector<KTable<TokenRow>>('#shape-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Default Value' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = shapeTokens;
      }
    },
  };
}

const ACRYLIC_TINT_PRESETS: Record<
  typeof state.acrylicLab.tintPreset,
  { label: string; tint: string }
> = {
  auto: { label: 'Theme Auto', tint: '' },
  light: { label: 'Frosted White', tint: '#ffffff' },
  dark: { label: 'Smoke Charcoal', tint: '#141416' },
  azure: { label: 'Brand Azure', tint: '#2a52d9' },
  amber: { label: 'Warm Amber', tint: '#d98c0b' },
};

function renderSurfacePage(): PageOutput {
  const a = state.acrylicLab;
  const usesClipPath = shouldCutBackdropWithClipPath();
  const tintValue = ACRYLIC_TINT_PRESETS[a.tintPreset].tint;
  const acrylicTokens = KERNO_TOKENS.filter((t) => t.name.startsWith('--k-surface-acrylic-'));

  const acrylicStyle = [
    'width:100%',
    'z-index:2',
    '--k-surface-padding:20px',
    `--k-surface-acrylic-blur:${a.blur}px`,
    `--k-surface-acrylic-tint-opacity:${a.tintOpacity}`,
    `--k-surface-acrylic-noise-opacity:${a.noiseOpacity}`,
    `--k-surface-acrylic-saturation:${a.saturation}%`,
    ...(tintValue ? [`--k-surface-acrylic-tint:${tintValue}`] : []),
  ].join(';');

  const partSnippet = `<k-surface
  shape="chamfer"
  radius="14"
  elevation="4"
  acrylic
  reveal
  pressure${tintValue ? `\n  tint="${tintValue}"` : ''}${a.reduced ? '\n  reduced-transparency' : ''}
  style="
    --k-surface-acrylic-blur: ${a.blur}px;
    --k-surface-acrylic-tint-opacity: ${a.tintOpacity};
    --k-surface-acrylic-noise-opacity: ${a.noiseOpacity};
    --k-surface-acrylic-saturation: ${a.saturation}%;
  "
>
  <k-text variant="heading-sm" surface="acrylic">Frosted Structural Layer</k-text>
</k-surface>

/* 开放 5 个 Shadow DOM ::part() 用于精细定制 */
k-surface::part(shadow)   { /* 异形抠空阴影 Canvas */ }
k-surface::part(backdrop) { /* 跨内核裁剪的 backdrop-filter 模糊层 */ }
k-surface::part(canvas)   { /* HiDPI 2D 叠色 + 128×128 噪点 + 边框 + Reveal */ }
k-surface::part(clip)     { /* 异形裁剪前景容器 */ }`;

  return {
    toc: [
      { id: 'surface-stack', label: '4-Layer Render Stack' },
      { id: 'acrylic-studio', label: 'Acrylic Material Studio' },
      { id: 'acrylic-engine', label: 'Cross-Engine Clipping' },
      { id: 'acrylic-tokens', label: '::part() & Tokens' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">4-Layer Shadow Stack</k-badge>
            <k-badge variant="neutral">128×128 xorshift32 Grain</k-badge>
            <k-badge variant="neutral">Blink / WebKit / Gecko Adaptive</k-badge>
          </div>
          <h1 class="page-h1">Surface &amp; Acrylic</h1>
          <p class="page-lead">
            普通的 <code class="inline-code">backdrop-filter: blur()</code> 在复杂彩色背景上容易发灰发脏，且在不同浏览器内核上会出现异形圆角漏模糊或动画掉帧。Kerno 的 <code class="inline-code">&lt;k-surface acrylic&gt;</code> 通过 <strong>4 层渲染栈</strong>、<strong>190% 饱和度提纯</strong>与<strong>零网络请求的 128×128 确定性程序化噪点</strong>，打造通透克制的现代磨砂材质。
          </p>
        </section>

        <section id="surface-stack" class="sec-block">
          <h2 class="sec-h2">Four-layer Shadow DOM architecture</h2>
          <p class="sec-body">每一张 <code class="inline-code">&lt;k-surface&gt;</code> 内部按精确的 Z 序编排 4 个渲染平面，彼此解耦又共享同一条参数化几何路径：</p>
          <div class="acrylic-stack-grid">
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="neutral">1 · part="shadow"</k-badge>
              <div class="surface-card-title" style="margin-top:8px">抠空阴影层</div>
              <p class="surface-card-desc">独立 Canvas 绘制贴合异形轮廓的外阴影并抠空本体。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">2 · part="backdrop"</k-badge>
              <div class="surface-card-title" style="margin-top:8px">模糊提纯层</div>
              <p class="surface-card-desc"><code class="inline-code">blur + saturate + brightness</code> 跨内核精确裁剪。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">3 · part="canvas"</k-badge>
              <div class="surface-card-title" style="margin-top:8px">材质与光照层</div>
              <p class="surface-card-desc">绘制 Tint 叠色、128×128 磨砂噪点、边框与 Reveal 光照。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="neutral">4 · part="clip"</k-badge>
              <div class="surface-card-title" style="margin-top:8px">前景内容层</div>
              <p class="surface-card-desc">承载 <code class="inline-code">&lt;slot&gt;</code> 子内容并自动按异形边界裁剪。</p>
            </k-surface>
          </div>
        </section>

        <section id="acrylic-studio" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Acrylic material studio（素玻璃 vs Kerno 亚克力）</h2>
            <k-switch id="acr-reduced" ${a.reduced ? 'checked' : ''}>模拟 reduced-transparency 实心回退</k-switch>
          </div>

          <div style="border-radius:12px;overflow:hidden;border:1px solid var(--k-color-stroke-default)">
            <div class="acrylic-compare-canvas">
              <div class="acrylic-orb-1"></div>
              <div class="acrylic-orb-2"></div>

              <div class="acrylic-raw-glass">
                <k-badge variant="neutral">Plain CSS backdrop-filter</k-badge>
                <div class="sub-h3" style="margin-top:10px;color:inherit">普通 CSS 毛玻璃</div>
                <p class="sub-body" style="color:inherit;opacity:0.82">
                  仅 <code class="inline-code">blur(24px)</code> 缺乏饱和度提纯与物理噪点，彩色渐变穿透后层次偏平且易发灰。
                </p>
              </div>

              <k-surface
                id="acrylic-demo-pane"
                shape="chamfer"
                radius="14"
                elevation="4"
                acrylic
                reveal
                pressure
                ${tintValue ? `tint="${tintValue}"` : ''}
                ${a.reduced ? 'reduced-transparency' : ''}
                style="${acrylicStyle}"
              >
                <k-badge variant="accent">&lt;k-surface acrylic&gt;</k-badge>
                <k-text variant="heading-sm" surface="acrylic" style="margin-top:10px">Kerno Acrylic Layer</k-text>
                <k-text id="acr-pane-meta" variant="body-sm" tone="secondary" surface="acrylic" style="margin-top:6px">
                  blur(${a.blur}px) · saturate(${a.saturation}%) · tint ${a.tintOpacity} · 128×128 noise ${a.noiseOpacity}
                </k-text>
              </k-surface>
            </div>

            <div class="lab-controls" style="border:none;border-radius:0;border-top:1px solid var(--k-color-stroke-default)">
              <div class="toolbar-row">
                <span class="sub-h3" style="margin:0;font-size:13px">Tint 叠色预设</span>
                <div class="btn-group">
                  ${(Object.keys(ACRYLIC_TINT_PRESETS) as Array<keyof typeof ACRYLIC_TINT_PRESETS>)
                    .map(
                      (k) =>
                        `<k-button size="sm" variant="${a.tintPreset === k ? 'accent' : 'standard'}" data-acr-tint="${k}">${ACRYLIC_TINT_PRESETS[k].label}</k-button>`,
                    )
                    .join('')}
                </div>
              </div>
              <div class="two-col">
                <k-slider id="acr-blur" label="Blur 模糊半径" min="0" max="40" value="${a.blur}" unit="px" show-value></k-slider>
                <k-slider id="acr-tint" label="Tint Opacity 叠色浓度" min="0.15" max="0.9" step="0.02" value="${a.tintOpacity}" show-value></k-slider>
                <k-slider id="acr-noise" label="128×128 Noise 磨砂噪点" min="0" max="0.12" step="0.005" value="${a.noiseOpacity}" show-value></k-slider>
                <k-slider id="acr-sat" label="Saturation 饱和度提纯" min="100" max="240" step="10" value="${a.saturation}" unit="%" show-value></k-slider>
              </div>
            </div>
          </div>
        </section>

        <section id="acrylic-engine" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Cross-engine backdrop clipping &amp; fallback</h2>
            <k-badge variant="accent">当前浏览器策略：${usesClipPath ? 'clip-path: path(...) · WebKit / Gecko' : 'SVG mask-image · Chromium / Blink'}</k-badge>
          </div>
          <p class="sec-body">
            Kerno 通过 <code class="inline-code">shouldCutBackdropWithClipPath()</code> 自动识别渲染内核，绕开各引擎的底层图形缺陷，同时监听 <code class="inline-code">prefers-reduced-transparency: reduce</code> 与 <code class="inline-code">CSS.supports('backdrop-filter')</code> 自动回退至实心背景色。
          </p>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Chromium (Blink) → SVG mask-image</div>
              <ul class="do-dont-list">
                <li>当祖先节点存在圆角 <code class="inline-code">overflow: hidden</code> 时，Blink 会忽略 <code class="inline-code">clip-path</code> 导致模糊角泄漏；改用内联 SVG <code class="inline-code">mask-image</code> 可确保异形边缘锐利无漏光。</li>
              </ul>
            </div>
            <div class="do-card">
              <div class="do-dont-title">✓ Safari (WebKit) &amp; Firefox (Gecko) → clip-path: path()</div>
              <ul class="do-dont-list">
                <li>WebKit 与 Gecko 在拖拽或尺寸变化时频繁替换 <code class="inline-code">mask-image</code> Data URL 会掉帧，而原生 <code class="inline-code">clip-path: path(...)</code> 既流畅又能精确裁剪毛玻璃。</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="acrylic-tokens" class="sec-block">
          <h2 class="sec-h2">::part() customization &amp; acrylic tokens</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">HTML &amp; CSS · @kerno/effects</span>
              <k-copy-button value="${escapeHtml(partSnippet)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(partSnippet, 'auto')}</code></pre>
          </div>
          <k-table id="acrylic-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      const pane = root.querySelector<KSurface>('#acrylic-demo-pane');
      const meta = root.querySelector('#acr-pane-meta');
      const syncMeta = (): void => {
        if (meta) {
          meta.textContent = `blur(${state.acrylicLab.blur}px) · saturate(${state.acrylicLab.saturation}%) · tint ${state.acrylicLab.tintOpacity} · 128×128 noise ${state.acrylicLab.noiseOpacity}`;
        }
        pane?.paintNow();
      };

      root.querySelectorAll<HTMLElement>('[data-acr-tint]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.acrylicLab.tintPreset =
            (btn.dataset.acrTint as typeof state.acrylicLab.tintPreset) || 'auto';
          renderPage(false);
        });
      });

      root.querySelector<KSlider>('#acr-blur')?.addEventListener('input', (e) => {
        state.acrylicLab.blur = (e.currentTarget as KSlider).value;
        pane?.style.setProperty('--k-surface-acrylic-blur', `${state.acrylicLab.blur}px`);
        syncMeta();
      });
      root.querySelector<KSlider>('#acr-tint')?.addEventListener('input', (e) => {
        state.acrylicLab.tintOpacity = (e.currentTarget as KSlider).value;
        pane?.style.setProperty(
          '--k-surface-acrylic-tint-opacity',
          String(state.acrylicLab.tintOpacity),
        );
        syncMeta();
      });
      root.querySelector<KSlider>('#acr-noise')?.addEventListener('input', (e) => {
        state.acrylicLab.noiseOpacity = (e.currentTarget as KSlider).value;
        pane?.style.setProperty(
          '--k-surface-acrylic-noise-opacity',
          String(state.acrylicLab.noiseOpacity),
        );
        syncMeta();
      });
      root.querySelector<KSlider>('#acr-sat')?.addEventListener('input', (e) => {
        state.acrylicLab.saturation = (e.currentTarget as KSlider).value;
        pane?.style.setProperty(
          '--k-surface-acrylic-saturation',
          `${state.acrylicLab.saturation}%`,
        );
        syncMeta();
      });
      root.querySelector<KSwitch>('#acr-reduced')?.addEventListener('change', (e) => {
        state.acrylicLab.reduced = (e.currentTarget as KSwitch).checked;
        if (pane) pane.reducedTransparency = state.acrylicLab.reduced;
        syncMeta();
      });

      const tbl = root.querySelector<KTable<TokenRow>>('#acrylic-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Light Value' },
          { key: 'dark', title: 'Dark Value' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = acrylicTokens;
      }
    },
  };
}

function renderRevealPage(): PageOutput {
  const r = state.revealLab;
  const p = state.pressureLab;
  const revealTokens = KERNO_TOKENS.filter(
    (t) => t.name.startsWith('--k-surface-reveal-') || t.name.startsWith('--k-tilt-'),
  );

  const matrixTiles = [
    { code: '01 · TRACK', title: 'Shared Tracker', sub: '全局单指针监听 + rAF 合帧' },
    { code: '02 · EDGE', title: 'Proximity Glow', sub: '未悬停先点亮邻近边框' },
    { code: '03 · CLIP', title: 'Parametric Path', sub: '沿切角/缺口轮廓精准裁剪' },
    { code: '04 · HOLD', title: '2000ms Hold', sub: '长按缓慢蓄力并跟随指针' },
    { code: '05 · BURST', title: '7× Release', sub: '松手瞬间 7 倍速扩散消散' },
    { code: '06 · SINK', title: 'Physical Sink', sub: 'arcsin(depth/half) 像素下沉' },
    { code: '07 · ZOOM', title: 'Center Z-Axis', sub: '中心按压沿 Z 轴微沉反馈' },
    { code: '08 · WAAPI', title: 'Delegated Tactile', sub: '列表项零开销事件委托波纹' },
    { code: '09 · A11Y', title: 'Graceful Fallback', sub: '高对比度与减弱动态自动退让' },
  ];

  const tactileOptions = [
    { id: 'opt-1', title: 'RevealController · HiDPI Canvas', meta: 'Shared document listener' },
    { id: 'opt-2', title: 'PressureController · Physical Tilt', meta: 'arcsin(depth / halfAxis)' },
    {
      id: 'opt-3',
      title: 'attachDelegatedTactile() · List Item',
      meta: 'WAAPI ripple + keyboard Enter/Space',
    },
    {
      id: 'opt-4',
      title: 'Forced-Colors & Reduced-Motion Guard',
      meta: 'Zero-config accessibility',
    },
  ];

  const apiSnippet = `<!-- 1. 声明式启用：HiDPI Canvas 三层光照 + 物理按压倾斜 -->
<k-surface
  shape="${r.shape}"
  radius="10"
  elevation="2"
  ${r.acrylic ? 'acrylic ' : ''}reveal
  pressure
  style="
    --k-surface-reveal-size: ${r.sizeMode === 'auto' ? 'auto' : `${r.fixedSize}px`};
    --k-surface-reveal-press-speed: ${r.pressSpeed};
    --k-surface-reveal-release-accelerate: ${r.releaseAccel};
    --k-tilt-mode: ${p.mode};
    --k-tilt-depth: ${p.depth};
    --k-tilt-zoom: ${p.zoom};
  "
>
  <!-- Your content -->
</k-surface>

// 2. 非 Canvas 动态列表：使用事件委托附加悬停光斑、3D 倾斜与 WAAPI 涟漪
import { attachDelegatedTactile } from '@kerno/effects';
const dispose = attachDelegatedTactile(listEl, '.option-item', {
  maxTilt: 3.5,
  pressScale: 0.975,
  ripple: true,
});`;

  const buildMatrixHtml = (): string => {
    const sizeVal = r.sizeMode === 'auto' ? 'auto' : `${r.fixedSize}px`;
    const styleVars = `--k-surface-reveal-size:${sizeVal};--k-surface-reveal-press-speed:${r.pressSpeed};--k-surface-reveal-release-accelerate:${r.releaseAccel}`;
    return matrixTiles
      .map(
        (t) => `
      <k-surface
        shape="${r.shape}"
        radius="10"
        elevation="1"
        ${r.acrylic ? 'acrylic' : ''}
        reveal
        pressure
        class="reveal-tile"
        style="${styleVars}"
      >
        <div class="reveal-tile-kicker">${t.code}</div>
        <div class="surface-card-title">${t.title}</div>
        <p class="surface-card-desc">${t.sub}</p>
      </k-surface>`,
      )
      .join('');
  };

  return {
    toc: [
      { id: 'reveal-architecture', label: 'Three-Layer Pipeline' },
      { id: 'reveal-matrix', label: 'Proximity & Press Lab' },
      { id: 'pressure-lab', label: '3D Physical Pressure' },
      { id: 'tactile-helper', label: 'Delegated Tactile API' },
      { id: 'reveal-guidelines', label: 'Guidelines & A11y' },
      { id: 'reveal-tokens', label: 'Tokens & API' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">HiDPI Canvas Optical Engine</k-badge>
            <k-badge variant="neutral">Shared Pointer Tracker</k-badge>
            <k-badge variant="neutral">Physical 3D Tilt</k-badge>
          </div>
          <h1 class="page-h1">Reveal &amp; Pressure</h1>
          <p class="page-lead">
            普通的 CSS <code class="inline-code">:hover</code> 只能在指针进入元素后变色，而 Kerno 将指针视作一束真实的环境光源与物理按压点：通过全局单监听器与 HiDPI Canvas 渲染管线，在异形几何轮廓上叠加<strong>邻近边框光照</strong>、<strong>2000ms + 7× 按压蓄力波纹</strong>与<strong>与尺寸无关的物理像素下沉倾斜</strong>。
          </p>
        </section>

        <section id="reveal-architecture" class="sec-block">
          <h2 class="sec-h2">Three-layer optical &amp; tactile pipeline</h2>
          <p class="sec-body">
            所有 <code class="inline-code">&lt;k-surface reveal&gt;</code> 实例自动注册到同一个 <code class="inline-code">document</code> 指针追踪器与 <code class="inline-code">rAF</code> 合帧调度器中，即使同屏渲染数十张磁贴，也只维护一组全局事件监听。
          </p>
          <div class="three-col">
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">Layer 1 · Proximity</k-badge>
              <div class="surface-card-title" style="margin-top:10px">邻近边框揭示</div>
              <p class="surface-card-desc">
                当指针进入 <code class="inline-code">max(48px, w, h)</code> 感应区时，相邻卡片的异形边界即被提前照亮，无需实线框即可感知网格秩序。
              </p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">Layer 2 · Press Ripple</k-badge>
              <div class="surface-card-title" style="margin-top:10px">蓄力与 7× 释放波纹</div>
              <p class="surface-card-desc">
                按住时以 <code class="inline-code">2000ms</code> 线性慢速蓄力并实时跟随指针；松手瞬间以 <code class="inline-code">1 + 6 = 7×</code> 加速并锚定于抬起坐标扩散消散。
              </p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">Layer 3 · Pressure</k-badge>
              <div class="surface-card-title" style="margin-top:10px">物理像素下沉倾斜</div>
              <p class="surface-card-desc">
                基于 <code class="inline-code">arcsin(depth / halfAxis)</code> 反算倾斜角，让大卡片与小按钮在边缘按压时都精确下沉 <code class="inline-code">1.5px</code>，杜绝大卡片过度翻转。
              </p>
            </k-surface>
          </div>
        </section>

        <section id="reveal-matrix" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Interactive Proximity &amp; Press Ripple Lab</h2>
            <k-badge variant="neutral">提示：在 4px 缝隙间滑过，并尝试「长按不松手 → 松手」</k-badge>
          </div>
          <p class="sec-body">
            下方 3×3 紧密矩阵故意将间距压缩至 <code class="inline-code">4px</code>，方便直观观察光线跨越缝隙照亮相邻异形边框的过程。实时调节下方参数可直接改变 Canvas 光照引擎的运行时行为。
          </p>

          <div class="reveal-studio-controls">
            <div class="toolbar-row">
              <k-segmented-control id="rev-shape-seg" value="${r.shape}" size="sm">
                <k-option value="rounded">Rounded</k-option>
                <k-option value="chamfer">Chamfer</k-option>
                <k-option value="notch">Notch</k-option>
                <k-option value="scallop">Scallop</k-option>
              </k-segmented-control>
              <div class="btn-group" style="align-items:center">
                <k-segmented-control id="rev-size-mode" value="${r.sizeMode}" size="sm">
                  <k-option value="auto">光照半径 auto (1.5×)</k-option>
                  <k-option value="fixed">固定像素</k-option>
                </k-segmented-control>
                <k-switch id="rev-acrylic-sw" ${r.acrylic ? 'checked' : ''}>Acrylic 叠层</k-switch>
              </div>
            </div>
            <div class="three-col">
              <k-slider id="rev-size-slider" label="Fixed Reveal Size" min="60" max="280" value="${r.fixedSize}" unit="px" show-value ${r.sizeMode === 'auto' ? 'disabled' : ''}></k-slider>
              <k-slider id="rev-speed-slider" label="Press Hold Speed" min="600" max="3200" step="100" value="${r.pressSpeed}" unit="ms" show-value></k-slider>
              <k-slider id="rev-accel-slider" label="Release Accel Rate" min="0" max="10" step="1" value="${r.releaseAccel}" unit="×" show-value></k-slider>
            </div>
          </div>

          <div id="reveal-matrix-stage" class="reveal-matrix-stage ${r.acrylic ? 'is-acrylic' : ''}">
            <div id="reveal-matrix-grid" class="reveal-matrix">
              ${buildMatrixHtml()}
            </div>
          </div>
        </section>

        <section id="pressure-lab" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">3D Physical Pressure Lab</h2>
            <k-segmented-control id="press-mode-seg" value="${p.mode}" size="sm" variant="accent">
              <k-option value="absolute">Absolute（物理像素下沉）</k-option>
              <k-option value="relative">Relative（固定最大角度）</k-option>
            </k-segmented-control>
          </div>
          <p class="sec-body">
            点击或按住下方<strong>大尺寸面板</strong>与<strong>紧凑磁贴</strong>的四个边角或正中心，对比两种物理模型：在 <code class="inline-code">absolute</code> 模式下，大面板因半宽更大而倾角更克制、小磁贴仍保持干脆倾角，但二者边缘下沉量始终恒定为 <code class="inline-code">${p.depth}px</code>。
          </p>

          <div class="reveal-studio-controls">
            <div class="three-col">
              <k-slider id="press-depth-slider" label="--k-tilt-depth (边缘下沉)" min="0.5" max="5" step="0.5" value="${p.depth}" unit="px" show-value></k-slider>
              <k-slider id="press-zoom-slider" label="--k-tilt-zoom (中心 Z 沉)" min="0" max="4" step="0.2" value="${p.zoom}" unit="px" show-value></k-slider>
              <k-slider id="press-persp-slider" label="--k-tilt-perspective" min="300" max="1200" step="50" value="${p.perspective}" unit="px" show-value></k-slider>
            </div>
          </div>

          <div
            id="pressure-stage"
            class="pressure-compare-stage"
            style="--k-tilt-mode:${p.mode};--k-tilt-depth:${p.depth};--k-tilt-zoom:${p.zoom};--k-tilt-perspective:${p.perspective}"
          >
            <k-surface
              id="press-large-card"
              shape="chamfer"
              radius="12"
              elevation="2"
              reveal
              pressure
              class="pressure-large-card"
              data-press-label="Large Card"
            >
              <k-badge variant="accent">Large Surface</k-badge>
              <div class="sub-h3" style="margin-top:12px;font-size:17px">按压四角 vs 正中心</div>
              <p class="sub-body" style="margin-top:6px">
                尝试按住右上角或左下角，再按住正中心感受 <code class="inline-code">translateZ</code> 轴向微沉，观察下方实时变换矩阵读数。
              </p>
            </k-surface>

            <div class="pressure-compact-stack">
              <k-surface
                shape="chamfer"
                radius="8"
                elevation="2"
                reveal
                pressure
                class="pressure-compact-tile"
                data-press-label="Compact Tile A"
              >
                <div class="surface-card-title">Compact Tile A</div>
                <p class="surface-card-desc">相同 depth 下半轴更短，倾角更干脆。</p>
              </k-surface>
              <k-surface
                shape="notch"
                radius="8"
                elevation="2"
                reveal
                pressure
                class="pressure-compact-tile"
                data-press-label="Compact Tile B"
              >
                <div class="surface-card-title">Compact Tile B</div>
                <p class="surface-card-desc">与大卡片保持一致的物理按压深度手感。</p>
              </k-surface>
            </div>
          </div>

          <div class="pressure-telemetry-bar">
            <span id="press-tele-target">按住上方任意卡片查看实时物理矩阵</span>
            <div class="pressure-telemetry-values">
              <span id="press-tele-rx">rotateX: 0.000deg</span>
              <span id="press-tele-ry">rotateY: 0.000deg</span>
              <span id="press-tele-tz">translateZ: 0.000px</span>
            </div>
          </div>
        </section>

        <section id="tactile-helper" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Delegated tactile feedback for dynamic lists</h2>
            <k-badge variant="neutral">Zero-Canvas · WAAPI</k-badge>
          </div>
          <p class="sec-body">
            对于 <code class="inline-code">&lt;k-autocomplete&gt;</code>、<code class="inline-code">&lt;k-cascader&gt;</code>、<code class="inline-code">&lt;k-multi-select&gt;</code> 等高频重绘选项列表，Kerno 提供 <code class="inline-code">attachDelegatedTactile(container, selector)</code>：仅在容器层绑定一次事件委托，即可为所有子项赋予指针光斑（<code class="inline-code">--_kx/--_ky</code>）、3D 倾斜与 WAAPI 径向涟漪，并完整支持键盘 <code class="inline-code">Enter</code> / <code class="inline-code">Space</code> 触发。
          </p>

          <div id="tactile-demo-list" class="tactile-demo-list">
            ${tactileOptions
              .map(
                (opt) => `
              <div class="tactile-demo-item" tabindex="0" role="button">
                <div>
                  <div class="surface-card-title" style="margin-bottom:2px">${opt.title}</div>
                  <div class="surface-card-desc">${opt.meta}</div>
                </div>
                <k-badge variant="neutral">点击或按空格体验</k-badge>
              </div>`,
              )
              .join('')}
          </div>
        </section>

        <section id="reveal-guidelines" class="sec-block">
          <h2 class="sec-h2">Usage &amp; accessibility guidelines</h2>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Do</div>
              <ul class="do-dont-list">
                <li>在相邻排列的磁贴、卡片网格与工具栏按钮组中开启 <code class="inline-code">reveal</code>，让邻近边框光自然揭示布局结构。</li>
                <li>默认保持 <code class="inline-code">--k-tilt-mode: absolute</code>，确保不同尺寸的卡片与按钮拥有统一的物理按压深度。</li>
                <li>依赖引擎内置的无障碍守卫：系统开启 <code class="inline-code">forced-colors: active</code> 时自动关闭 Reveal，开启 <code class="inline-code">prefers-reduced-motion</code> 时自动归零波纹与倾斜。</li>
              </ul>
            </div>
            <div class="dont-card">
              <div class="do-dont-title">✕ Don't</div>
              <ul class="do-dont-list">
                <li>不要为不可交互的纯静态阅读容器添加 <code class="inline-code">pressure</code>，避免误导用户以为容器可点击。</li>
                <li>不要在高频重建的列表子项上逐个绑定独立监听，应改用 <code class="inline-code">attachDelegatedTactile()</code>。</li>
                <li>不要把 <code class="inline-code">--k-tilt-depth</code> 调得过大（建议 ≤ 2.5px），过剧烈的透视旋转会破坏高密度界面的稳重感。</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="reveal-tokens" class="sec-block">
          <h2 class="sec-h2">Tokens &amp; API reference</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">HTML &amp; TypeScript · @kerno/effects</span>
              <k-copy-button id="reveal-api-copy" value="${escapeHtml(apiSnippet)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code id="reveal-api-code">${highlightCode(apiSnippet, 'auto')}</code></pre>
          </div>
          <k-table id="reveal-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      const matrixGrid = root.querySelector<HTMLElement>('#reveal-matrix-grid');
      const matrixStage = root.querySelector<HTMLElement>('#reveal-matrix-stage');
      const sizeSlider = root.querySelector<KSlider>('#rev-size-slider');

      const refreshMatrix = (): void => {
        if (matrixGrid) matrixGrid.innerHTML = buildMatrixHtml();
        if (matrixStage) matrixStage.classList.toggle('is-acrylic', state.revealLab.acrylic);
      };

      root.querySelector<KSegmentedControl>('#rev-shape-seg')?.addEventListener('k-change', (e) => {
        state.revealLab.shape =
          ((e.currentTarget as KSegmentedControl).value as CornerKind) || 'chamfer';
        refreshMatrix();
      });

      root.querySelector<KSegmentedControl>('#rev-size-mode')?.addEventListener('k-change', (e) => {
        state.revealLab.sizeMode =
          ((e.currentTarget as KSegmentedControl).value as 'auto' | 'fixed') || 'auto';
        if (sizeSlider) sizeSlider.disabled = state.revealLab.sizeMode === 'auto';
        refreshMatrix();
      });

      root.querySelector<KSwitch>('#rev-acrylic-sw')?.addEventListener('change', (e) => {
        state.revealLab.acrylic = (e.currentTarget as KSwitch).checked;
        refreshMatrix();
      });

      sizeSlider?.addEventListener('change', (e) => {
        state.revealLab.fixedSize = (e.currentTarget as KSlider).value;
        refreshMatrix();
      });
      root.querySelector<KSlider>('#rev-speed-slider')?.addEventListener('change', (e) => {
        state.revealLab.pressSpeed = (e.currentTarget as KSlider).value;
        refreshMatrix();
      });
      root.querySelector<KSlider>('#rev-accel-slider')?.addEventListener('change', (e) => {
        state.revealLab.releaseAccel = (e.currentTarget as KSlider).value;
        refreshMatrix();
      });

      // Pressure lab controls & live telemetry
      const pressStage = root.querySelector<HTMLElement>('#pressure-stage');
      const syncPressureVars = (): void => {
        if (!pressStage) return;
        pressStage.style.setProperty('--k-tilt-mode', state.pressureLab.mode);
        pressStage.style.setProperty('--k-tilt-depth', String(state.pressureLab.depth));
        pressStage.style.setProperty('--k-tilt-zoom', String(state.pressureLab.zoom));
        pressStage.style.setProperty('--k-tilt-perspective', String(state.pressureLab.perspective));
      };

      root
        .querySelector<KSegmentedControl>('#press-mode-seg')
        ?.addEventListener('k-change', (e) => {
          state.pressureLab.mode =
            ((e.currentTarget as KSegmentedControl).value as TiltMode) || 'absolute';
          syncPressureVars();
        });
      root.querySelector<KSlider>('#press-depth-slider')?.addEventListener('input', (e) => {
        state.pressureLab.depth = (e.currentTarget as KSlider).value;
        syncPressureVars();
      });
      root.querySelector<KSlider>('#press-zoom-slider')?.addEventListener('input', (e) => {
        state.pressureLab.zoom = (e.currentTarget as KSlider).value;
        syncPressureVars();
      });
      root.querySelector<KSlider>('#press-persp-slider')?.addEventListener('input', (e) => {
        state.pressureLab.perspective = (e.currentTarget as KSlider).value;
        syncPressureVars();
      });

      const teleTarget = root.querySelector('#press-tele-target');
      const teleRx = root.querySelector('#press-tele-rx');
      const teleRy = root.querySelector('#press-tele-ry');
      const teleTz = root.querySelector('#press-tele-tz');

      const resetTelemetry = (): void => {
        if (teleRx) teleRx.textContent = 'rotateX: 0.000deg';
        if (teleRy) teleRy.textContent = 'rotateY: 0.000deg';
        if (teleTz) teleTz.textContent = 'translateZ: 0.000px';
      };

      pressStage?.querySelectorAll<HTMLElement>('[data-press-label]').forEach((card) => {
        card.addEventListener('pointerdown', (ev) => {
          const rect = card.getBoundingClientRect();
          const res = computePressureTransform(
            ev.clientX - rect.left,
            ev.clientY - rect.top,
            rect.width,
            rect.height,
            {
              mode: state.pressureLab.mode,
              depth: state.pressureLab.depth,
              zoom: state.pressureLab.zoom,
              perspective: state.pressureLab.perspective,
            },
          );
          if (teleTarget) {
            teleTarget.textContent = `${card.dataset.pressLabel} (${Math.round(rect.width)}×${Math.round(rect.height)}px · ${state.pressureLab.mode})`;
          }
          if (teleRx) teleRx.textContent = `rotateX: ${res.rotateX.toFixed(3)}deg`;
          if (teleRy) teleRy.textContent = `rotateY: ${res.rotateY.toFixed(3)}deg`;
          if (teleTz) {
            teleTz.textContent =
              state.pressureLab.mode === 'absolute'
                ? `translateZ: ${(res.translateZ ?? 0).toFixed(3)}px`
                : `scale: ${res.scale.toFixed(3)}`;
          }
        });
      });

      const onWinUp = (): void => resetTelemetry();
      window.addEventListener('pointerup', onWinUp, { passive: true });
      window.addEventListener('pointercancel', onWinUp, { passive: true });

      // Delegated tactile demo list
      const listEl = root.querySelector<HTMLElement>('#tactile-demo-list');
      const disposeTactile = listEl
        ? attachDelegatedTactile(listEl, '.tactile-demo-item', {
            maxTilt: 3.5,
            pressScale: 0.98,
            ripple: true,
          })
        : () => {};

      disposePageEffects = () => {
        disposeTactile();
        window.removeEventListener('pointerup', onWinUp);
        window.removeEventListener('pointercancel', onWinUp);
      };

      const tbl = root.querySelector<KTable<TokenRow>>('#reveal-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Light / Default' },
          { key: 'dark', title: 'Dark' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = revealTokens;
      }
    },
  };
}

const MOTION_CURVE_META: Record<WindowsEasingId, { label: string; group: string; desc: string }> = {
  'fast-out-slow-in': {
    label: 'Fast Out, Slow In',
    group: 'Semantic · Decelerate',
    desc: '入场主曲线（等价 --k-motion-easing-decelerate），起步利落、落位柔和。',
  },
  'slow-out-fast-in': {
    label: 'Slow Out, Fast In',
    group: 'Semantic · Accelerate',
    desc: '退场主曲线（等价 --k-motion-easing-accelerate），迅速离开视口不拖泥带水。',
  },
  'fast-out-linear-in': {
    label: 'Fast Out, Linear In',
    group: 'Exit / Dismiss',
    desc: '平滑脱离并线性收尾，适合侧栏或通知退场。',
  },
  'linear-out-slow-in': {
    label: 'Linear Out, Slow In',
    group: 'Enter / Arrival',
    desc: '匀速滑入后缓停，适合列表项或滚动吸附。',
  },
  'direct-enter': {
    label: 'Direct Enter',
    group: 'Instant Pop',
    desc: '极高初速度直接到位，适合轻提示与快捷键唤起。',
  },
  'gravity-bounce': {
    label: 'Gravity Bounce',
    group: 'Physical',
    desc: '重力加速感过渡，适合跌落或状态切换。',
  },
  'minimal-overshoot': {
    label: 'Minimal Overshoot',
    group: 'Spring / Overshoot',
    desc: '轻微过冲（y2 = 1.07），赋予按钮或徽章克制的弹性。',
  },
  'moderate-overshoot': {
    label: 'Moderate Overshoot',
    group: 'Spring / Overshoot',
    desc: '中度过冲（y2 = 1.15），适合弹出卡片与聚焦反馈。',
  },
  'maximal-overshoot': {
    label: 'Maximal Overshoot',
    group: 'Spring / Overshoot',
    desc: '强过冲（y2 = 1.20），用于强视觉吸引的微交互。',
  },
  'spring-in-out': {
    label: 'Spring In-Out',
    group: 'Spring / Overshoot',
    desc: '双向回弹（y1 = -0.5, y2 = 1.5），兼具蓄力回拉与弹性落位。',
  },
  linear: {
    label: 'Linear',
    group: 'Constant',
    desc: '纯线性匀速，适合旋转加载器与进度条推进。',
  },
};

function buildBezierSvg(curveId: WindowsEasingId): string {
  const tuple = WINDOWS_EASINGS[curveId];
  const [x1, y1, x2, y2] = tuple;
  const x0 = 24;
  const w = 192;
  const yBottom = 168;
  const h = 104;
  const px = (t: number): number => x0 + t * w;
  const py = (v: number): number => yBottom - v * h;

  const samples: string[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = bezierAt(tuple, t);
    samples.push(`${i === 0 ? 'M' : 'L'}${px(t).toFixed(1)},${py(v).toFixed(1)}`);
  }
  const pathD = samples.join(' ');
  const cx1 = px(x1).toFixed(1);
  const cy1 = py(y1).toFixed(1);
  const cx2 = px(x2).toFixed(1);
  const cy2 = py(y2).toFixed(1);

  return `
    <svg class="motion-curve-svg" viewBox="0 0 240 232" role="img" aria-label="Cubic bezier curve for ${curveId}">
      <rect x="${x0}" y="${yBottom - h}" width="${w}" height="${h}" rx="4" fill="var(--k-color-bg-layer)" stroke="var(--k-color-stroke-default)" />
      <line x1="${x0}" y1="${yBottom}" x2="${x0 + w}" y2="${yBottom - h}" stroke="var(--k-color-stroke-default)" stroke-dasharray="3 3" />
      <line x1="${x0}" y1="${yBottom}" x2="${cx1}" y2="${cy1}" stroke="var(--k-color-fg-tertiary)" stroke-width="1.2" stroke-dasharray="2 2" />
      <line x1="${x0 + w}" y1="${yBottom - h}" x2="${cx2}" y2="${cy2}" stroke="var(--k-color-fg-tertiary)" stroke-width="1.2" stroke-dasharray="2 2" />
      <path d="${pathD}" fill="none" stroke="var(--k-color-accent-default)" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="${cx1}" cy="${cy1}" r="4.5" fill="var(--k-color-bg-layer)" stroke="var(--k-color-accent-default)" stroke-width="2" />
      <circle cx="${cx2}" cy="${cy2}" r="4.5" fill="var(--k-color-bg-layer)" stroke="var(--k-color-accent-default)" stroke-width="2" />
      <circle cx="${x0}" cy="${yBottom}" r="3.5" fill="var(--k-color-fg-secondary)" />
      <circle cx="${x0 + w}" cy="${yBottom - h}" r="3.5" fill="var(--k-color-fg-secondary)" />
      <text x="${x0}" y="220" font-size="10" fill="var(--k-color-fg-tertiary)" font-family="var(--k-font-family-mono)">t = 0</text>
      <text x="${x0 + w - 26}" y="220" font-size="10" fill="var(--k-color-fg-tertiary)" font-family="var(--k-font-family-mono)">t = 1</text>
      <text x="${x0}" y="20" font-size="10" fill="var(--k-color-fg-tertiary)" font-family="var(--k-font-family-mono)">overshoot zone (&gt; 1.0)</text>
    </svg>
  `;
}

function renderMotionPage(): PageOutput {
  const m = state.motionLab;
  const motionTokens = KERNO_TOKENS.filter((t) => t.category === 'Motion');
  const raceSpecs: Array<{ key: MotionDuration; ms: number; frames: string; role: string }> = [
    { key: 'instant', ms: 0, frames: '0f @60Hz', role: '即时切换 / Reduced Motion' },
    { key: 'fast', ms: 83, frames: '5f @60Hz', role: '按压、悬停、开关微交互' },
    { key: 'normal', ms: 167, frames: '10f @60Hz', role: '菜单展开、分段指示条' },
    { key: 'slow', ms: 250, frames: '15f @60Hz', role: 'Dialog、Drawer 浮层' },
    { key: 'slower', ms: 333, frames: '20f @60Hz', role: '大范围页面视觉编排' },
  ];

  const curveMeta = MOTION_CURVE_META[m.curveId];
  const curveCss = windowsEasing(m.curveId);
  const apiCode = `import {
  animate,
  fadeIn,
  scaleIn,
  slideIn,
  windowsEasing,
  bezierAt,
  WINDOWS_EASINGS,
} from '@kerno/effects';

// 1. 语义令牌驱动 WAAPI，并按逻辑插槽 id 自动打断前序动画
const handle = animate(panel, [
  { opacity: 0, transform: 'translateY(12px)' },
  { opacity: 1, transform: 'translateY(0)' },
], {
  id: 'panel-transition',
  duration: 'normal',              // 自动读取 --k-motion-duration-normal (167ms)
  easing: windowsEasing('${m.curveId}'),
});
await handle.finished;

// 2. 内置编排预设（自动响应 prefers-reduced-motion 归零）
cards.forEach((el, i) => slideIn(el, { y: 14 }, { delay: i * ${m.staggerMs} }));

// 3. 在 JS / Canvas 物理渲染中直接采样任意曲线
const y = bezierAt(WINDOWS_EASINGS['${m.curveId}'], 0.5);`;

  return {
    toc: [
      { id: 'motion-rhythm', label: '60Hz Duration Scale' },
      { id: 'motion-curves', label: 'Bezier & WinUI Curves' },
      { id: 'motion-choreography', label: 'WAAPI & Slot Interruption' },
      { id: 'motion-reduced', label: 'Reduced Motion Guard' },
      { id: 'motion-guidelines', label: 'Guidelines' },
      { id: 'motion-tokens', label: 'Tokens & API' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">60Hz Frame-Aligned</k-badge>
            <k-badge variant="neutral">11 WinUI Curves</k-badge>
            <k-badge variant="neutral">WAAPI Slot Interruption</k-badge>
          </div>
          <h1 class="page-h1">Motion</h1>
          <p class="page-lead">
            Kerno 动效体系不依赖重型第三方动画库：以 <strong>60Hz 整帧节拍（83ms 步进）</strong> 为时间基准，内置 <strong>11 条 Windows 10 / WinUI 3 经典曲线</strong> 与 <code class="inline-code">bezierAt()</code> 数学采样器，并在原生 Web Animations API 之上封装了<strong>同槽位自动打断（Slot Interruption）</strong>与<strong>分级无障碍降级</strong>。
          </p>
        </section>

        <section id="motion-rhythm" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">60Hz frame-aligned duration scale</h2>
            <k-button id="btn-race-start" variant="accent" size="sm">同时发车对比 ▶</k-button>
          </div>
          <p class="sec-body">
            摒弃随意的 100ms / 200ms 整数时长，Kerno 全部过渡时长对齐 60Hz 刷新帧（每级递进 5 帧 ≈ 83.3ms），在 <code class="inline-code">prefers-reduced-motion: reduce</code> 下由令牌层统一归零。
          </p>

          <div class="motion-race-panel">
            ${raceSpecs
              .map(
                (spec) => `
              <div class="motion-race-row">
                <div class="motion-race-label">
                  <div style="font-size:13px;font-weight:600">${spec.key} · ${spec.ms}ms</div>
                  <div style="font-size:11.5px;color:var(--k-color-fg-tertiary)">${spec.role}</div>
                </div>
                <div class="motion-race-track">
                  <div class="motion-race-runner" data-race-dur="${spec.key}"></div>
                </div>
                <div class="motion-race-meta">${spec.frames}</div>
              </div>`,
              )
              .join('')}
          </div>
        </section>

        <section id="motion-curves" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Bezier curve &amp; 11 WinUI curves studio</h2>
            <k-badge variant="accent">Powered by bezierAt() + windowsEasing()</k-badge>
          </div>
          <p class="sec-body">
            下方 SVG 曲线直接调用 <code class="inline-code">@kerno/effects</code> 导出的 <code class="inline-code">bezierAt(WINDOWS_EASINGS[id], t)</code> 实时采样绘制。切换不同曲线（含过冲回弹曲线）并点击播放，观察物理速度分布。
          </p>

          <div class="motion-curve-grid">
            <div class="motion-curve-svg-wrap">
              <div id="motion-curve-svg-host" style="width:100%;display:flex;justify-content:center">
                ${buildBezierSvg(m.curveId)}
              </div>
              <code id="motion-curve-css" class="inline-code" style="font-size:11.5px">${curveCss}</code>
            </div>

            <div class="motion-curve-controls">
              <div style="display:flex;flex-direction:column;gap:12px">
                <div class="toolbar-row">
                  <k-select id="motion-curve-select" value="${m.curveId}" style="min-width:210px">
                    ${(Object.keys(WINDOWS_EASINGS) as WindowsEasingId[])
                      .map(
                        (id) =>
                          `<k-option value="${id}">${id} (${MOTION_CURVE_META[id].group})</k-option>`,
                      )
                      .join('')}
                  </k-select>
                  <k-button id="btn-curve-play" variant="accent" size="sm">播放轨迹 ▶</k-button>
                </div>

                <div>
                  <div id="motion-curve-title" class="sub-h3" style="margin-bottom:4px">${curveMeta.label}</div>
                  <p id="motion-curve-desc" class="sub-body">${curveMeta.desc}</p>
                </div>

                <k-slider id="motion-curve-dur" label="Preview Duration" min="167" max="900" step="33" value="${m.curveDuration}" unit="ms" show-value></k-slider>
              </div>

              <div class="motion-curve-track" id="motion-curve-track">
                <div class="motion-curve-puck" id="motion-curve-puck"></div>
              </div>
            </div>
          </div>
        </section>

        <section id="motion-choreography" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">WAAPI presets &amp; slot-based interruption</h2>
            <k-segmented-control id="motion-preset-dur" value="${m.presetDuration}" size="sm">
              <k-option value="fast">fast (83ms)</k-option>
              <k-option value="normal">normal (167ms)</k-option>
              <k-option value="slow">slow (250ms)</k-option>
              <k-option value="slower">slower (333ms)</k-option>
            </k-segmented-control>
          </div>
          <p class="sec-body">
            测试全部 6 个内置编排原语（<code class="inline-code">fadeIn/Out</code>、<code class="inline-code">scaleIn/Out</code>、<code class="inline-code">slideIn/Out</code>），并体验 <code class="inline-code">animate()</code> 的逻辑插槽自动取消机制。
          </p>

          <div class="reveal-studio-controls">
            <div class="toolbar-row">
              <div class="btn-group">
                <k-button id="btn-fade-in" variant="accent" size="sm">fadeIn()</k-button>
                <k-button id="btn-fade-out" variant="standard" size="sm">fadeOut()</k-button>
                <k-button id="btn-scale-in" variant="standard" size="sm">scaleIn()</k-button>
                <k-button id="btn-scale-out" variant="standard" size="sm">scaleOut()</k-button>
                <k-button id="btn-slide-in" variant="standard" size="sm">slideIn()</k-button>
                <k-button id="btn-slide-out" variant="standard" size="sm">slideOut()</k-button>
              </div>
            </div>
            <k-slider id="motion-stagger-slider" label="Stagger Delay (阶梯错峰间隔)" min="0" max="120" step="10" value="${m.staggerMs}" unit="ms" show-value></k-slider>
          </div>

          <div id="motion-cards" class="three-col">
            <k-surface shape="chamfer" radius="10" elevation="2" reveal class="surface-card">
              <k-badge variant="accent">Card 01 · delay 0ms</k-badge>
              <div class="surface-card-title" style="margin-top:8px">Micro-interaction</div>
              <p class="surface-card-desc">按钮按压、悬停高亮与开关切换。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="10" elevation="2" reveal class="surface-card">
              <k-badge variant="accent">Card 02 · delay 1×stagger</k-badge>
              <div class="surface-card-title" style="margin-top:8px">Standard Transition</div>
              <p class="surface-card-desc">菜单展开、分段指示条与主题切换。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="10" elevation="2" reveal class="surface-card">
              <k-badge variant="accent">Card 03 · delay 2×stagger</k-badge>
              <div class="surface-card-title" style="margin-top:8px">Overlay &amp; Drawer</div>
              <p class="surface-card-desc">Dialog、Drawer 与全局浮层入场。</p>
            </k-surface>
          </div>

          <div class="motion-slot-stage">
            <div class="toolbar-row">
              <div>
                <div class="sub-h3" style="margin:0">Slot Interruption Sandbox（逻辑槽位自动打断）</div>
                <div class="sub-body" style="font-size:12.5px">快速连续点击右侧按钮，同一 <code class="inline-code">id: 'slot-demo'</code> 会自动 <code class="inline-code">cancel()</code> 上一条未完成动画，零抖动折返。</div>
              </div>
              <k-button id="btn-slot-toggle" variant="accent" size="sm">快速连击折返 ⇄</k-button>
            </div>
            <div class="motion-slot-track" id="motion-slot-track">
              <div class="motion-slot-puck" id="motion-slot-puck">id: 'slot-demo'</div>
            </div>
            <div class="pressure-telemetry-bar">
              <span id="motion-slot-status">状态：待机（点击按钮触发 700ms 过渡，中途可随时打断）</span>
              <div class="pressure-telemetry-values">
                <span id="motion-slot-fires">触发: 0</span>
                <span id="motion-slot-cancels">已拦截打断: 0</span>
              </div>
            </div>
          </div>
        </section>

        <section id="motion-reduced" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Tiered prefers-reduced-motion degradation</h2>
            <k-switch id="motion-reduced-sw" ${m.simulateReduced ? 'checked' : ''}>模拟 prefers-reduced-motion: reduce</k-switch>
          </div>
          <p class="sec-body">
            Kerno 并非粗暴地关闭所有动画，而是按功能语义分级退让：过渡动画全部归零（<code class="inline-code">0ms</code>），装饰性 <code class="inline-code">pulse</code> 彻底静止，而功能性 <code class="inline-code">spin</code> 加载环从 <code class="inline-code">850ms</code> 温和降速至 <code class="inline-code">2200ms</code> 以保留状态反馈。
          </p>

          <div class="motion-reduced-grid">
            <k-surface shape="rounded" radius="8" elevation="1" class="surface-card">
              <k-badge variant="${m.simulateReduced ? 'warning' : 'accent'}">Transitions · ${m.simulateReduced ? '0ms' : '167ms'}</k-badge>
              <div class="surface-card-title" style="margin-top:10px">状态过渡归零</div>
              <p class="surface-card-desc">切换上方开关后再测试上方的发车或编排按钮，<code class="inline-code">resolveDurationMs()</code> 自动折叠为 0ms。</p>
            </k-surface>
            <k-surface shape="rounded" radius="8" elevation="1" class="surface-card">
              <div class="toolbar-row" style="margin-bottom:8px">
                <k-badge variant="${m.simulateReduced ? 'neutral' : 'accent'}">pulse · ${m.simulateReduced ? '0ms (已停止)' : '1500ms'}</k-badge>
                <div class="motion-loop-pulse" id="demo-loop-pulse" style="--demo-pulse-dur:${m.simulateReduced ? '0ms' : '1500ms'}"></div>
              </div>
              <div class="surface-card-title">装饰脉冲静止</div>
              <p class="surface-card-desc">纯装饰性的呼吸与提示脉冲在减弱动态下完全停止。</p>
            </k-surface>
            <k-surface shape="rounded" radius="8" elevation="1" class="surface-card">
              <div class="toolbar-row" style="margin-bottom:8px">
                <k-badge variant="${m.simulateReduced ? 'success' : 'accent'}">spin · ${m.simulateReduced ? '2200ms (降速)' : '850ms'}</k-badge>
                <div class="motion-loop-ring" id="demo-loop-ring" style="--demo-spin-dur:${m.simulateReduced ? '2200ms' : '850ms'}"></div>
              </div>
              <div class="surface-card-title">加载环温和降速</div>
              <p class="surface-card-desc">保留正在加载的功能感知，同时消除高频旋转带来的眩晕感。</p>
            </k-surface>
          </div>
        </section>

        <section id="motion-guidelines" class="sec-block">
          <h2 class="sec-h2">Motion choreography guidelines</h2>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Do</div>
              <ul class="do-dont-list">
                <li>入场统一使用 <code class="inline-code">decelerate</code>（快出慢入），退场使用 <code class="inline-code">accelerate</code>（慢出快入），符合自然物理直觉。</li>
                <li>为可被用户频繁切换的状态动画传入固定 <code class="inline-code">id</code>，交由 <code class="inline-code">animate()</code> 自动处理打断与清理。</li>
                <li>大面积浮层或成组卡片错峰入场时，单步 stagger 控制在 <code class="inline-code">30ms–60ms</code>，总入场时长不超过 <code class="inline-code">333ms</code>。</li>
              </ul>
            </div>
            <div class="dont-card">
              <div class="do-dont-title">✕ Don't</div>
              <ul class="do-dont-list">
                <li>不要对高频微交互（按钮按压、Tooltip）使用 <code class="inline-code">slow</code> 或 <code class="inline-code">slower</code>，避免操作滞后感。</li>
                <li>不要硬编码 <code class="inline-code">transition: 200ms ease</code>，应始终消费 <code class="inline-code">--k-motion-*</code> 令牌或 <code class="inline-code">animate()</code> 以自动接入无障碍降级。</li>
                <li>不要在大面积容器上滥用 <code class="inline-code">spring-in-out</code> 强过冲曲线，它更适合小尺寸焦点反馈元素。</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="motion-tokens" class="sec-block">
          <h2 class="sec-h2">Tokens &amp; @kerno/effects Motion API</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">TypeScript · @kerno/effects</span>
              <k-copy-button value="${escapeHtml(apiCode)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(apiCode, 'ts')}</code></pre>
          </div>
          <k-table id="motion-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      // 1. Duration Race
      let raceDir = 1;
      const runRace = (): void => {
        const runners = root.querySelectorAll<HTMLElement>('.motion-race-runner');
        runners.forEach((runner) => {
          const track = runner.parentElement;
          const dur = (runner.dataset.raceDur as MotionDuration) || 'normal';
          const travel = Math.max(0, (track?.clientWidth ?? 300) - runner.offsetWidth - 8);
          const from = raceDir === 1 ? 0 : travel;
          const to = raceDir === 1 ? travel : 0;
          animate(
            runner,
            [
              { transform: `translate3d(${from}px, 0, 0)` },
              { transform: `translate3d(${to}px, 0, 0)` },
            ],
            {
              id: 'race',
              duration: dur,
              easing: 'decelerate',
              reducedMotion: state.motionLab.simulateReduced,
            },
          );
        });
        raceDir *= -1;
      };
      root.querySelector('#btn-race-start')?.addEventListener('click', runRace);

      // 2. Bezier Curve Studio
      let curveDir = 1;
      const playCurvePreview = (): void => {
        const puck = root.querySelector<HTMLElement>('#motion-curve-puck');
        const track = root.querySelector<HTMLElement>('#motion-curve-track');
        if (!puck || !track) return;
        const travel = Math.max(0, track.clientWidth - puck.offsetWidth - 14);
        const from = curveDir === 1 ? 0 : travel;
        const to = curveDir === 1 ? travel : 0;
        animate(
          puck,
          [
            { transform: `translate3d(${from}px, 0, 0) scale(0.92)` },
            { transform: `translate3d(${to}px, 0, 0) scale(1)` },
          ],
          {
            id: 'curve-preview',
            duration: state.motionLab.curveDuration,
            easing: windowsEasing(state.motionLab.curveId),
            reducedMotion: state.motionLab.simulateReduced,
          },
        );
        curveDir *= -1;
      };

      const curveSel = root.querySelector<KSelect>('#motion-curve-select');
      curveSel?.addEventListener('change', () => {
        const nextId = (curveSel.value as WindowsEasingId) || 'fast-out-slow-in';
        if (!(nextId in WINDOWS_EASINGS)) return;
        state.motionLab.curveId = nextId;
        const svgHost = root.querySelector('#motion-curve-svg-host');
        if (svgHost) svgHost.innerHTML = buildBezierSvg(nextId);
        const cssEl = root.querySelector('#motion-curve-css');
        if (cssEl) cssEl.textContent = windowsEasing(nextId);
        const titleEl = root.querySelector('#motion-curve-title');
        if (titleEl) titleEl.textContent = MOTION_CURVE_META[nextId].label;
        const descEl = root.querySelector('#motion-curve-desc');
        if (descEl) descEl.textContent = MOTION_CURVE_META[nextId].desc;
        playCurvePreview();
      });

      root.querySelector<KSlider>('#motion-curve-dur')?.addEventListener('input', (e) => {
        state.motionLab.curveDuration = (e.currentTarget as KSlider).value;
      });
      root.querySelector('#btn-curve-play')?.addEventListener('click', playCurvePreview);

      // 3. WAAPI Presets
      const cards = root.querySelectorAll<HTMLElement>('#motion-cards k-surface');
      const presetOpts = (i: number) => ({
        duration: state.motionLab.presetDuration,
        delay: i * state.motionLab.staggerMs,
        reducedMotion: state.motionLab.simulateReduced,
      });

      root
        .querySelector<KSegmentedControl>('#motion-preset-dur')
        ?.addEventListener('k-change', (e) => {
          state.motionLab.presetDuration =
            ((e.currentTarget as KSegmentedControl).value as MotionDuration) || 'normal';
        });
      root.querySelector<KSlider>('#motion-stagger-slider')?.addEventListener('input', (e) => {
        state.motionLab.staggerMs = (e.currentTarget as KSlider).value;
      });

      root.querySelector('#btn-fade-in')?.addEventListener('click', () => {
        cards.forEach((el, i) => fadeIn(el, presetOpts(i)));
      });
      root.querySelector('#btn-fade-out')?.addEventListener('click', () => {
        cards.forEach((el, i) => fadeOut(el, presetOpts(i)));
      });
      root.querySelector('#btn-scale-in')?.addEventListener('click', () => {
        cards.forEach((el, i) => scaleIn(el, presetOpts(i)));
      });
      root.querySelector('#btn-scale-out')?.addEventListener('click', () => {
        cards.forEach((el, i) => scaleOut(el, presetOpts(i)));
      });
      root.querySelector('#btn-slide-in')?.addEventListener('click', () => {
        cards.forEach((el, i) => slideIn(el, { y: 16 }, presetOpts(i)));
      });
      root.querySelector('#btn-slide-out')?.addEventListener('click', () => {
        cards.forEach((el, i) => slideOut(el, { y: 16 }, presetOpts(i)));
      });

      // 4. Slot Interruption Sandbox
      let slotTargetRight = false;
      let slotFires = 0;
      let slotCancels = 0;
      let slotInFlight = false;
      const slotPuck = root.querySelector<HTMLElement>('#motion-slot-puck');
      const slotTrack = root.querySelector<HTMLElement>('#motion-slot-track');
      const slotStatus = root.querySelector('#motion-slot-status');
      const slotFiresEl = root.querySelector('#motion-slot-fires');
      const slotCancelsEl = root.querySelector('#motion-slot-cancels');

      root.querySelector('#btn-slot-toggle')?.addEventListener('click', () => {
        if (!slotPuck || !slotTrack) return;
        const wasInFlight = slotInFlight;
        if (wasInFlight) slotCancels += 1;
        slotFires += 1;
        slotTargetRight = !slotTargetRight;
        slotInFlight = true;

        const maxX = Math.max(0, slotTrack.clientWidth - slotPuck.offsetWidth - 18);
        const currentMatrix = new DOMMatrixReadOnly(getComputedStyle(slotPuck).transform);
        const currentX = Number.isFinite(currentMatrix.m41) ? currentMatrix.m41 : 0;
        const destX = slotTargetRight ? maxX : 0;

        const currentFire = slotFires;
        if (slotFiresEl) slotFiresEl.textContent = `触发: ${slotFires}`;
        if (slotCancelsEl) slotCancelsEl.textContent = `已拦截打断: ${slotCancels}`;
        if (slotStatus) {
          slotStatus.textContent = wasInFlight
            ? `状态：已自动 cancel() 上一条动画，平滑折返至 ${slotTargetRight ? '右侧' : '左侧'}`
            : `状态：正在运行 id='slot-demo' → ${slotTargetRight ? '右侧' : '左侧'}`;
        }

        const handle = animate(
          slotPuck,
          [
            { transform: `translate3d(${currentX.toFixed(1)}px, 0, 0)` },
            { transform: `translate3d(${destX.toFixed(1)}px, 0, 0)` },
          ],
          {
            id: 'slot-demo',
            duration: 700,
            easing: 'decelerate',
            reducedMotion: state.motionLab.simulateReduced,
          },
        );
        void handle.finished.then(() => {
          if (currentFire === slotFires) {
            slotInFlight = false;
            if (slotStatus) {
              slotStatus.textContent = `状态：已稳定落位至${slotTargetRight ? '右侧' : '左侧'}（无残留动画）`;
            }
          }
        });
      });

      // 5. Reduced Motion Switch
      root.querySelector<KSwitch>('#motion-reduced-sw')?.addEventListener('change', (e) => {
        state.motionLab.simulateReduced = (e.currentTarget as KSwitch).checked;
        renderPage(false);
      });

      // 6. Motion Tokens Table
      const tbl = root.querySelector<KTable<TokenRow>>('#motion-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Default Value' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = motionTokens;
      }
    },
  };
}

const TYPE_PRESETS: Record<typeof state.typePreset, string> = {
  bilingual: 'Build interfaces with structure. 构建有结构的现代界面。',
  english: 'Build interfaces with structure. Optical rhythm on a 4px grid.',
  chinese: '以结构构建现代界面，在亚克力与高密度数据中保持清晰可读。',
  telemetry: '0123456789 · 99.98% · 12,840.50 ms · #2A52D9',
};

function detectPlatformFont(): { os: string; sans: string; mono: string } {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/Mac|iPhone|iPad/.test(ua)) {
    return { os: 'macOS / iOS', sans: 'SF Pro + PingFang SC', mono: 'SF Mono' };
  }
  if (/Windows/.test(ua)) {
    return { os: 'Windows', sans: 'Segoe UI Variable + Microsoft YaHei UI', mono: 'Cascadia Code' };
  }
  if (/Android/.test(ua)) {
    return { os: 'Android', sans: 'Roboto + Noto Sans CJK', mono: 'Roboto Mono' };
  }
  return { os: 'Linux / Web', sans: 'System UI + Sans-Serif', mono: 'UI Monospace' };
}

function renderTypographyPage(): PageOutput {
  const platformFont = detectPlatformFont();
  const typeTokens = KERNO_TOKENS.filter((t) => t.category === 'Typography');
  const quickstartCode = `<!-- Productive (默认高密度 UI 轨) -->
<k-text variant="heading-lg" balance>Build interfaces with structure.</k-text>
<k-text variant="body-md" tone="secondary" measure="normal">
  基于 4px 基线栅格与 CJK 行高自适应的语义排版系统。
</k-text>

<!-- Expressive (表现力大字轨 · 零 JS 运行时切换) -->
<section data-k-type-mode="expressive">
  <k-text variant="display">Kerno Typography</k-text>
</section>

<!-- Surface-Aware (Acrylic 磨砂玻璃自动可读性补偿) -->
<k-surface acrylic>
  <k-text variant="body-sm" tone="tertiary" surface="acrylic">自动提升字重与对比度</k-text>
</k-surface>`;

  return {
    toc: [
      { id: 'type-stacks', label: 'Font Stacks' },
      { id: 'type-ramp', label: 'Interactive Type Ramp' },
      { id: 'type-acrylic', label: 'Acrylic Legibility Lab' },
      { id: 'type-telemetry', label: 'Numeric & Code' },
      { id: 'type-guidelines', label: 'Styling & A11y' },
      { id: 'type-tokens', label: 'Tokens & <k-text>' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">Kerno Typography Standard</k-badge>
            <k-badge variant="neutral">4px Baseline Grid</k-badge>
            <k-badge variant="neutral">Productive × Expressive</k-badge>
          </div>
          <h1 class="page-h1">Typography</h1>
          <p class="page-lead">
            借鉴 Fluent 2 原生字体与无障碍底线、IBM Carbon 双轨字阶与现代 CSS 光学排版能力，Kerno 建立了一套面向高密度应用与亚克力材质的语义排版标准，并由零依赖原语 <code class="inline-code">&lt;k-text&gt;</code> 直接承载。
          </p>
        </section>

        <section id="type-stacks" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Native-first font stacks</h2>
            <k-badge variant="accent">当前命中：${platformFont.os} · ${platformFont.sans}</k-badge>
          </div>
          <p class="sec-body">
            零网络字体阻塞，优先调用操作系统光学变体字体（Windows Segoe UI Variable Display/Text、macOS SF Pro、中文 PingFang SC / 微软雅黑 UI），实现首屏即清晰。
          </p>
          <div class="type-font-grid">
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="neutral">--k-font-family-sans</k-badge>
              <div class="type-specimen-glyph" style="font-family:var(--k-font-family-sans)">Aa 永</div>
              <div class="surface-card-title">UI &amp; Body Sans</div>
              <p class="surface-card-desc">通用正文与控件字体栈，兼顾西文几何比例与中文高密度清晰度。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">--k-font-family-display</k-badge>
              <div class="type-specimen-glyph" style="font-family:var(--k-font-family-display)">Aa 构</div>
              <div class="surface-card-title">Optical Display</div>
              <p class="surface-card-desc">大字号标题与 Hero 专用光学显示栈，自动配合负字距收紧轮廓。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="neutral">--k-font-family-mono</k-badge>
              <div class="type-specimen-glyph" style="font-family:var(--k-font-family-mono)">01 {}</div>
              <div class="surface-card-title">Technical Mono</div>
              <p class="surface-card-desc">代码、Token 变量名与 <code class="inline-code">&lt;k-kbd&gt;</code> 按键，当前：${platformFont.mono}。</p>
            </k-surface>
          </div>
        </section>

        <section id="type-ramp" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Interactive Type Ramp Studio</h2>
            <k-button variant="subtle" size="sm" data-component="text">查看 &lt;k-text&gt; 组件文档 →</k-button>
          </div>
          <p class="sec-body">
            全部行高严格对齐 4px 栅格。切换 <strong>Productive / Expressive</strong> 双轨体验零运行时 <code class="inline-code">data-k-type-mode</code> 流体缩放，或开启 4px 基线栅格叠层检验节奏。
          </p>

          <div class="type-studio-controls">
            <k-input id="type-preview-input" value="${escapeHtml(state.typePreview)}" clearable placeholder="输入实时预览文案..."></k-input>
            <div class="toolbar-row">
              <k-segmented-control id="type-mode-seg" value="${state.typeMode}" size="sm" variant="accent">
                <k-option value="productive">Productive（生产力轨）</k-option>
                <k-option value="expressive">Expressive（表现力轨）</k-option>
              </k-segmented-control>
              <k-segmented-control id="type-preset-seg" value="${state.typePreset}" size="sm">
                <k-option value="bilingual">中英混排</k-option>
                <k-option value="english">English</k-option>
                <k-option value="chinese">纯中文</k-option>
                <k-option value="telemetry">数字遥测</k-option>
              </k-segmented-control>
            </div>
            <div class="toolbar-row">
              <k-segmented-control id="type-weight-seg" value="${state.typeWeight}" size="sm">
                <k-option value="">Default Weight</k-option>
                <k-option value="strong">Strong (600)</k-option>
                <k-option value="stronger">Stronger (700)</k-option>
              </k-segmented-control>
              <k-switch id="type-grid-switch" ${state.typeShowGrid ? 'checked' : ''}>4px 基线栅格叠层</k-switch>
            </div>
          </div>

          <div id="type-ramp-scope" class="type-ramp-list" ${state.typeMode === 'expressive' ? 'data-k-type-mode="expressive"' : ''}>
            ${KERNO_TYPE_RAMP.map((item) => {
              const spec =
                state.typeMode === 'expressive' ? item.expressiveSpec : item.productiveSpec;
              const snippet = `<k-text variant="${item.variant}"${state.typeWeight ? ` weight="${state.typeWeight}"` : ''}>${state.typePreview || item.label}</k-text>`;
              return `
              <k-surface shape="rounded" radius="6" elevation="1" reveal class="type-ramp-card">
                <div class="type-ramp-meta">
                  <div class="btn-group" style="align-items:center">
                    <k-badge variant="${item.variant === 'body-md' || item.variant === 'display' ? 'accent' : 'neutral'}">${item.label}</k-badge>
                    <span class="mono">${item.tokenPrefix}</span>
                    <span class="mono">${spec} · track ${item.tracking}</span>
                  </div>
                  <div class="btn-group" style="align-items:center">
                    <span>${item.usage}</span>
                    <k-copy-button value="${escapeHtml(snippet)}" size="sm"></k-copy-button>
                  </div>
                </div>
                <div class="type-ramp-sample-wrap ${state.typeShowGrid ? 'show-grid' : ''}">
                  <k-text
                    class="type-sample-el"
                    variant="${item.variant}"
                    ${state.typeWeight ? `weight="${state.typeWeight}"` : ''}
                    truncate="1"
                  >${escapeHtml(state.typePreview || 'Build interfaces with structure.')}</k-text>
                </div>
              </k-surface>`;
            }).join('')}
          </div>
        </section>

        <section id="type-acrylic" class="sec-block">
          <h2 class="sec-h2">Surface-aware typography (Acrylic Legibility Lab)</h2>
          <p class="sec-body">
            当小号或次级文本位于 <code class="inline-code">&lt;k-surface acrylic&gt;</code> 磨砂玻璃上方时，彩色背景穿透会稀释细字重。为 <code class="inline-code">&lt;k-text&gt;</code> 设置 <code class="inline-code">surface="acrylic"</code> 后，系统自动将小号字重提升至 500、将 <code class="inline-code">tertiary</code> 提权为 <code class="inline-code">secondary</code> 并施加微光晕补偿。
          </p>
          <div class="type-acrylic-stage">
            <div class="type-acrylic-canvas">
              <div class="acrylic-orb-1"></div>
              <div class="acrylic-orb-2"></div>
              <k-surface
                class="type-acrylic-pane"
                shape="chamfer"
                radius="12"
                elevation="3"
                acrylic
                style="z-index:2;--k-surface-padding:18px;--k-surface-acrylic-blur:${state.typeAcrylicBlur}px"
              >
                <k-badge variant="neutral">surface="solid"（未补偿）</k-badge>
                <k-text variant="heading-sm" style="margin-top:10px">Acrylic Panel Title</k-text>
                <k-text variant="body-sm" tone="tertiary" style="margin-top:6px">
                  未开启材质补偿时，13px 常规字重搭配 tertiary 语义色在复杂高饱和背景上更容易发虚。
                </k-text>
              </k-surface>
              <k-surface
                class="type-acrylic-pane"
                shape="chamfer"
                radius="12"
                elevation="3"
                acrylic
                style="z-index:2;--k-surface-padding:18px;--k-surface-acrylic-blur:${state.typeAcrylicBlur}px"
              >
                <k-badge variant="accent">surface="acrylic"（自动补偿）</k-badge>
                <k-text variant="heading-sm" surface="acrylic" style="margin-top:10px">Acrylic Panel Title</k-text>
                <k-text variant="body-sm" tone="tertiary" surface="acrylic" style="margin-top:6px">
                  开启 surface="acrylic" 后自动提升小号字重至 Medium 并强化前景层级，保持 WCAG AA 可读性。
                </k-text>
              </k-surface>
            </div>
            <div class="lab-controls" style="border:none;border-radius:0;border-top:1px solid var(--k-color-stroke-default)">
              <k-slider id="type-acrylic-blur" label="Backdrop Blur 模糊半径" min="4" max="36" value="${state.typeAcrylicBlur}" unit="px" show-value></k-slider>
            </div>
          </div>
        </section>

        <section id="type-telemetry" class="sec-block">
          <h2 class="sec-h2">Numeric &amp; code telemetry</h2>
          <p class="sec-body">
            数据表格、实时性能监控与金额列必须使用 <code class="inline-code">&lt;k-text variant="data" tabular&gt;</code>，启用 <code class="inline-code">tabular-nums lining-nums slashed-zero</code> 彻底消除动态数字跳动。
          </p>
          <div class="type-telemetry-grid">
            <k-surface shape="rounded" radius="8" elevation="1" class="surface-card">
              <k-badge variant="neutral">Proportional（普通比例数字）</k-badge>
              <div id="type-counter-prop" class="type-counter-readout" style="font-variant-numeric:proportional-nums">12,480.12 ms</div>
              <k-text variant="body-sm" tone="secondary">数字 1 与 8 宽度不同，高频刷新时右侧单位会持续左右抖动。</k-text>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">&lt;k-text variant="data" tabular&gt;</k-badge>
              <div class="type-counter-readout">
                <k-text id="type-counter-tab" variant="data" tabular>12,480.12 ms</k-text>
              </div>
              <k-text variant="body-sm" tone="secondary">所有数字严格等宽，小数点与单位零抖动，纵向扫描齐整。</k-text>
            </k-surface>
          </div>
        </section>

        <section id="type-guidelines" class="sec-block">
          <h2 class="sec-h2">Styling, CJK &amp; accessibility guidelines</h2>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Do</div>
              <ul class="do-dont-list">
                <li>英文标题与控件标签统一使用 <strong>Sentence case</strong>，保留清晰的词形轮廓。</li>
                <li>长文段落配合 <code class="inline-code">measure="normal"</code>（65ch / 约 36 汉字）控制最佳行长。</li>
                <li>中文与日文页面自动激活 <code class="inline-code">:lang(zh)</code> 行高补偿与 <code class="inline-code">text-autospace</code> 混排留白。</li>
                <li>确保标准文本对比度 ≥ 4.5:1、大号标题 ≥ 3:1，全部字号基于 <code class="inline-code">rem</code> 支持 200% 缩放。</li>
              </ul>
            </div>
            <div class="dont-card">
              <div class="do-dont-title">✕ Don't</div>
              <ul class="do-dont-list">
                <li>不要使用全大写（ALL CAPS）正文或按钮文案来强行制造视觉层级。</li>
                <li>不要对多行正文段落使用居中或右对齐（RTL 语言除外），保持 <code class="inline-code">text-align: start</code>。</li>
                <li>不要在表格数值列混用比例字体，避免数字错位难以比较大小。</li>
                <li>不要用普通 <code class="inline-code">&lt;div&gt;</code> 替代语义标题层级，可直接在 <code class="inline-code">&lt;k-text&gt;</code> 上叠加 <code class="inline-code">role="heading" aria-level</code>。</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="type-tokens" class="sec-block">
          <h2 class="sec-h2">Semantic tokens &amp; &lt;k-text&gt; quickstart</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">HTML · @kerno/primitives</span>
              <k-copy-button value="${escapeHtml(quickstartCode)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(quickstartCode, 'html')}</code></pre>
          </div>
          <k-table id="type-tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      const inp = root.querySelector<KInput>('#type-preview-input');
      inp?.addEventListener('input', () => {
        state.typePreview = inp.value;
        root.querySelectorAll('.type-sample-el').forEach((el) => {
          el.textContent = state.typePreview || 'Build interfaces with structure.';
        });
      });
      inp?.addEventListener('k-clear', () => {
        state.typePreview = '';
        root.querySelectorAll('.type-sample-el').forEach((el) => {
          el.textContent = 'Build interfaces with structure.';
        });
      });

      root.querySelector<KSegmentedControl>('#type-mode-seg')?.addEventListener('k-change', (e) => {
        state.typeMode =
          ((e.currentTarget as KSegmentedControl).value as 'productive' | 'expressive') ||
          'productive';
        renderPage(false);
      });

      root
        .querySelector<KSegmentedControl>('#type-preset-seg')
        ?.addEventListener('k-change', (e) => {
          const preset =
            ((e.currentTarget as KSegmentedControl).value as typeof state.typePreset) ||
            'bilingual';
          state.typePreset = preset;
          state.typePreview = TYPE_PRESETS[preset];
          renderPage(false);
        });

      root
        .querySelector<KSegmentedControl>('#type-weight-seg')
        ?.addEventListener('k-change', (e) => {
          state.typeWeight =
            ((e.currentTarget as KSegmentedControl).value as '' | 'strong' | 'stronger') || '';
          renderPage(false);
        });

      root.querySelector<KSwitch>('#type-grid-switch')?.addEventListener('change', (e) => {
        state.typeShowGrid = (e.currentTarget as KSwitch).checked;
        root.querySelectorAll('.type-ramp-sample-wrap').forEach((wrap) => {
          wrap.classList.toggle('show-grid', state.typeShowGrid);
        });
      });

      root.querySelector<KSlider>('#type-acrylic-blur')?.addEventListener('input', (e) => {
        state.typeAcrylicBlur = (e.currentTarget as KSlider).value;
        root.querySelectorAll<HTMLElement>('.type-acrylic-pane').forEach((pane) => {
          pane.style.setProperty('--k-surface-acrylic-blur', `${state.typeAcrylicBlur}px`);
        });
      });

      const tbl = root.querySelector<KTable<TokenRow>>('#type-tokens-table');
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Value' },
          { key: 'desc', title: 'Description' },
        ];
        tbl.data = typeTokens;
      }

      const propEl = root.querySelector('#type-counter-prop');
      const tabEl = root.querySelector('#type-counter-tab');
      let tick = 12480.12;
      const timer = window.setInterval(() => {
        tick += 17.39;
        if (tick > 99999) tick = 10000.01;
        const formatted = `${tick.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ms`;
        if (propEl) propEl.textContent = formatted;
        if (tabEl) tabEl.textContent = formatted;
      }, 140);
      disposePageEffects = () => window.clearInterval(timer);
    },
  };
}

function renderGetStartedPage(): PageOutput {
  const fw = FRAMEWORK_SNIPPETS[state.platform];
  const cmd = 'pnpm add @kerno/tokens @kerno/effects @kerno/primitives @kerno/components';
  const treeShakeCode = `// 方式 A：全量注册（适合后台系统与快速原型）
import '@kerno/tokens/tokens.css';
import '@kerno/tokens/base.css';
import '@kerno/effects/define';
import '@kerno/primitives/define';
import '@kerno/components/define';

// 方式 B：无副作用类导出 + 手动按需注册（极致 Tree-shaking）
import { KButton } from '@kerno/primitives';
import { KSurface } from '@kerno/effects';

if (!customElements.get('k-surface')) customElements.define('k-surface', KSurface);
if (!customElements.get('k-button')) customElements.define('k-button', KButton);`;

  const themeCode = `import { applyTheme, createTheme, darkTheme } from '@kerno/tokens';

// 1. 切换全局明暗或跟随系统
applyTheme('auto'); // 'light' | 'dark' | 'auto'

// 2. 派生自定义品牌主题并局部挂载到任意容器
const brandDark = createTheme({
  name: 'brand-dark',
  base: darkTheme,
  tokens: { color: { accent: { default: '#1f8457', hover: '#2ba16b' } } },
});
applyTheme(brandDark, document.querySelector('#studio-root')!);`;

  return {
    toc: [
      { id: 'gs-install', label: 'Install Packages' },
      { id: 'gs-usage', label: 'Framework Usage' },
      { id: 'gs-import-modes', label: 'Full vs On-Demand' },
      { id: 'gs-theming', label: 'Theme & Scoped Setup' },
    ],
    html: `
      <article class="page-article">
        <section>
          <div class="page-eyebrow">
            <k-badge variant="accent">Zero Runtime Deps</k-badge>
            <k-badge variant="neutral">Side-Effect Free Exports</k-badge>
            <k-badge variant="neutral">Framework Agnostic</k-badge>
          </div>
          <h1 class="page-h1">Get started</h1>
          <p class="page-lead">
            Kerno 采用「无副作用类导出」与「按需 <code class="inline-code">/define</code> 注册」分离的模块体系：你可以在 1 分钟内整套引入，也可以只消费单个 <code class="inline-code">@kerno/tokens</code> 或 <code class="inline-code">@kerno/effects</code>。
          </p>
        </section>

        <section id="gs-install" class="sec-block">
          <h2 class="sec-h2">1. 安装依赖包</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono" style="font-size:12.5px">${cmd}</span>
              <k-copy-button value="${cmd}" size="sm"></k-copy-button>
            </div>
          </div>
          <div class="three-col">
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">核心必选</k-badge>
              <div class="surface-card-title mono" style="margin-top:8px">@kerno/tokens</div>
              <p class="surface-card-desc">明暗主题 CSS 变量、字体栈与 <code class="inline-code">applyTheme()</code> 运行时。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="accent">视觉差异化</k-badge>
              <div class="surface-card-title mono" style="margin-top:8px">@kerno/effects</div>
              <p class="surface-card-desc"><code class="inline-code">&lt;k-surface&gt;</code> 异形/亚克力/光照/按压与 Motion WAAPI。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="8" elevation="1" reveal class="surface-card">
              <k-badge variant="neutral">按需扩展</k-badge>
              <div class="surface-card-title mono" style="margin-top:8px">@kerno/primitives · components</div>
              <p class="surface-card-desc">20 个原语控件 + 44 个复合组件，业务包可按场景引入。</p>
            </k-surface>
          </div>
        </section>

        <section id="gs-usage" class="sec-block">
          <h2 class="sec-h2">2. 在 ${fw.label} 中接入</h2>
          <div class="code-box">
            <div class="code-bar">
              <k-segmented-control id="gs-fw-seg" value="${state.platform}" size="sm" variant="surface">
                <k-option value="web">Web Components</k-option>
                <k-option value="react">React</k-option>
                <k-option value="vue">Vue 3</k-option>
                <k-option value="svelte">Svelte</k-option>
              </k-segmented-control>
              <k-copy-button value="${escapeHtml(fw.code)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(fw.code, 'auto')}</code></pre>
          </div>
        </section>

        <section id="gs-import-modes" class="sec-block">
          <h2 class="sec-h2">3. 全量注册 vs 按需 Tree-shaking</h2>
          <p class="sec-body">
            主入口仅导出类与类型（<code class="inline-code">sideEffects: false</code>），不会自动执行 <code class="inline-code">customElements.define()</code>；需要自动注册时导入对应子包的 <code class="inline-code">/define</code> 入口即可。
          </p>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">TypeScript · Register Modes</span>
              <k-copy-button value="${escapeHtml(treeShakeCode)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(treeShakeCode, 'ts')}</code></pre>
          </div>
        </section>

        <section id="gs-theming" class="sec-block">
          <h2 class="sec-h2">4. 主题初始化与局部嵌套</h2>
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">TypeScript · @kerno/tokens</span>
              <k-copy-button value="${escapeHtml(themeCode)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code>${highlightCode(themeCode, 'ts')}</code></pre>
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const seg = root.querySelector<KSegmentedControl>('#gs-fw-seg');
      seg?.addEventListener('k-change', () => {
        state.platform = (seg.value as PlatformId) || 'web';
        renderSidebarNavs();
        renderPage(false);
      });
    },
  };
}

function renderWebTokensPage(): PageOutput {
  return {
    toc: [{ id: 'tokens-table-sec', label: 'Token Explorer' }],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Web tokens</h1>
          <p class="page-lead">
            使用真实的 <code class="inline-code">&lt;k-table&gt;</code> 与 <code class="inline-code">&lt;k-input&gt;</code> 实时筛选和排序 Kerno 语义 CSS Custom Properties。
          </p>
        </section>

        <section id="tokens-table-sec" class="sec-block">
          <div class="toolbar-row">
            <k-segmented-control id="token-cat-seg" value="${state.tokenCategory}" size="sm">
              <k-option value="All">All</k-option>
              <k-option value="Color">Color</k-option>
              <k-option value="Surface">Surface</k-option>
              <k-option value="Elevation">Elevation</k-option>
              <k-option value="Shape">Shape</k-option>
              <k-option value="Motion">Motion</k-option>
              <k-option value="Spacing">Spacing</k-option>
              <k-option value="Typography">Typography</k-option>
            </k-segmented-control>
            <k-input id="token-filter-input" value="${escapeHtml(state.tokenFilter)}" clearable placeholder="搜索 --k-* 令牌..." style="width:220px"></k-input>
          </div>
          <k-table id="tokens-table" striped></k-table>
        </section>
      </article>
    `,
    mount: (root) => {
      const tbl = root.querySelector<KTable<TokenRow>>('#tokens-table');
      const syncTable = (): void => {
        if (!tbl) return;
        const rows =
          state.tokenCategory === 'All'
            ? KERNO_TOKENS
            : KERNO_TOKENS.filter((t) => t.category === state.tokenCategory);
        tbl.data = rows;
        tbl.filter = state.tokenFilter;
      };
      if (tbl) {
        tbl.columns = [
          { key: 'name', title: 'CSS Variable', sortable: true },
          { key: 'light', title: 'Light Value' },
          { key: 'dark', title: 'Dark Value' },
          { key: 'desc', title: 'Description' },
        ];
        syncTable();
      }
      const seg = root.querySelector<KSegmentedControl>('#token-cat-seg');
      seg?.addEventListener('k-change', () => {
        state.tokenCategory = seg.value || 'All';
        syncTable();
      });
      const inp = root.querySelector<KInput>('#token-filter-input');
      inp?.addEventListener('input', () => {
        state.tokenFilter = inp.value;
        syncTable();
      });
      inp?.addEventListener('k-clear', () => {
        state.tokenFilter = '';
        syncTable();
      });
    },
  };
}

function renderComponentsPage(): PageOutput {
  const q = state.compSearch.trim().toLowerCase();
  const list = KERNO_COMPONENTS.filter((c) => {
    const fOk =
      state.compFilter === 'All' ||
      (state.compFilter === 'Form' ? c.form : c.pkg === state.compFilter);
    const qOk = !q || c.tag.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
    return fOk && qOk;
  });

  return {
    toc: [
      { id: 'comp-wb', label: 'Live Workbench' },
      { id: 'comp-list', label: `All ${KERNO_COMPONENTS.length} Elements` },
    ],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Components</h1>
          <p class="page-lead">
            覆盖 20 个 <code class="inline-code">@kerno/primitives</code>、1 个核心 <code class="inline-code">&lt;k-surface&gt;</code> 与 44 个 <code class="inline-code">@kerno/components</code> 复合业务组件。以下工作台全部由真实 Kerno 组件驱动。
          </p>
        </section>

        <section id="comp-wb" class="sec-block">
          <k-surface shape="rounded" radius="8" elevation="1" style="--k-surface-padding:20px;--k-surface-bg:var(--k-color-bg-layer-alt)">
            <div class="toolbar-row" style="margin-bottom:16px">
              <div>
                <div class="sub-h3" style="margin:0">Live Component Workbench</div>
                <div class="sub-body" style="font-size:12.5px">直接交互真实的 Kerno Web Components</div>
              </div>
              <k-segmented-control id="wb-shape-seg" value="${state.wbShape}" size="sm">
                <k-option value="rounded">Rounded</k-option>
                <k-option value="chamfer">Chamfer</k-option>
                <k-option value="notch">Notch</k-option>
              </k-segmented-control>
            </div>

            <div class="two-col" style="margin-bottom:14px">
              <k-surface shape="rounded" radius="6" elevation="1" class="surface-card">
                <div class="mono-muted" style="font-size:11px;margin-bottom:10px">&lt;k-button&gt; · &lt;k-badge&gt;</div>
                <div class="btn-group" style="align-items:center">
                  <k-button id="wb-toast-btn" variant="accent" shape="${state.wbShape}">Accent Action</k-button>
                  <k-button id="wb-std-btn" variant="standard" shape="${state.wbShape}">Standard</k-button>
                  <k-badge variant="success" pill>Form-Associated</k-badge>
                </div>
              </k-surface>

              <k-surface shape="rounded" radius="6" elevation="1" class="surface-card">
                <div class="mono-muted" style="font-size:11px;margin-bottom:10px">&lt;k-switch&gt; · &lt;k-slider&gt;</div>
                <div style="display:flex;flex-direction:column;gap:10px">
                  <k-switch id="wb-switch" ${state.wbSwitch ? 'checked' : ''}>Acrylic Overlay Enabled</k-switch>
                  <k-slider id="wb-slider" value="${state.wbSlider}" min="0" max="100" unit="%" show-value></k-slider>
                </div>
              </k-surface>
            </div>

            <k-alert variant="info" shape="${state.wbShape}" title="<k-alert> InfoBar">
              所有组件均开放 CSS Custom Properties 与 ::part()，支持框架无关按需引入。
            </k-alert>
          </k-surface>
        </section>

        <section id="comp-list" class="sec-block">
          <div class="toolbar-row">
            <k-segmented-control id="comp-filter-seg" value="${state.compFilter}" size="sm">
              <k-option value="All">All</k-option>
              <k-option value="Primitives">Primitives</k-option>
              <k-option value="Components">Components</k-option>
              <k-option value="Effects">Effects</k-option>
              <k-option value="Marketing">Marketing</k-option>
              <k-option value="Health">Health</k-option>
              <k-option value="Form">Form</k-option>
            </k-segmented-control>
            <k-input id="comp-search-input" value="${escapeHtml(state.compSearch)}" clearable placeholder="搜索组件标签名..." style="width:220px"></k-input>
          </div>

          <div class="catalog-grid">
            ${list
              .map((c) => {
                const slug = c.tag.replace(/^<k-/, '').replace(/>$/, '');
                const hasDoc = DOC_MAP.has(slug);
                const attr = hasDoc
                  ? `data-component="${slug}"`
                  : `data-copy="${escapeHtml(c.tag)}" data-label="${escapeHtml(c.tag)}"`;
                return `
              <k-surface shape="rounded" radius="6" elevation="1" reveal class="surface-card" ${attr} style="cursor:pointer">
                <div class="toolbar-row" style="margin-bottom:6px">
                  <code class="mono" style="font-size:13px;font-weight:600;color:var(--k-color-accent-text)">${escapeHtml(c.tag)}</code>
                  <div class="btn-group">
                    ${c.form ? '<k-badge variant="success">Form</k-badge>' : ''}
                    <k-badge variant="neutral">${c.pkg}</k-badge>
                  </div>
                </div>
                <p class="surface-card-desc">${c.desc}</p>
                ${hasDoc ? '<div style="margin-top:10px;font-size:12px;color:var(--k-color-accent-text);font-weight:500">查看详细文档与交互示例 →</div>' : ''}
              </k-surface>`;
              })
              .join('')}
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      root.querySelector<KSegmentedControl>('#wb-shape-seg')?.addEventListener('k-change', (e) => {
        state.wbShape = ((e.currentTarget as KSegmentedControl).value as CornerKind) || 'chamfer';
        renderPage(false);
      });
      root.querySelector('#wb-toast-btn')?.addEventListener('click', () => {
        toast.success(`已触发 <k-button shape="${state.wbShape}" variant="accent">`, {
          placement: 'top-end',
          acrylic: state.wbSwitch,
        });
      });
      root.querySelector('#wb-std-btn')?.addEventListener('click', () => {
        toast.info(`Standard 按钮已响应 (shape="${state.wbShape}")`, {
          placement: 'top-end',
          acrylic: state.wbSwitch,
        });
      });
      root.querySelector<KSwitch>('#wb-switch')?.addEventListener('change', (e) => {
        state.wbSwitch = (e.currentTarget as KSwitch).checked;
      });
      root.querySelector<KSlider>('#wb-slider')?.addEventListener('input', (e) => {
        state.wbSlider = (e.currentTarget as KSlider).value;
      });
      root
        .querySelector<KSegmentedControl>('#comp-filter-seg')
        ?.addEventListener('k-change', (e) => {
          state.compFilter = (e.currentTarget as KSegmentedControl).value || 'All';
          renderPage(false);
        });
      const search = root.querySelector<KInput>('#comp-search-input');
      search?.addEventListener('input', () => {
        state.compSearch = search.value;
        renderPage(false);
        const next = document.querySelector<KInput>('#comp-search-input');
        next?.focus();
      });
      search?.addEventListener('k-clear', () => {
        state.compSearch = '';
        renderPage(false);
      });
    },
  };
}

function renderComponentDetailPage(doc: ComponentDoc): PageOutput {
  const toc: Array<{ id: string; label: string }> = [
    { id: 'doc-live-stage', label: 'Interactive example' },
  ];
  if (doc.variantsHtml) toc.push({ id: 'doc-variants', label: 'Live options' });
  toc.push(
    { id: 'doc-usage', label: 'Usage guidelines' },
    { id: 'doc-api', label: 'API reference' },
    { id: 'doc-a11y', label: 'Accessibility' },
    { id: 'doc-resources', label: 'Resources' },
  );

  const installCmd = `pnpm add ${doc.pkg}`;
  const themeLabel = state.previewTheme === 'dark' ? 'Kerno Dark' : 'Kerno Light';

  return {
    toc,
    html: `
      <article class="page-article">
        <section>
          <div class="doc-meta-row">
            <k-badge variant="accent">${doc.pkg}</k-badge>
            <k-badge variant="neutral">${escapeHtml(doc.tag)}</k-badge>
            <k-badge variant="neutral">${doc.className}</k-badge>
            ${doc.formAssociated ? '<k-badge variant="success">Form-Associated</k-badge>' : ''}
          </div>
          <h1 class="page-h1">${doc.name}</h1>
          <p class="page-lead" style="color:var(--k-color-fg-default);font-weight:500;margin-bottom:14px">
            ${doc.summary}
          </p>
          <p class="sec-body">${doc.guidance}</p>
        </section>

        <section id="doc-live-stage" class="sec-block">
          <div id="doc-stage-card" class="doc-stage-card">
            <div class="doc-stage-top">
              <div>
                <span>Theme: </span>
                <button type="button" id="doc-stage-theme-toggle" class="doc-stage-theme-btn">
                  ${themeLabel} ▾
                </button>
              </div>
              <span class="mono" style="font-size:11.5px;opacity:0.75">${escapeHtml(doc.tag)}</span>
            </div>

            <div class="doc-stage-canvas">
              ${doc.previewHtml}
            </div>

            <div class="doc-stage-footer">
              <div style="display:flex;align-items:center;gap:8px">
                <button type="button" id="doc-code-toggle" class="doc-stage-link-btn">
                  ${state.showPreviewCode ? 'Hide code ▲' : 'Show code ▾'}
                </button>
                <k-copy-button value="${escapeHtml(doc.code)}" size="sm"></k-copy-button>
              </div>
              <button type="button" class="doc-stage-link-btn" data-page="components">
                All components ↗
              </button>
            </div>

            <div id="doc-stage-code" class="doc-stage-code" ${state.showPreviewCode ? '' : 'hidden'}>
              <pre class="code-pre"><code>${highlightCode(doc.code, 'auto')}</code></pre>
            </div>
          </div>
        </section>

        ${
          doc.variantsHtml
            ? `<section id="doc-variants" class="sec-block">
                <h2 class="sec-h2">Variants &amp; live options</h2>
                ${doc.variantsHtml}
              </section>`
            : ''
        }

        <section id="doc-usage" class="sec-block">
          <h2 class="sec-h2">Usage guidelines</h2>
          <div class="do-dont-grid">
            <div class="do-card">
              <div class="do-dont-title">✓ Do</div>
              <ul class="do-dont-list">
                ${doc.dos.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
            <div class="dont-card">
              <div class="do-dont-title">✕ Don't</div>
              <ul class="do-dont-list">
                ${doc.donts.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </section>

        <section id="doc-api" class="sec-block">
          <h2 class="sec-h2">API reference</h2>
          <h3 class="sub-h3">Properties &amp; Attributes</h3>
          <k-table id="doc-props-table" striped></k-table>
          ${
            doc.events?.length
              ? `<h3 class="sub-h3" style="margin-top:20px">Events</h3>
                 <k-table id="doc-events-table" striped></k-table>`
              : ''
          }
        </section>

        <section id="doc-a11y" class="sec-block">
          <h2 class="sec-h2">Accessibility</h2>
          <p class="sec-body">${doc.a11y.notes}</p>
          ${
            doc.a11y.keys.length
              ? `<div class="a11y-key-list">
                  ${doc.a11y.keys
                    .map(
                      ([key, desc]) => `
                    <div class="a11y-key-row">
                      <k-kbd>${escapeHtml(key)}</k-kbd>
                      <span>${escapeHtml(desc)}</span>
                    </div>`,
                    )
                    .join('')}
                </div>`
              : ''
          }
        </section>

        <section id="doc-resources" class="sec-block">
          <h2 class="sec-h2">Resources</h2>
          <div class="resources-grid">
            <button type="button" class="resource-card" data-copy="${escapeHtml(installCmd)}" data-label="${escapeHtml(installCmd)}">
              <div class="resource-card-top">
                <span class="resource-icon">PKG</span>
                <span style="font-size:13px;color:var(--k-color-fg-tertiary)">⎘</span>
              </div>
              <div>
                <div class="resource-title">${doc.pkg}</div>
                <div class="resource-sub">点击复制安装命令：<code class="mono">${installCmd}</code></div>
              </div>
            </button>

            <button type="button" class="resource-card" data-page="shapes">
              <div class="resource-card-top">
                <span class="resource-icon">FX</span>
                <span style="font-size:13px;color:var(--k-color-fg-tertiary)">↗</span>
              </div>
              <div>
                <div class="resource-title">Shape &amp; Surface Lab</div>
                <div class="resource-sub">交互式调试四形态几何、Acrylic 亚克力与 Reveal 光照。</div>
              </div>
            </button>

            ${
              doc.a11y.ariaUrl
                ? `<a class="resource-card" href="${doc.a11y.ariaUrl}" target="_blank" rel="noopener noreferrer">
                    <div class="resource-card-top">
                      <span class="resource-icon">W3C</span>
                      <span style="font-size:13px;color:var(--k-color-fg-tertiary)">↗</span>
                    </div>
                    <div>
                      <div class="resource-title">${escapeHtml(doc.a11y.ariaTitle ?? `${doc.name} pattern`)}</div>
                      <div class="resource-sub">查看 W3C WAI-ARIA Authoring Practices 键盘与角色规范。</div>
                    </div>
                  </a>`
                : `<button type="button" class="resource-card" data-page="web-tokens">
                    <div class="resource-card-top">
                      <span class="resource-icon">TOK</span>
                      <span style="font-size:13px;color:var(--k-color-fg-tertiary)">↗</span>
                    </div>
                    <div>
                      <div class="resource-title">Web Tokens Explorer</div>
                      <div class="resource-sub">检索全部 --k-* 语义 CSS 变量与明暗主题映射值。</div>
                    </div>
                  </button>`
            }
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const stageCard = root.querySelector<HTMLElement>('#doc-stage-card');
      const applyStageTheme = (): void => {
        if (!stageCard) return;
        disposePreviewTheme();
        disposePreviewTheme = applyTheme(state.previewTheme, stageCard);
      };
      applyStageTheme();

      const themeBtn = root.querySelector<HTMLButtonElement>('#doc-stage-theme-toggle');
      themeBtn?.addEventListener('click', () => {
        state.previewTheme = state.previewTheme === 'dark' ? 'light' : 'dark';
        themeBtn.textContent = `${state.previewTheme === 'dark' ? 'Kerno Dark' : 'Kerno Light'} ▾`;
        applyStageTheme();
      });

      const codeToggle = root.querySelector<HTMLButtonElement>('#doc-code-toggle');
      const codePanel = root.querySelector<HTMLElement>('#doc-stage-code');
      codeToggle?.addEventListener('click', () => {
        state.showPreviewCode = !state.showPreviewCode;
        if (codePanel) codePanel.hidden = !state.showPreviewCode;
        codeToggle.textContent = state.showPreviewCode ? 'Hide code ▲' : 'Show code ▾';
      });

      const propsTbl = root.querySelector<KTable<PropDoc>>('#doc-props-table');
      if (propsTbl) {
        propsTbl.columns = [
          { key: 'name', title: 'Property / Attribute', sortable: true },
          { key: 'type', title: 'Type' },
          { key: 'defaultVal', title: 'Default' },
          { key: 'desc', title: 'Description' },
        ];
        propsTbl.data = doc.props;
      }

      const eventsTbl = root.querySelector<KTable<EventDoc>>('#doc-events-table');
      if (eventsTbl && doc.events?.length) {
        eventsTbl.columns = [
          { key: 'name', title: 'Event', sortable: true },
          { key: 'detail', title: 'Detail' },
          { key: 'desc', title: 'Description' },
        ];
        eventsTbl.data = doc.events;
      }

      doc.mount?.(root);
    },
  };
}

/* ============================================================================
 * Router & Global Event Wiring
 * ============================================================================ */
function renderPage(scrollTop = true): void {
  const main = document.getElementById('main-content');
  const tocList = document.getElementById('toc-list');
  if (!main || !tocList) return;

  disposePreviewTheme();
  disposePreviewTheme = () => {};
  disposePageEffects();
  disposePageEffects = () => {};

  let out: PageOutput;
  let pageTitle = PAGE_TITLES[state.page];
  let fbPageVal: string = state.page;

  if (state.page === 'components' && state.componentSlug) {
    const doc = DOC_MAP.get(state.componentSlug);
    if (doc) {
      out = renderComponentDetailPage(doc);
      pageTitle = `${doc.name} (${doc.tag})`;
      fbPageVal = `components/${doc.slug}`;
    } else {
      state.componentSlug = null;
      out = renderComponentsPage();
    }
  } else {
    switch (state.page) {
      case 'color':
        out = renderColorPage();
        break;
      case 'elevation':
        out = renderElevationPage();
        break;
      case 'shapes':
        out = renderShapesPage();
        break;
      case 'surface':
        out = renderSurfacePage();
        break;
      case 'reveal':
        out = renderRevealPage();
        break;
      case 'motion':
        out = renderMotionPage();
        break;
      case 'typography':
        out = renderTypographyPage();
        break;
      case 'get-started':
        out = renderGetStartedPage();
        break;
      case 'web-tokens':
        out = renderWebTokensPage();
        break;
      case 'components':
        out = renderComponentsPage();
        break;
      case 'design-principles':
      default:
        out = renderDesignPrinciples();
        break;
    }
  }

  main.innerHTML = out.html;
  document.title = `${pageTitle} — Kerno Design System`;

  const fbPage = document.querySelector<KInput>('#fb-page');
  if (fbPage) fbPage.value = fbPageVal;

  tocList.innerHTML = out.toc
    .map(
      (item, i) =>
        `<a class="toc-link ${i === 0 ? 'active' : ''}" href="#${item.id}" data-toc="${item.id}">${item.label}</a>`,
    )
    .join('');

  syncSidebarActive();

  out.mount?.(main);
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigate(page: PageId): void {
  state.page = page;
  state.componentSlug = null;
  document.querySelector<KDrawer>('#mobile-drawer')?.close();
  renderPage(true);
}

function navigateToComponent(slug: string): void {
  if (!DOC_MAP.has(slug)) return;
  state.page = 'components';
  state.componentSlug = slug;
  document.querySelector<KDrawer>('#mobile-drawer')?.close();
  renderPage(true);
}

// Navigation Selection (Desktop <k-nav> inside <k-sidebar> & Mobile <k-nav> inside <k-drawer>)
const handleNavSelect = (event: Event): void => {
  const { value } = (event as CustomEvent<NavSelectDetail>).detail;
  if (value.startsWith('comp:')) {
    navigateToComponent(value.slice(5));
  } else if (value.startsWith('page:')) {
    navigate(value.slice(5) as PageId);
  }
};
document.querySelector('#desktop-nav')?.addEventListener('k-nav-select', handleNavSelect);
document.querySelector('#mobile-nav')?.addEventListener('k-nav-select', handleNavSelect);

// Global Click Delegation
document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  if (!target) return;

  const compEl = target.closest<HTMLElement>('[data-component]');
  if (compEl?.dataset.component) {
    navigateToComponent(compEl.dataset.component);
    return;
  }

  const pageEl = target.closest<HTMLElement>('[data-page]');
  if (pageEl?.dataset.page && pageEl.dataset.page in PAGE_TITLES) {
    navigate(pageEl.dataset.page as PageId);
    return;
  }

  const copyEl = target.closest<HTMLElement>('[data-copy]');
  if (copyEl?.dataset.copy) {
    copyText(copyEl.dataset.copy, copyEl.dataset.label);
  }
});

// Theme Switcher
document.querySelector<KSegmentedControl>('#theme-control')?.addEventListener('k-change', (e) => {
  const val = (e.currentTarget as KSegmentedControl).value as BuiltInThemeName;
  setTheme(val || 'light');
});

document.querySelector('#mobile-theme-btn')?.addEventListener('click', () => {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
});

// Mobile Drawer
document.querySelector('#mobile-menu-btn')?.addEventListener('click', () => {
  document.querySelector<KDrawer>('#mobile-drawer')?.show();
});

// Global Command Palette (<k-command>)
const siteCommand = document.querySelector<KCommand>('#site-command');
if (siteCommand) {
  const bizGroup = document.createElement('k-command-group');
  bizGroup.setAttribute('heading', 'Business Components');
  bizGroup.innerHTML = BUSINESS_COMPONENT_DOCS.map(
    (doc) =>
      `<k-command-item value="comp:${doc.slug}">${doc.name} (${escapeHtml(doc.tag)})</k-command-item>`,
  ).join('');
  siteCommand.appendChild(bizGroup);

  const compGroup = document.createElement('k-command-group');
  compGroup.setAttribute('heading', 'Foundation Components');
  compGroup.innerHTML = ALL_COMPONENT_DOCS.map(
    (doc) =>
      `<k-command-item value="comp:${doc.slug}">${doc.name} (${escapeHtml(doc.tag)})</k-command-item>`,
  ).join('');
  siteCommand.appendChild(compGroup);
}
document.querySelector('#sidebar-search-btn')?.addEventListener('click', () => siteCommand?.show());
document.querySelector('#mobile-search-btn')?.addEventListener('click', () => siteCommand?.show());

document.addEventListener('keydown', (e) => {
  const activeTag = document.activeElement?.tagName ?? '';
  const typing =
    activeTag === 'INPUT' ||
    activeTag === 'TEXTAREA' ||
    activeTag === 'K-INPUT' ||
    activeTag === 'K-TEXTAREA';
  if (e.key === '/' && !typing) {
    e.preventDefault();
    siteCommand?.show();
  }
});

siteCommand?.addEventListener('k-command-select', (e) => {
  const { value } = (e as CustomEvent<{ value: string }>).detail;
  if (value.startsWith('comp:')) {
    navigateToComponent(value.slice(5));
  } else if (value.startsWith('page:')) {
    navigate(value.slice(5) as PageId);
  } else if (value.startsWith('theme:')) {
    setTheme(value.slice(6) as BuiltInThemeName);
    toast.info(`已切换主题：${value.slice(6)}`, { placement: 'top-end', acrylic: true });
  }
});

// Feedback Form (Real <k-form>)
const feedbackPanel = document.getElementById('feedback-panel');
document.querySelector('#toggle-feedback-btn')?.addEventListener('click', () => {
  if (feedbackPanel) feedbackPanel.hidden = !feedbackPanel.hidden;
});
document.querySelector('#cancel-feedback-btn')?.addEventListener('click', () => {
  if (feedbackPanel) feedbackPanel.hidden = true;
});
document.querySelector<KForm>('#feedback-form')?.addEventListener('k-submit', () => {
  if (feedbackPanel) feedbackPanel.hidden = true;
  toast.success('感谢你的反馈！已记录至 Kerno 设计系统建议池。', {
    placement: 'top-end',
    acrylic: true,
  });
});

// Right TOC Scroll Spy
window.addEventListener('scroll', () => {
  const links = document.querySelectorAll<HTMLAnchorElement>('#toc-list .toc-link');
  if (!links.length) return;
  let activeId = links[0]!.dataset.toc ?? '';
  links.forEach((link) => {
    const sec = document.getElementById(link.dataset.toc ?? '');
    if (sec && sec.getBoundingClientRect().top <= 140) {
      activeId = link.dataset.toc ?? activeId;
    }
  });
  links.forEach((link) => {
    link.classList.toggle('active', link.dataset.toc === activeId);
  });
});

// Boot
setTheme(state.theme);
renderSidebarNavs();
renderPage(false);

requestAnimationFrame(() => {
  document.documentElement.setAttribute('data-k-boot', 'ready');
});
