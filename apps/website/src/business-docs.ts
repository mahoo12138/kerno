import type { KSegmentedControl } from '@kerno/components';
import type { KSlider } from '@kerno/primitives';
import type { KHealthGauge, KSleepStageBar } from '@kerno/business-health';
import type { KPricingCard } from '@kerno/business-marketing';
import type { ComponentDoc } from './component-docs.ts';

export interface ComponentCategoryGroup {
  id: string;
  label: string;
  slugs: string[];
}

/**
 * Foundation components organized by functional category for the left sidebar.
 */
export const FOUNDATION_CATEGORIES: ComponentCategoryGroup[] = [
  {
    id: 'cat-layout',
    label: 'Layout & Surface',
    slugs: ['surface', 'sidebar', 'card', 'separator', 'scroll-view', 'text', 'icon', 'kbd'],
  },
  {
    id: 'cat-actions',
    label: 'Actions',
    slugs: ['button', 'copy-button', 'dropdown', 'segmented-control', 'command'],
  },
  {
    id: 'cat-forms',
    label: 'Form & Inputs',
    slugs: [
      'form',
      'form-field',
      'input',
      'textarea',
      'number-input',
      'pin-input',
      'select',
      'multi-select',
      'autocomplete',
      'cascader',
      'checkbox',
      'radio-group',
      'switch',
      'chip',
      'slider',
      'range-slider',
      'rating',
      'date-picker',
      'time-picker',
      'color-picker',
      'tags-input',
      'upload',
    ],
  },
  {
    id: 'cat-navigation',
    label: 'Navigation',
    slugs: ['nav', 'tabs', 'breadcrumb', 'pagination', 'stepper'],
  },
  {
    id: 'cat-display',
    label: 'Data Display',
    slugs: [
      'table',
      'data-grid',
      'list',
      'tree',
      'tile-group',
      'accordion',
      'timeline',
      'avatar',
      'badge',
      'indicator',
      'spoiler',
      'empty-state',
    ],
  },
  {
    id: 'cat-dataviz',
    label: 'Data Visualization',
    slugs: ['bar-chart', 'ring-progress', 'distribution-bar', 'sparkline'],
  },
  {
    id: 'cat-feedback',
    label: 'Feedback & Status',
    slugs: ['alert', 'toast', 'progress', 'skeleton', 'loading-overlay'],
  },
  {
    id: 'cat-overlays',
    label: 'Overlays',
    slugs: ['dialog', 'drawer', 'popover', 'tooltip', 'hover-card'],
  },
];

/**
 * Business components organized by domain scenario for the left sidebar.
 */
export const BUSINESS_CATEGORIES: ComponentCategoryGroup[] = [
  {
    id: 'biz-marketing',
    label: 'Marketing',
    slugs: ['pricing-card', 'bento-grid', 'hero-banner', 'changelog-item', 'announcement-bar'],
  },
  {
    id: 'biz-health',
    label: 'Health',
    slugs: ['vital-card', 'activity-rings', 'sleep-stage-bar', 'habit-tracker', 'health-gauge'],
  },
];

