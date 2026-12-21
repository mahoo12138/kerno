import '@kerno/tokens/tokens.css';
import '@kerno/tokens/base.css';
import '@kerno/effects/define';
import '@kerno/primitives/define';
import '@kerno/components/define';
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
  fadeIn,
  scaleIn,
  slideIn,
  type CornerKind,
  type ElevationLevel,
  type KSurface,
} from '@kerno/effects';
import type { KInput, KSelect, KSlider, KSwitch } from '@kerno/primitives';
import { applyTheme, type BuiltInThemeName } from '@kerno/tokens';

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
  elevationShape: 'rounded' as CornerKind,
  shapeLab: {
    shape: 'chamfer' as CornerKind,
    radius: 14,
    elevation: 3 as ElevationLevel,
    acrylic: true,
    reveal: true,
    pressure: true,
  },
  acrylicLab: {
    blur: 24,
    tintOpacity: 0.56,
    reduced: false,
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
                64×64 程序化噪点赋予亚克力细腻磨砂质感；按压时的 3D 透视倾斜让每次交互反馈干脆利落。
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
                <p class="surface-card-desc">blur(24px) + 190% 饱和度提纯 + 64×64 程序化磨砂噪点。</p>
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

function renderColorPage(): PageOutput {
  return {
    toc: [
      { id: 'color-azure', label: 'Brand Azure' },
      { id: 'color-neutral', label: 'Architectural Neutral' },
      { id: 'color-status', label: 'Semantic Status' },
    ],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Color</h1>
          <p class="page-lead">
            Kerno 采用原始调色板（Primitives）→ 语义令牌（Semantic Tokens）双层体系。点击任意色卡即可复制色值。
          </p>
        </section>

        <section id="color-azure" class="sec-block">
          <h2 class="sec-h2">Brand Azure</h2>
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
          <h2 class="sec-h2">Semantic Status</h2>
          <div style="display:flex;flex-direction:column;gap:10px">
            <k-alert variant="info" title="Info · --k-color-status-info-*">使用 Azure 语义色表达信息引导与上下文提示。</k-alert>
            <k-alert variant="success" title="Success · --k-color-status-success-*">使用高对比度 Green 语义色确认操作成功。</k-alert>
            <k-alert variant="warning" title="Warning · --k-color-status-warning-*">使用 Amber 语义色提醒边界条件与注意事项。</k-alert>
            <k-alert variant="danger" title="Danger · --k-color-status-danger-*">使用 Red 语义色标识校验错误与破坏性风险。</k-alert>
          </div>
        </section>
      </article>
    `,
  };
}

function renderElevationPage(): PageOutput {
  const levels: Array<{ lv: ElevationLevel; title: string; use: string }> = [
    { lv: 0, title: 'Level 0 · Flush', use: '底布与嵌入式区域' },
    { lv: 1, title: 'Level 1 · Subtle', use: '静态卡片与信息面板' },
    { lv: 2, title: 'Level 2 · Rest', use: '可交互卡片与导航浮块' },
    { lv: 3, title: 'Level 3 · Flyout', use: 'Dropdown / Popover / Tooltip' },
    { lv: 4, title: 'Level 4 · Overlay', use: 'Drawer 与 Command 面板' },
    { lv: 5, title: 'Level 5 · Modal', use: 'Dialog 模态对话框' },
  ];

  return {
    toc: [{ id: 'elev-scale', label: 'Elevation 0–5' }],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Elevation</h1>
          <p class="page-lead">
            6 级空间深度（<code class="inline-code">elevation="0"</code> 至 <code class="inline-code">"5"</code>）。下方均为真实 <code class="inline-code">&lt;k-surface&gt;</code>，切换形态可实时对比 <code class="inline-code">box-shadow</code> 与异形 <code class="inline-code">drop-shadow</code>。
          </p>
        </section>

        <section id="elev-scale" class="sec-block">
          <div class="toolbar-row">
            <h2 class="sec-h2">Elevation Scale</h2>
            <k-segmented-control id="elev-shape-seg" value="${state.elevationShape}" size="sm">
              <k-option value="rounded">Rounded</k-option>
              <k-option value="chamfer">Chamfer</k-option>
              <k-option value="notch">Notch</k-option>
            </k-segmented-control>
          </div>

          <div class="three-col" style="padding:24px;border-radius:12px;background:var(--k-color-bg-canvas);border:1px solid var(--k-color-stroke-default)">
            ${levels
              .map(
                (item) => `
              <k-surface shape="${state.elevationShape}" radius="10" elevation="${item.lv}" reveal class="surface-card">
                <k-badge variant="accent">elevation="${item.lv}"</k-badge>
                <div class="surface-card-title" style="margin-top:10px">${item.title}</div>
                <p class="surface-card-desc">${item.use}</p>
              </k-surface>`,
              )
              .join('')}
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const seg = root.querySelector<KSegmentedControl>('#elev-shape-seg');
      seg?.addEventListener('k-change', () => {
        state.elevationShape = (seg.value as CornerKind) || 'rounded';
        renderPage(false);
      });
    },
  };
}

function renderShapesPage(): PageOutput {
  const s = state.shapeLab;
  const code = `<k-surface
  shape="${s.shape}"
  radius="${s.radius}"
  elevation="${s.elevation}"${s.acrylic ? '\n  acrylic' : ''}${s.reveal ? '\n  reveal' : ''}${s.pressure ? '\n  pressure' : ''}
>
  <!-- Your content -->
</k-surface>`;

  return {
    toc: [
      { id: 'shapes-lab', label: 'Parametric Shape Lab' },
      { id: 'shapes-code', label: 'Live Markup' },
    ],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Shapes</h1>
          <p class="page-lead">
            实时操控真实的 <code class="inline-code">&lt;k-surface&gt;</code> 参数化几何渲染引擎，组合 Rounded / Chamfer / Scallop / Notch 与全套视觉效果。
          </p>
        </section>

        <section id="shapes-lab" class="sec-block">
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

              <k-slider id="lab-radius" label="Radius 切角半径" min="0" max="28" value="${s.radius}" unit="px" show-value></k-slider>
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
                radius="${s.radius}"
                elevation="${s.elevation}"
                ${s.acrylic ? 'acrylic' : ''}
                ${s.reveal ? 'reveal' : ''}
                ${s.pressure ? 'pressure' : ''}
                style="width:280px;--k-surface-padding:22px"
              >
                <k-badge variant="accent">&lt;k-surface&gt;</k-badge>
                <div class="sub-h3" style="margin-top:10px;font-size:17px">${s.shape.toUpperCase()}</div>
                <p class="sub-body" style="margin-bottom:14px">
                  radius=${s.radius}px · elevation=${s.elevation}
                </p>
                <k-button variant="accent" size="sm" shape="${s.shape}">按住体验交互</k-button>
              </k-surface>
            </div>
          </div>
        </section>

        <section id="shapes-code" class="sec-block">
          <div class="code-box">
            <div class="code-bar">
              <span class="mono-muted" style="font-size:12px">HTML</span>
              <k-copy-button id="lab-copy" value="${escapeHtml(code)}" size="sm"></k-copy-button>
            </div>
            <pre class="code-pre"><code id="lab-code-text">${highlightCode(code, 'html')}</code></pre>
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const sync = (): void => {
        const surf = root.querySelector<KSurface>('#lab-surface');
        if (surf) {
          surf.shape = state.shapeLab.shape;
          surf.radius = String(state.shapeLab.radius);
          surf.elevation = state.shapeLab.elevation;
          surf.acrylic = state.shapeLab.acrylic;
          surf.reveal = state.shapeLab.reveal;
          surf.pressure = state.shapeLab.pressure;
        }
        const nextCode = `<k-surface
  shape="${state.shapeLab.shape}"
  radius="${state.shapeLab.radius}"
  elevation="${state.shapeLab.elevation}"${state.shapeLab.acrylic ? '\n  acrylic' : ''}${state.shapeLab.reveal ? '\n  reveal' : ''}${state.shapeLab.pressure ? '\n  pressure' : ''}
>
  <!-- Your content -->
</k-surface>`;
        const codeEl = root.querySelector('#lab-code-text');
        if (codeEl) codeEl.innerHTML = highlightCode(nextCode, 'html');
        const copyEl = root.querySelector('k-copy-button');
        if (copyEl) copyEl.setAttribute('value', nextCode);
      };

      root.querySelectorAll<HTMLElement>('[data-lab-shape]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.shapeLab.shape = (btn.dataset.labShape as CornerKind) || 'chamfer';
          renderPage(false);
        });
      });
      root.querySelector<KSlider>('#lab-radius')?.addEventListener('input', (e) => {
        state.shapeLab.radius = (e.currentTarget as KSlider).value;
        sync();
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
    },
  };
}

function renderSurfacePage(): PageOutput {
  const a = state.acrylicLab;
  return {
    toc: [{ id: 'acrylic-studio', label: 'Acrylic Studio' }],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Surface &amp; Acrylic</h1>
          <p class="page-lead">
            通过真实 <code class="inline-code">&lt;k-surface acrylic&gt;</code> 实时调节模糊半径、叠色浓度与 <code class="inline-code">reduced-transparency</code> 回退行为。
          </p>
        </section>

        <section id="acrylic-studio" class="sec-block">
          <div style="border-radius:12px;overflow:hidden;border:1px solid var(--k-color-stroke-default)">
            <div class="acrylic-backdrop">
              <div class="acrylic-orb-1"></div>
              <div class="acrylic-orb-2"></div>
              <k-surface
                id="acrylic-demo-pane"
                shape="chamfer"
                radius="14"
                elevation="4"
                acrylic
                reveal
                pressure
                ${a.reduced ? 'reduced-transparency' : ''}
                style="width:340px;z-index:2;--k-surface-padding:22px;--k-surface-acrylic-blur:${a.blur}px;--k-surface-acrylic-tint-opacity:${a.tintOpacity}"
              >
                <k-badge variant="accent">Acrylic Material</k-badge>
                <div class="sub-h3" style="margin-top:10px">Frosted Structural Layer</div>
                <p class="sub-body">
                  blur(${a.blur}px) · saturate(190%) · 64×64 程序化磨砂噪点纹理。
                </p>
              </k-surface>
            </div>
            <div class="lab-controls" style="border:none;border-radius:0;border-top:1px solid var(--k-color-stroke-default)">
              <div class="two-col">
                <k-slider id="acr-blur" label="Blur 模糊半径" min="0" max="40" value="${a.blur}" unit="px" show-value></k-slider>
                <k-slider id="acr-tint" label="Tint Opacity 叠色浓度" min="0.2" max="0.9" step="0.02" value="${a.tintOpacity}" show-value></k-slider>
              </div>
              <k-switch id="acr-reduced" ${a.reduced ? 'checked' : ''}>启用 reduced-transparency 实心回退</k-switch>
            </div>
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const pane = root.querySelector<KSurface>('#acrylic-demo-pane');
      root.querySelector<KSlider>('#acr-blur')?.addEventListener('input', (e) => {
        state.acrylicLab.blur = (e.currentTarget as KSlider).value;
        pane?.style.setProperty('--k-surface-acrylic-blur', `${state.acrylicLab.blur}px`);
      });
      root.querySelector<KSlider>('#acr-tint')?.addEventListener('input', (e) => {
        state.acrylicLab.tintOpacity = (e.currentTarget as KSlider).value;
        pane?.style.setProperty(
          '--k-surface-acrylic-tint-opacity',
          String(state.acrylicLab.tintOpacity),
        );
      });
      root.querySelector<KSwitch>('#acr-reduced')?.addEventListener('change', (e) => {
        state.acrylicLab.reduced = (e.currentTarget as KSwitch).checked;
        if (pane) pane.reducedTransparency = state.acrylicLab.reduced;
      });
    },
  };
}

function renderRevealPage(): PageOutput {
  const tiles = [
    { title: 'Tokens', sub: 'CSS Custom Properties' },
    { title: 'Shape', sub: 'Parametric Geometry' },
    { title: 'Acrylic', sub: 'Frosted Backdrop' },
    { title: 'Reveal', sub: 'Pointer Radial Light' },
    { title: 'Pressure', sub: '3D Perspective Tilt' },
    { title: 'Motion', sub: '83ms–333ms Curves' },
  ];
  return {
    toc: [{ id: 'reveal-grid', label: 'Reveal & Pressure Grid' }],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Reveal &amp; Pressure</h1>
          <p class="page-lead">
            在下方 6 张真实 <code class="inline-code">&lt;k-surface reveal pressure&gt;</code> 磁贴上移动指针并按压，直观感受 Kerno 的环境光照与 3D 触感。
          </p>
        </section>
        <section id="reveal-grid" class="sec-block">
          <div class="three-col" style="padding:20px;border-radius:12px;background:var(--k-color-bg-canvas);border:1px solid var(--k-color-stroke-default)">
            ${tiles
              .map(
                (t) => `
              <k-surface shape="chamfer" radius="8" elevation="1" reveal pressure class="surface-card">
                <div class="surface-card-title">${t.title}</div>
                <p class="surface-card-desc">${t.sub}</p>
              </k-surface>`,
              )
              .join('')}
          </div>
        </section>
      </article>
    `,
  };
}

function renderMotionPage(): PageOutput {
  return {
    toc: [{ id: 'motion-demo', label: '@kerno/effects Motion API' }],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Motion</h1>
          <p class="page-lead">
            直接使用 <code class="inline-code">@kerno/effects</code> 导出的 <code class="inline-code">fadeIn</code>、<code class="inline-code">scaleIn</code> 与 <code class="inline-code">slideIn</code> 驱动以下卡片的入场编排，自动读取 <code class="inline-code">--k-motion-duration-*</code> 令牌。
          </p>
        </section>

        <section id="motion-demo" class="sec-block">
          <div class="btn-group">
            <k-button id="btn-fade" variant="accent" size="sm">fadeIn()</k-button>
            <k-button id="btn-scale" variant="standard" size="sm">scaleIn()</k-button>
            <k-button id="btn-slide" variant="standard" size="sm">slideIn()</k-button>
          </div>

          <div id="motion-cards" class="three-col">
            <k-surface shape="chamfer" radius="10" elevation="2" reveal class="surface-card">
              <k-badge variant="accent">fast · 83ms</k-badge>
              <div class="surface-card-title" style="margin-top:8px">Micro-interaction</div>
              <p class="surface-card-desc">按钮按压、悬停高亮与开关切换。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="10" elevation="2" reveal class="surface-card">
              <k-badge variant="accent">normal · 167ms</k-badge>
              <div class="surface-card-title" style="margin-top:8px">Standard Transition</div>
              <p class="surface-card-desc">菜单展开、分段指示条与主题切换。</p>
            </k-surface>
            <k-surface shape="chamfer" radius="10" elevation="2" reveal class="surface-card">
              <k-badge variant="accent">slow · 250ms</k-badge>
              <div class="surface-card-title" style="margin-top:8px">Overlay &amp; Drawer</div>
              <p class="surface-card-desc">Dialog、Drawer 与全局浮层入场。</p>
            </k-surface>
          </div>
        </section>
      </article>
    `,
    mount: (root) => {
      const cards = root.querySelectorAll<HTMLElement>('#motion-cards k-surface');
      root.querySelector('#btn-fade')?.addEventListener('click', () => {
        cards.forEach((el, i) => fadeIn(el, { delay: i * 45 }));
      });
      root.querySelector('#btn-scale')?.addEventListener('click', () => {
        cards.forEach((el, i) => scaleIn(el, { delay: i * 45 }));
      });
      root.querySelector('#btn-slide')?.addEventListener('click', () => {
        cards.forEach((el, i) => slideIn(el, { y: 14 }, { delay: i * 45 }));
      });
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
  return {
    toc: [
      { id: 'gs-install', label: 'Install Packages' },
      { id: 'gs-usage', label: 'Framework Usage' },
    ],
    html: `
      <article class="page-article">
        <section>
          <h1 class="page-h1">Get started</h1>
          <p class="page-lead">
            Kerno 采用“无副作用类导出”与“按需 <code class="inline-code">/define</code> 注册”分离的模块体系。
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