export const BUSINESS_COMPONENT_DOCS: ComponentDoc[] = [
  /* ============================== MARKETING ============================== */
  {
    slug: 'pricing-card',
    name: 'Pricing card',
    tag: '<k-pricing-card>',
    pkg: '@kerno/business-marketing',
    className: 'KPricingCard',
    summary: '面向产品定价页的方案卡片，支持月付/年付切换、等宽价格排版与推荐档位高亮。',
    guidance:
      '基于 <k-surface reveal pressure> 构建，内置 featured 强调态（自动提升至 elevation="3" 与 Accent 描边）与 k-select 事件，适合直接组合为多档位定价矩阵。',
    previewHtml: `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px;width:100%">
        <k-pricing-card
          id="demo-price-starter"
          plan="Starter"
          price="$19"
          annual-price="$15"
          period="/mo"
          description="适合个人开发者与小型原型项目。"
          cta-text="开始免费试用"
        >
          <li>✓ 65 个基础 Web Components</li>
          <li>✓ Light / Dark / Auto 主题引擎</li>
          <li>✓ 完整 TypeScript 类型声明</li>
        </k-pricing-card>
        <k-pricing-card
          id="demo-price-pro"
          plan="Pro"
          price="$49"
          annual-price="$39"
          period="/mo"
          badge="Popular"
          featured
          description="面向团队生产环境与多业务域扩展。"
          cta-text="升级至 Pro"
        >
          <li>✓ 全部基础组件 + 业务组件包</li>
          <li>✓ Parametric Shape &amp; Acrylic 引擎</li>
          <li>✓ 专属设计令牌与优先支持</li>
        </k-pricing-card>
      </div>
    `,
    variantsHtml: `
      <div class="doc-variant-bar">
        <span style="font-size:13px;color:var(--k-color-fg-secondary)">计费周期：</span>
        <k-segmented-control id="demo-price-billing" value="monthly" size="sm">
          <k-option value="monthly">Monthly（按月）</k-option>
          <k-option value="annual">Annual（年付省 20%）</k-option>
        </k-segmented-control>
      </div>
    `,
    code: `import '@kerno/business-marketing/pricing-card/define';

<k-pricing-card
  plan="Pro"
  price="$49"
  annual-price="$39"
  billing="annual"
  badge="Popular"
  featured
  cta-text="升级至 Pro"
>
  <li>✓ 全部基础组件 + 业务组件包</li>
  <li>✓ Parametric Shape &amp; Acrylic 引擎</li>
</k-pricing-card>`,
    dos: [
      '一组定价卡中最多只将 1 张设为 featured，形成明确视觉锚点。',
      '配合 <k-segmented-control> 切换 monthly / annual，利用等宽数字消除金额跳动。',
    ],
    donts: ['不要在单张卡片内堆砌超过 6 条特性，超长对比请使用 <k-table> 承载。'],
    props: [
      { name: 'plan', type: 'string', defaultVal: "'Pro'", desc: '方案名称' },
      { name: 'price', type: 'string', defaultVal: "'$29'", desc: '月付价格文案' },
      { name: 'annual-price', type: 'string', defaultVal: "''", desc: '年付价格文案' },
      {
        name: 'billing',
        type: "'monthly' | 'annual'",
        defaultVal: "'monthly'",
        desc: '当前计费周期',
      },
      {
        name: 'featured',
        type: 'boolean',
        defaultVal: 'false',
        desc: '推荐高亮态（elevation=3 + Accent 描边）',
      },
      {
        name: 'shape',
        type: "'rounded' | 'chamfer' | 'scallop' | 'notch'",
        defaultVal: "'chamfer'",
        desc: '参数化几何形态',
      },
    ],
    events: [
      { name: 'k-select', detail: '{ plan, billing, price }', desc: '点击主 CTA 按钮时触发' },
    ],
    a11y: {
      notes: 'CTA 按钮与价格文本严格遵循 4.5:1 对比度，并保留原生焦点环。',
      keys: [
        ['Tab', '在方案 CTA 按钮之间切换焦点'],
        ['Enter / Space', '触发当前方案的 k-select 事件'],
      ],
    },
    mount: (root) => {
      const seg = root.querySelector<KSegmentedControl>('#demo-price-billing');
      const cards = root.querySelectorAll<KPricingCard>('#demo-price-starter, #demo-price-pro');
      seg?.addEventListener('k-change', () => {
        const mode = (seg.value as 'monthly' | 'annual') || 'monthly';
        cards.forEach((c) => {
          c.billing = mode;
        });
      });
    },
  },
  {
    slug: 'bento-grid',
    name: 'Bento grid',
    tag: '<k-bento-grid>',
    pkg: '@kerno/business-marketing',
    className: 'KBentoGrid',
    summary: '非对称 Bento 特性展示矩阵，内置 <k-surface reveal pressure> 连续光照触感。',
    guidance:
      '通过 <k-bento-grid columns="3"> 与 <k-bento-item col-span="2"> 快速编排产品特性亮眼区块，窄屏下自动折叠为单列布局。',
    previewHtml: `
      <k-bento-grid columns="3" gap="14px">
        <k-bento-item col-span="2" eyebrow="Engine" title="Parametric Geometry" description="rounded、chamfer、scallop、notch 四种形态由同一几何管线统一驱动。"></k-bento-item>
        <k-bento-item eyebrow="Zero Deps" title="Native Standards" description="纯 Custom Elements + Shadow DOM。"></k-bento-item>
        <k-bento-item eyebrow="Material" title="Acrylic 24px" description="磨砂模糊与程序化噪点融合。" acrylic></k-bento-item>
        <k-bento-item col-span="2" eyebrow="Typography" title="Productive × Expressive 双轨排版" description="高密度工具与品牌营销页面共用同一套语义令牌。"></k-bento-item>
      </k-bento-grid>
    `,
    code: `import '@kerno/business-marketing/bento-grid/define';

<k-bento-grid columns="3" gap="16px">
  <k-bento-item col-span="2" eyebrow="Engine" title="Parametric Geometry" description="..."></k-bento-item>
  <k-bento-item eyebrow="Zero Deps" title="Native Standards" description="..."></k-bento-item>
</k-bento-grid>`,
    dos: [
      '用 col-span="2" 突出 1–2 个核心卖点，形成清晰的视觉主次。',
      '保持每格文案在 2 行以内，避免卡片高度失衡。',
    ],
    donts: ['不要在单屏内堆叠超过 6 张 Bento 卡片，以免焦点分散。'],
    props: [
      {
        name: 'columns',
        type: 'number',
        defaultVal: '3',
        desc: '桌面端网格列数（<k-bento-grid>）',
      },
      { name: 'gap', type: 'string', defaultVal: "'16px'", desc: '网格间距' },
      {
        name: 'col-span / row-span',
        type: 'number',
        defaultVal: '1',
        desc: '子项跨列/跨行数（<k-bento-item>）',
      },
      { name: 'acrylic', type: 'boolean', defaultVal: 'false', desc: '为单张卡片启用亚克力材质' },
    ],
    a11y: {
      notes: '每个 <k-bento-item> 使用语义 <h3> 标题，并在移动视口下自动重排为单列阅读顺序。',
      keys: [],
    },
  },
  {
    slug: 'hero-banner',
    name: 'Hero banner',
    tag: '<k-hero-banner>',
    pkg: '@kerno/business-marketing',
    className: 'KHeroBanner',
    summary: '自动启用 Expressive 流体大字轨的产品首屏横幅，支持居中与左右分栏两种版式。',
    guidance:
      '内置 data-k-type-mode="expressive"、text-wrap: balance 光学平衡换行与 actions / media 命名插槽，适合作为产品或功能发布页的视觉入口。',
    previewHtml: `
      <k-hero-banner
        eyebrow="Kerno v0.5 · Business Packages"
        heading="Build interfaces with architectural clarity."
        description="原生 Web Components、参数化几何表面与双轨语义排版，从基础原语直达业务场景。"
        align="center"
        shape="chamfer"
      >
        <k-button slot="actions" variant="accent" shape="chamfer">立即开始</k-button>
        <k-button slot="actions" variant="standard" shape="chamfer">浏览组件</k-button>
      </k-hero-banner>
    `,
    code: `import '@kerno/business-marketing/hero-banner/define';

<k-hero-banner
  eyebrow="Kerno v0.5"
  heading="Build interfaces with architectural clarity."
  description="原生 Web Components 与参数化几何表面。"
  align="center"
>
  <k-button slot="actions" variant="accent">立即开始</k-button>
  <k-button slot="actions" variant="standard">浏览组件</k-button>
</k-hero-banner>`,
    dos: [
      '主标题控制在 8–14 个中文字或 5–8 个英文单词内，充分发挥 Expressive 字轨张力。',
      'actions 插槽最多放 1 个主 CTA 与 1 个次级按钮。',
    ],
    donts: ['不要在 Hero 副标题里塞入大段技术细节。'],
    props: [
      { name: 'eyebrow', type: 'string', defaultVal: "''", desc: '顶部版本或定位徽章文案' },
      { name: 'heading', type: 'string', defaultVal: "''", desc: 'Display 主标题' },
      { name: 'description', type: 'string', defaultVal: "''", desc: '副标题描述' },
      {
        name: 'align',
        type: "'center' | 'split'",
        defaultVal: "'center'",
        desc: '居中或左右分栏版式',
      },
      { name: 'acrylic', type: 'boolean', defaultVal: 'false', desc: '启用亚克力玻璃背景' },
    ],
    a11y: {
      notes: '主标题渲染为 <h1>，保证页面唯一一级标题语义。',
      keys: [],
    },
  },
  {
    slug: 'changelog-item',
    name: 'Changelog item',
    tag: '<k-changelog-item>',
    pkg: '@kerno/business-marketing',
    className: 'KChangelogItem',
    summary:
      '结构化版本更新日志条目，内置语义变更徽章（New / Improved / Fixed / Breaking）与折叠支持。',
    guidance:
      '左侧固定展示等宽版本号与发布日期，右侧用 <k-surface> 承载变更详情；多条垂直堆叠即可构成完整的产品 Changelog 页面。',
    previewHtml: `
      <div style="display:flex;flex-direction:column;gap:14px;width:100%">
        <k-changelog-item version="v0.5.0" date="2026-12-21" type="feature" title="推出独立业务组件包体系" collapsible>
          新增 <code>@kerno/business-marketing</code> 与 <code>@kerno/business-health</code>，按领域场景提供开箱即用的原生 Web Components。
        </k-changelog-item>
        <k-changelog-item version="v0.4.2" date="2026-12-18" type="improvement" title="零闪烁首屏渲染与语法高亮">
          优化官网首帧主题同步与自定义元素注册遮罩，彻底消除 FOUC / FOUCE。
        </k-changelog-item>
      </div>
    `,
    code: `import '@kerno/business-marketing/changelog-item/define';

<k-changelog-item
  version="v0.5.0"
  date="2026-12-21"
  type="feature"
  title="推出独立业务组件包体系"
  collapsible
>
  新增 @kerno/business-marketing 与 @kerno/business-health。
</k-changelog-item>`,
    dos: [
      '使用一致的语义版本号（SemVer）与 ISO 日期（YYYY-MM-DD）。',
      '超长发版说明开启 collapsible，让读者快速扫览多个版本。',
    ],
    donts: ['不要将破坏性变更（breaking）误标为 improvement。'],
    props: [
      { name: 'version', type: 'string', defaultVal: "''", desc: '版本号（等宽字体）' },
      { name: 'date', type: 'string', defaultVal: "''", desc: '发布日期' },
      { name: 'title', type: 'string', defaultVal: "''", desc: '更新标题' },
      {
        name: 'type',
        type: "'feature' | 'improvement' | 'fix' | 'breaking'",
        defaultVal: "'feature'",
        desc: '语义变更类型',
      },
      { name: 'collapsible', type: 'boolean', defaultVal: 'false', desc: '是否允许折叠正文' },
    ],
    a11y: {
      notes: '折叠按钮提供明确文案切换，版本号与日期使用 tabular-nums 对齐。',
      keys: [['Enter / Space', '切换折叠/展开状态']],
    },
  },
  {
    slug: 'announcement-bar',
    name: 'Announcement bar',
    tag: '<k-announcement-bar>',
    pkg: '@kerno/business-marketing',
    className: 'KAnnouncementBar',
    summary: '顶部亚克力通栏公告条，支持状态徽章、跳转动作与可关闭持久化。',
    guidance:
      '默认启用 acrylic 材质与顶部描边，吸顶时可自然透出下方滚动内容；关闭后触发 k-dismiss 事件以便业务方写入 localStorage。',
    previewHtml: `
      <div style="width:100%">
        <k-announcement-bar
          badge="Release"
          message="Kerno Business Components 首批 Marketing 与 Health 独立包现已上线"
          action-label="查看更新"
          dismissible
        ></k-announcement-bar>
      </div>
    `,
    code: `import '@kerno/business-marketing/announcement-bar/define';

<k-announcement-bar
  badge="Release"
  message="Kerno Business Components 首批独立包现已上线"
  action-label="查看更新"
  dismissible
></k-announcement-bar>`,
    dos: [
      '整条公告保持单行简短，仅放置 1 个核心链接动作。',
      '监听 k-dismiss 记住用户的关闭偏好，避免重复打扰。',
    ],
    donts: ['不要同时在页面顶部叠放多条公告条。'],
    props: [
      { name: 'badge', type: 'string', defaultVal: "''", desc: '前置胶囊徽章' },
      { name: 'message', type: 'string', defaultVal: "''", desc: '公告正文' },
      { name: 'action-label', type: 'string', defaultVal: "''", desc: '右侧行动链接文案' },
      { name: 'dismissible', type: 'boolean', defaultVal: 'false', desc: '是否显示关闭按钮' },
      { name: 'acrylic', type: 'boolean', defaultVal: 'true', desc: '是否启用亚克力磨砂' },
    ],
    events: [
      { name: 'k-action', detail: '{ href, label }', desc: '点击行动链接时触发' },
      { name: 'k-dismiss', detail: 'void', desc: '用户关闭公告条时触发' },
    ],
    a11y: {
      notes: '关闭按钮带有 aria-label="Dismiss announcement"，支持完整键盘访问。',
      keys: [['Enter / Space', '触发行动链接或关闭公告条']],
    },
  },

  /* =============================== HEALTH ================================ */
  {
    slug: 'vital-card',
    name: 'Vital card',
    tag: '<k-vital-card>',
    pkg: '@kerno/business-health',
    className: 'KVitalCard',
    summary: '生命体征指标卡，融合等宽主读数、语义状态标签（非纯色编码）与内联趋势微图。',
    guidance:
      '面向心率、血氧、HRV、体温等个人健康监测仪表盘。数值强制启用 tabular-nums 防抖，并同时通过文字标签与语义色表达状态，满足健康类界面的无障碍底线。',
    previewHtml: `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;width:100%">
        <k-vital-card
          label="Resting Heart Rate"
          value="62"
          unit="bpm"
          status="normal"
          delta="-2 bpm vs 7d"
          trend="66,64,65,63,62,61,62"
        ></k-vital-card>
        <k-vital-card
          label="Blood Oxygen (SpO2)"
          value="98"
          unit="%"
          status="normal"
          status-label="Optimal"
          delta="Stable"
          trend="97,98,98,99,98,98,98"
        ></k-vital-card>
        <k-vital-card
          label="Systolic BP"
          value="134"
          unit="mmHg"
          status="elevated"
          delta="+6 mmHg"
          trend="124,126,128,130,132,135,134"
        ></k-vital-card>
      </div>
    `,
    code: `import '@kerno/business-health/vital-card/define';

<k-vital-card
  label="Resting Heart Rate"
  value="62"
  unit="bpm"
  status="normal"
  delta="-2 bpm vs 7d"
  trend="66,64,65,63,62,61,62"
></k-vital-card>`,
    dos: [
      '始终同时提供 unit 单位与 status-label 文字状态，避免仅用颜色区分正常/偏高。',
      'trend 传入 7–14 个采样点，趋势曲线视觉最清晰。',
    ],
    donts: ['不要省略单位或把多个无关体征强行塞进同一张卡片。'],
    props: [
      { name: 'label', type: 'string', defaultVal: "'Resting Heart Rate'", desc: '指标名称' },
      { name: 'value', type: 'string', defaultVal: "'62'", desc: '当前主读数' },
      { name: 'unit', type: 'string', defaultVal: "'bpm'", desc: '计量单位' },
      {
        name: 'status',
        type: "'normal' | 'elevated' | 'low' | 'warning'",
        defaultVal: "'normal'",
        desc: '健康状态语义级别',
      },
      { name: 'delta', type: 'string', defaultVal: "''", desc: '环比变化说明' },
      { name: 'trend', type: 'string', defaultVal: "'65,63,...'", desc: '逗号分隔的趋势采样点' },
    ],
    a11y: {
      notes: '装饰性微图标记 aria-hidden="true"，核心数值、单位与状态徽章均可被读屏器顺序朗读。',
      keys: [],
    },
  },
  {
    slug: 'activity-rings',
    name: 'Activity rings',
    tag: '<k-activity-rings>',
    pkg: '@kerno/business-health',
    className: 'KActivityRings',
    summary: '多目标同心圆活动进度环，支持悬停聚焦单个运动维度并联动更新中心百分比。',
    guidance:
      '默认内置 Move / Exercise / Stand 三环目标，也可通过 rings 属性传入任意 1–4 组自定义目标数据，点击单环或图例行触发 k-ring-select 事件。',
    previewHtml: `
      <div style="width:100%;max-width:440px">
        <k-activity-rings size="152" show-legend></k-activity-rings>
      </div>
    `,
    code: `import '@kerno/business-health/activity-rings/define';

<k-activity-rings size="152" show-legend></k-activity-rings>

// 自定义多环目标
el.rings = [
  { label: 'Move', value: 460, goal: 550, unit: 'kcal', color: '#e5484d' },
  { label: 'Exercise', value: 28, goal: 30, unit: 'min', color: '#1f8457' },
  { label: 'Stand', value: 10, goal: 12, unit: 'hrs', color: '#2a52d9' },
];`,
    dos: [
      '同心环数量建议控制在 2–3 层，确保每一环都有清晰辨识度。',
      '保留 show-legend，让色觉障碍用户也能通过数值与百分比读取进度。',
    ],
    donts: ['不要设置超过 4 层同心环，会导致内环过小难以识别。'],
    props: [
      { name: 'size', type: 'number', defaultVal: '148', desc: 'SVG 环形画布尺寸（px）' },
      { name: 'show-legend', type: 'boolean', defaultVal: 'true', desc: '是否展示右侧明细图例' },
      {
        name: 'rings',
        type: 'ActivityRingItem[]',
        defaultVal: 'Move / Exercise / Stand',
        desc: '目标环配置数组（JS 属性）',
      },
    ],
    events: [
      { name: 'k-ring-select', detail: '{ index, ring }', desc: '点击某一环或对应图例行时触发' },
    ],
    a11y: {
      notes:
        '右侧图例完整呈现每个维度的当前值、目标值与完成百分比，悬停时高亮对应环并降低其他环透明度。',
      keys: [],
    },
  },
  {
    slug: 'sleep-stage-bar',
    name: 'Sleep stage bar',
    tag: '<k-sleep-stage-bar>',
    pkg: '@kerno/business-health',
    className: 'KSleepStageBar',
    summary: '睡眠四阶段比例结构条（Awake / REM / Light / Deep），自动计算总睡眠时长与分期占比。',
    guidance:
      '只需传入各阶段分钟数（awake、rem、light、deep），组件自动汇总有效睡眠时长、渲染比例色带与 4 格分期明细分卡。',
    previewHtml: `
      <div style="width:100%;max-width:540px">
        <k-sleep-stage-bar
          id="demo-sleep-bar"
          awake="24"
          rem="105"
          light="245"
          deep="96"
          bedtime="23:15"
          wake-time="07:05"
          score="88"
        ></k-sleep-stage-bar>
      </div>
    `,
    variantsHtml: `
      <div class="doc-variant-bar">
        <k-slider id="demo-sleep-deep" label="Deep Sleep 深睡时长" min="30" max="180" value="96" unit="m" show-value style="width:260px"></k-slider>
      </div>
    `,
    code: `import '@kerno/business-health/sleep-stage-bar/define';

<k-sleep-stage-bar
  awake="24"
  rem="105"
  light="245"
  deep="96"
  bedtime="23:15"
  wake-time="07:05"
  score="88"
></k-sleep-stage-bar>`,
    dos: ['同时传入 bedtime 与 wake-time，帮助用户建立睡眠时间窗口上下文。'],
    donts: ['不要将 Awake 清醒时长计入有效睡眠总时长（组件已自动排除 awake）。'],
    props: [
      {
        name: 'awake / rem / light / deep',
        type: 'number',
        defaultVal: '24 / 105 / 245 / 96',
        desc: '各睡眠阶段时长（分钟）',
      },
      {
        name: 'bedtime / wake-time',
        type: 'string',
        defaultVal: "'23:15' / '07:05'",
        desc: '入睡与起床时间文案',
      },
      { name: 'score', type: 'number', defaultVal: '88', desc: '睡眠综合评分（设 0 隐藏）' },
    ],
    a11y: {
      notes: '比例条自动生成包含四阶段分钟数的 aria-label，下方分期卡片以等宽数字逐项列出。',
      keys: [],
    },
    mount: (root) => {
      const bar = root.querySelector<KSleepStageBar>('#demo-sleep-bar');
      const slider = root.querySelector<KSlider>('#demo-sleep-deep');
      slider?.addEventListener('input', () => {
        if (bar) bar.deep = slider.value;
      });
    },
  },
  {
    slug: 'habit-tracker',
    name: 'Habit tracker',
    tag: '<k-habit-tracker>',
    pkg: '@kerno/business-health',
    className: 'KHabitTracker',
    summary: '一周 7 天习惯与服药打卡条，支持单击即时切换、连续天数计算与周完成度进度条。',
    guidance:
      '适用于每日服药提醒、补剂记录、饮水或冥想习惯追踪。每个日期格均为带 aria-pressed 状态的原生按钮，点击后自动更新进度与连续天数。',
    previewHtml: `
      <div style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:480px">
        <k-habit-tracker
          label="Vitamin D3 · 2000 IU"
          subtitle="早餐后随餐服用 · 点击任意日期切换打卡"
          days="1,1,1,1,0,1,1"
        ></k-habit-tracker>
        <k-habit-tracker
          label="Zone 2 有氧训练"
          subtitle="每周目标 4 次以上"
          days="1,0,1,0,1,1,0"
        ></k-habit-tracker>
      </div>
    `,
    code: `import '@kerno/business-health/habit-tracker/define';

<k-habit-tracker
  label="Vitamin D3 · 2000 IU"
  subtitle="早餐后随餐服用"
  days="1,1,1,1,0,1,1"
></k-habit-tracker>`,
    dos: [
      '在 subtitle 中写清剂量或时间节点（如“早餐后”），降低漏服概率。',
      '监听 k-toggle 事件持久化用户的打卡记录。',
    ],
    donts: ['历史归档视图请开启 readonly，避免误触修改过往记录。'],
    props: [
      {
        name: 'label',
        type: 'string',
        defaultVal: "'Vitamin D3 · 2000 IU'",
        desc: '习惯或药物名称',
      },
      {
        name: 'subtitle',
        type: 'string',
        defaultVal: "'Daily after breakfast'",
        desc: '服用说明或目标提示',
      },
      {
        name: 'days',
        type: 'string',
        defaultVal: "'1,1,1,0,1,1,0'",
        desc: '周一至周日 7 位打卡状态',
      },
      { name: 'readonly', type: 'boolean', defaultVal: 'false', desc: '只读展示模式' },
    ],
    events: [
      {
        name: 'k-toggle',
        detail: '{ index, day, completed, completedCount }',
        desc: '切换某天打卡状态时触发',
      },
    ],
    a11y: {
      notes: '每日打卡按钮设置 aria-pressed 状态，完整支持 Tab 与 Space/Enter 键盘操作。',
      keys: [
        ['Tab', '在周一至周日打卡格间移动焦点'],
        ['Space / Enter', '切换当前日期的打卡完成状态'],
      ],
    },
  },
  {
    slug: 'health-gauge',
    name: 'Health gauge',
    tag: '<k-health-gauge>',
    pkg: '@kerno/business-health',
    className: 'KHealthGauge',
    summary: '健康指标三段区间标尺（偏低 / 理想区间 / 偏高），用游标精确定位当前体征读数。',
    guidance:
      '适合体检报告单项指标（空腹血糖、BMI、血压、血脂等）。根据 value 与 [low, high] 的关系自动切换 Optimal / Below Range / Above Range 状态徽章。',
    previewHtml: `
      <div style="width:100%;max-width:460px">
        <k-health-gauge
          id="demo-health-gauge"
          label="Fasting Glucose（空腹血糖）"
          value="5.1"
          unit="mmol/L"
          min="2.5"
          max="9.5"
          low="3.9"
          high="6.1"
        ></k-health-gauge>
      </div>
    `,
    variantsHtml: `
      <div class="doc-variant-bar">
        <k-slider id="demo-gauge-val" label="模拟血糖读数" min="2.8" max="9.0" step="0.1" value="5.1" unit=" mmol/L" show-value style="width:280px"></k-slider>
      </div>
    `,
    code: `import '@kerno/business-health/health-gauge/define';

<k-health-gauge
  label="Fasting Glucose"
  value="5.1"
  unit="mmol/L"
  min="2.5"
  max="9.5"
  low="3.9"
  high="6.1"
></k-health-gauge>`,
    dos: ['明确标注理想区间上下限（low / high），让非专业用户也能立刻看懂报告。'],
    donts: ['不要将 min / max 设得过于贴近 low / high，应为异常值留出可视化余量。'],
    props: [
      { name: 'label', type: 'string', defaultVal: "'Fasting Glucose'", desc: '指标名称' },
      { name: 'value', type: 'number', defaultVal: '5.1', desc: '当前实测数值' },
      { name: 'unit', type: 'string', defaultVal: "'mmol/L'", desc: '单位' },
      { name: 'min / max', type: 'number', defaultVal: '2.5 / 9.5', desc: '标尺量程上下限' },
      { name: 'low / high', type: 'number', defaultVal: '3.9 / 6.1', desc: '理想健康区间上下限' },
    ],
    a11y: {
      notes:
        '轨道带有 role="meter" 及 aria-valuemin / aria-valuemax / aria-valuenow，且同步渲染文字状态徽章。',
      keys: [],
    },
    mount: (root) => {
      const gauge = root.querySelector<KHealthGauge>('#demo-health-gauge');
      const slider = root.querySelector<KSlider>('#demo-gauge-val');
      slider?.addEventListener('input', () => {
        if (gauge) gauge.value = Number(slider.value.toFixed(1));
      });
    },
  },
];
