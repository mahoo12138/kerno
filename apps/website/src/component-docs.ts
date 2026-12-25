import type { KBarChart, KDistributionBar, KRingProgress, KSparkline } from '@kerno/charts';
import {
  toast,
  type KAccordion,
  type KDataGrid,
  type KDialog,
  type KDrawer,
  type KStepper,
  type KTable,
} from '@kerno/components';
import { listIcons, type KInput, type KSwitch } from '@kerno/primitives';
import { registerKernoIcons } from '@kerno/primitives/icons';

export interface PropDoc extends Record<string, unknown> {
  name: string;
  type: string;
  defaultVal: string;
  desc: string;
}

export interface EventDoc extends Record<string, unknown> {
  name: string;
  detail: string;
  desc: string;
}

export interface ComponentDoc {
  slug: string;
  name: string;
  tag: string;
  className: string;
  pkg:
    | '@kerno/effects'
    | '@kerno/primitives'
    | '@kerno/components'
    | '@kerno/tiles'
    | '@kerno/charts'
    | '@kerno/business-marketing'
    | '@kerno/business-health';
  formAssociated?: boolean;
  summary: string;
  guidance: string;
  dos: string[];
  donts: string[];
  previewHtml: string;
  code: string;
  variantsHtml?: string;
  props: PropDoc[];
  events?: EventDoc[];
  a11y: {
    keys: Array<[string, string]>;
    notes: string;
    ariaUrl?: string;
    ariaTitle?: string;
  };
  mount?: (root: HTMLElement) => void;
}

/* ============================================================================
 * Hand-crafted flagship component docs (mirrors Fluent 2 depth & live demos)
 * ============================================================================ */
const DETAILED_DOCS: ComponentDoc[] = [
  {
    slug: 'accordion',
    name: 'Accordion',
    tag: '<k-accordion>',
    className: 'KAccordion',
    pkg: '@kerno/components',
    summary: 'Accordion 将相关内容按区块分组，允许用户按需展开与折叠。',
    guidance:
      '手风琴组件通过让用户自主决定查看哪些内容区块来降低认知负担，非常适合 FAQ、设置分组或侧边检查器。不要将当前任务必须立即可见的关键信息隐藏在折叠面板内，这类内容应直接平铺或使用更醒目的布局呈现。',
    dos: [
      '为每个 <k-accordion-item> 提供简洁明确的 heading 标题，让用户在展开前就能预判内容。',
      '在长列表或对比阅读场景中启用 multiple，允许同时展开多个区块。',
    ],
    donts: [
      '不要把表单必填提示、关键错误警告或主流程必看说明藏进默认折叠的面板。',
      '避免在手风琴内部再嵌套多层手风琴，保持信息层级扁平。',
    ],
    previewHtml: `
      <div style="width:100%;max-width:520px">
        <k-accordion id="doc-acc-demo" collapsible>
          <k-accordion-item value="h1" heading="Accordion Header 1">
            <p style="margin:0;font-size:13.5px;line-height:1.65;color:var(--k-color-fg-secondary)">
              Kerno 手风琴基于 CSS Grid 轨道过渡实现平滑高度展开，折叠态自动应用 <code class="inline-code">inert</code> 隔离焦点与读屏遍历。
            </p>
          </k-accordion-item>
          <k-accordion-item value="h2" heading="Accordion Header 2">
            <p style="margin:0;font-size:13.5px;line-height:1.65;color:var(--k-color-fg-secondary)">
              支持单选模式与 <code class="inline-code">multiple</code> 多选展开模式，并通过 <code class="inline-code">k-accordion-change</code> 派发当前展开值集合。
            </p>
          </k-accordion-item>
          <k-accordion-item value="h3" heading="Accordion Header 3">
            <p style="margin:0;font-size:13.5px;line-height:1.65;color:var(--k-color-fg-secondary)">
              使用方向键即可在所有面板头部之间自由漫游，完整遵循 WAI-ARIA Accordion 设计模式。
            </p>
          </k-accordion-item>
        </k-accordion>
      </div>
    `,
    code: `<k-accordion collapsible>
  <k-accordion-item value="h1" heading="Accordion Header 1">
    面板内容 1
  </k-accordion-item>
  <k-accordion-item value="h2" heading="Accordion Header 2">
    面板内容 2
  </k-accordion-item>
  <k-accordion-item value="h3" heading="Accordion Header 3">
    面板内容 3
  </k-accordion-item>
</k-accordion>`,
    variantsHtml: `
      <div class="doc-variant-bar">
        <k-switch id="acc-opt-multiple">multiple（允许同时展开多项）</k-switch>
        <k-switch id="acc-opt-collapsible" checked>collapsible（允许全部收起）</k-switch>
      </div>
    `,
    props: [
      {
        name: 'multiple',
        type: 'boolean',
        defaultVal: 'false',
        desc: '是否允许同时展开多个 <k-accordion-item>',
      },
      {
        name: 'collapsible',
        type: 'boolean',
        defaultVal: 'true',
        desc: '单选模式下是否允许收起最后一个展开项',
      },
      {
        name: 'heading (item)',
        type: 'string',
        defaultVal: "''",
        desc: '面板头部标题文本，也可用 heading 插槽自定义',
      },
      {
        name: 'open (item)',
        type: 'boolean',
        defaultVal: 'false',
        desc: '控制单个面板是否默认展开',
      },
      {
        name: 'disabled (item)',
        type: 'boolean',
        defaultVal: 'false',
        desc: '禁用该面板的交互与键盘聚焦',
      },
    ],
    events: [
      {
        name: 'k-toggle',
        detail: '{ value: string, open: boolean }',
        desc: '单个面板展开或折叠时触发',
      },
      {
        name: 'k-accordion-change',
        detail: '{ values: string[] }',
        desc: '展开集合变化时派发所有当前展开的 value',
      },
    ],
    a11y: {
      keys: [
        ['Enter / Space', '展开或折叠当前聚焦的面板头部'],
        ['↓ / ↑', '在相邻面板头部之间循环移动焦点'],
        ['Home / End', '快速跳转至首个或末尾面板头部'],
      ],
      notes: '折叠状态下的内容区自动设置 inert 属性，确保键盘 Tab 与辅助技术不会误入隐藏区域。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/',
      ariaTitle: 'Accordion pattern (W3C ARIA APG)',
    },
    mount: (root) => {
      const acc = root.querySelector<KAccordion>('#doc-acc-demo');
      root.querySelector<KSwitch>('#acc-opt-multiple')?.addEventListener('change', (e) => {
        if (acc) acc.multiple = (e.currentTarget as KSwitch).checked;
      });
      root.querySelector<KSwitch>('#acc-opt-collapsible')?.addEventListener('change', (e) => {
        if (acc) acc.collapsible = (e.currentTarget as KSwitch).checked;
      });
    },
  },

  {
    slug: 'text',
    name: 'Text',
    tag: '<k-text>',
    className: 'KText',
    pkg: '@kerno/primitives',
    summary:
      'Text 是 Kerno 排版标准（KTS）的核心语义原语，内置 13 种字阶角色、等宽数字、多行截断与 Acrylic 表面可读性补偿。',
    guidance:
      '通过 variant 绑定 --k-type-* 语义令牌，配合祖先容器上的 data-k-type-mode="expressive" 实现零运行时 Productive/Expressive 双轨切换。当文本位于 <k-surface acrylic> 磨砂玻璃上方时，设置 surface="acrylic" 可自动提升小号文本字重与对比度。',
    dos: [
      '使用语义 variant（如 heading-md、body-md、label-md）替代手写像素字号，确保全站对齐 4px 基线栅格。',
      '展示表格数值、金额、延迟或动态计数时使用 variant="data" 或开启 tabular 防止水平抖动。',
      '在亚克力玻璃表面上展示辅助或小号文本时设置 surface="acrylic" 保证 WCAG AA 对比度。',
    ],
    donts: [
      '不要用 weight="stronger" 配合全大写字母来制造层级，优先使用明确的语义 variant 与 Sentence case。',
      '不要在超过 75ch 的超宽容器内平铺长段落，建议搭配 measure="normal" 限制最佳可读行长。',
    ],
    previewHtml: `
      <div style="width:100%;max-width:520px;display:flex;flex-direction:column;gap:10px">
        <k-text variant="heading-lg" balance>Build interfaces with structure.</k-text>
        <k-text variant="body-md" tone="secondary" measure="normal">
          Kerno Typography Standard 将 4px 垂直基线栅格、光学字距、CJK 混排自适应行高与 Acrylic 材质补偿封装为开箱即用的原生 Web Component。
        </k-text>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:4px">
          <k-text variant="label-md" tone="accent">Label MD</k-text>
          <k-text variant="data" tabular>12,840.50 ms</k-text>
          <k-text variant="code">--k-type-body-md-size</k-text>
        </div>
      </div>
    `,
    code: `<k-text variant="heading-lg" balance>Build interfaces with structure.</k-text>
<k-text variant="body-md" tone="secondary" measure="normal">
  支持 Productive / Expressive 双轨与 CJK 行高自适应。
</k-text>
<k-text variant="data" tabular>12,840.50 ms</k-text>
<k-text variant="body-sm" tone="tertiary" surface="acrylic">Acrylic 自动可读性补偿</k-text>`,
    props: [
      {
        name: 'variant',
        type: "'display' | 'heading-*' | 'body-*' | 'label-*' | 'micro' | 'data' | 'code'",
        defaultVal: "'body-md'",
        desc: '语义排版角色',
      },
      {
        name: 'weight',
        type: "'' | 'regular' | 'medium' | 'strong' | 'stronger'",
        defaultVal: "''",
        desc: '正交字重修饰符（覆写角色默认字重）',
      },
      {
        name: 'tone',
        type: "'default' | 'secondary' | 'tertiary' | 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'inherit'",
        defaultVal: "'default'",
        desc: '语义文本色彩',
      },
      {
        name: 'surface',
        type: "'solid' | 'acrylic'",
        defaultVal: "'solid'",
        desc: '设为 acrylic 时自动触发磨砂表面字重与对比度补偿',
      },
      {
        name: 'tabular',
        type: 'boolean',
        defaultVal: 'false',
        desc: '强制 tabular-nums lining-nums slashed-zero 等宽数字',
      },
      {
        name: 'measure',
        type: "'' | 'narrow' | 'normal' | 'wide'",
        defaultVal: "''",
        desc: '限制最佳阅读行长（45ch / 65ch / 78ch）',
      },
      {
        name: 'truncate',
        type: 'number',
        defaultVal: '0',
        desc: '截断行数（1 为单行省略，≥2 为多行 line-clamp）',
      },
      {
        name: 'balance / pretty / trim',
        type: 'boolean',
        defaultVal: 'false',
        desc: '标题平衡换行 / 段落防孤字 / text-box-trim 光学裁剪',
      },
    ],
    a11y: {
      keys: [],
      notes:
        '不占用原生 ARIA role 属性，可直接叠加 role="heading" aria-level="2" 保持文档大纲语义；全部字号基于 rem 响应 200% 浏览器缩放。',
    },
  },

  {
    slug: 'button',
    name: 'Button',
    tag: '<k-button>',
    className: 'KButton',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: 'Button 触发即时操作或表单提交，支持三种视觉层级与四种 Kerno 参数化几何形态。',
    guidance:
      '在同一视图区域内仅保留一个 accent 主按钮以建立清晰的视觉焦点；次要操作使用 standard，工具栏或轻量操作使用 subtle。基于 ElementInternals，可直接参与原生 <form> 提交与重置。',
    dos: [
      '使用简洁的动词短语描述动作结果（如“保存更改”“创建令牌”）。',
      '异步请求期间设置 loading 属性，防止重复提交并保持按钮宽度稳定。',
    ],
    donts: [
      '不要在同一个操作栏里并列放置多个 accent 按钮，削弱主操作层级。',
      '不要把页面跳转导航伪装成普通操作按钮，导航请使用链接或 <k-nav-item>。',
    ],
    previewHtml: `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px">
        <k-button variant="accent">Accent</k-button>
        <k-button variant="standard">Standard</k-button>
        <k-button variant="subtle">Subtle</k-button>
        <k-button variant="accent" shape="chamfer">Chamfer</k-button>
        <k-button variant="standard" loading>Loading</k-button>
        <k-button variant="standard" disabled>Disabled</k-button>
      </div>
    `,
    code: `<k-button variant="accent">Accent</k-button>
<k-button variant="standard">Standard</k-button>
<k-button variant="subtle">Subtle</k-button>
<k-button variant="accent" shape="chamfer">Chamfer</k-button>
<k-button variant="standard" loading>Loading</k-button>`,
    variantsHtml: `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">
        <k-button size="sm" variant="accent">Small (24px)</k-button>
        <k-button size="md" variant="accent">Medium (32px)</k-button>
        <k-button size="lg" variant="accent">Large (40px)</k-button>
        <k-button shape="rounded" variant="standard">Rounded</k-button>
        <k-button shape="chamfer" variant="standard">Chamfer</k-button>
        <k-button shape="scallop" variant="standard">Scallop</k-button>
        <k-button shape="notch" variant="standard">Notch</k-button>
      </div>
    `,
    props: [
      {
        name: 'variant',
        type: "'standard' | 'accent' | 'subtle'",
        defaultVal: "'standard'",
        desc: '按钮视觉层级',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        defaultVal: "'md'",
        desc: '控件高度（24px / 32px / 40px）',
      },
      {
        name: 'shape',
        type: "'rounded' | 'chamfer' | 'scallop' | 'notch'",
        defaultVal: "'rounded'",
        desc: '参数化几何轮廓',
      },
      {
        name: 'type',
        type: "'button' | 'submit' | 'reset'",
        defaultVal: "'button'",
        desc: '表单语义动作类型',
      },
      { name: 'loading', type: 'boolean', defaultVal: 'false', desc: '展示加载态并阻止重复点击' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', desc: '禁用交互与聚焦' },
    ],
    a11y: {
      keys: [
        ['Enter', '触发按钮点击事件或表单提交'],
        ['Space', '按下并在抬起时触发点击事件'],
      ],
      notes: '完整支持原生表单关联（ElementInternals），disabled 与 loading 态自动同步 ARIA 状态。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
      ariaTitle: 'Button pattern (W3C ARIA APG)',
    },
  },

  {
    slug: 'surface',
    name: 'Surface',
    tag: '<k-surface>',
    className: 'KSurface',
    pkg: '@kerno/effects',
    summary:
      'Surface 是 Kerno 的统一视觉渲染底座，集成了参数化几何裁剪、Acrylic 亚克力、Elevation、Reveal 光照与 Pressure 3D 按压。',
    guidance:
      '几乎所有卡片、浮层与自定义容器都可以直接基于 <k-surface> 构建，无需重复编写复杂的 Canvas 裁剪、阴影降级或指针光照追踪逻辑。',
    dos: [
      '在浮层与覆盖面板上组合 acrylic + elevation="3..5"，明确空间层级。',
      '通过 CSS 变量 --k-surface-bg / --k-surface-padding 定制外观，避免覆盖内部 Shadow DOM。',
    ],
    donts: ['不要在静态纯文本段落上滥用 pressure 或高阶 elevation，保持克制的层次感。'],
    previewHtml: `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px;width:100%">
        <k-surface shape="rounded" radius="10" elevation="2" reveal pressure style="--k-surface-padding:16px">
          <k-badge variant="neutral">rounded</k-badge>
          <div style="font-size:13px;font-weight:600;margin-top:8px">Rounded</div>
        </k-surface>
        <k-surface shape="chamfer" radius="12" elevation="2" reveal pressure style="--k-surface-padding:16px">
          <k-badge variant="accent">chamfer</k-badge>
          <div style="font-size:13px;font-weight:600;margin-top:8px">Chamfer 45°</div>
        </k-surface>
        <k-surface shape="scallop" radius="12" elevation="2" reveal pressure style="--k-surface-padding:16px">
          <k-badge variant="neutral">scallop</k-badge>
          <div style="font-size:13px;font-weight:600;margin-top:8px">Scallop</div>
        </k-surface>
        <k-surface shape="notch" radius="10" elevation="2" reveal pressure style="--k-surface-padding:16px">
          <k-badge variant="neutral">notch</k-badge>
          <div style="font-size:13px;font-weight:600;margin-top:8px">Notch</div>
        </k-surface>
      </div>
    `,
    code: `<k-surface shape="chamfer" radius="12" elevation="2" acrylic reveal pressure>
  <h3>Chamfer Surface</h3>
</k-surface>`,
    props: [
      {
        name: 'shape',
        type: "'rounded' | 'chamfer' | 'scallop' | 'notch'",
        defaultVal: "'rounded'",
        desc: '几何形状类型',
      },
      {
        name: 'radius',
        type: 'string',
        defaultVal: "'6'",
        desc: '数字或 1~4 值空格简写（如 "16 4"）',
      },
      {
        name: 'elevation',
        type: '0 | 1 | 2 | 3 | 4 | 5',
        defaultVal: '0',
        desc: '空间高度层级（异形自动切换 drop-shadow）',
      },
      {
        name: 'acrylic',
        type: 'boolean',
        defaultVal: 'false',
        desc: '开启亚克力背景模糊、叠色与 128×128 噪点',
      },
      {
        name: 'reduced-transparency',
        type: 'boolean',
        defaultVal: 'false',
        desc: '回退为不透明实心底色',
      },
      {
        name: 'reveal',
        type: 'boolean',
        defaultVal: 'false',
        desc: '开启指针追踪动态边框与表面光照',
      },
      {
        name: 'pressure',
        type: 'boolean',
        defaultVal: 'false',
        desc: '开启按压 3D 透视倾斜与下沉反馈',
      },
    ],
    a11y: {
      keys: [],
      notes: '自动尊重 prefers-reduced-motion 与 prefers-reduced-transparency 系统无障碍偏好。',
    },
  },

  {
    slug: 'alert',
    name: 'Alert',
    tag: '<k-alert>',
    className: 'KAlert',
    pkg: '@kerno/components',
    summary: 'Alert（InfoBar）在页面内容流中内联展示重要的系统状态、提示或告警信息。',
    guidance:
      '用于需要用户注意但不必打断当前操作流程的持久化反馈。对于操作成功后的短暂通知，请优先使用 <k-toast>。',
    dos: [
      '根据语义准确选择 info / success / warning / danger / neutral。',
      '仅在用户阅读后可以安全忽略时提供 closable 关闭按钮。',
    ],
    donts: ['不要在同一区块堆叠超过两条以上的告警条。'],
    previewHtml: `
      <div style="width:100%;max-width:540px;display:flex;flex-direction:column;gap:10px">
        <k-alert variant="info" title="Design Tokens Synced" closable>语义令牌已同步至所有 ShadowRoot 作用域。</k-alert>
        <k-alert variant="success" title="Build Passed">零运行时依赖产物构建通过。</k-alert>
        <k-alert variant="warning" title="Reduced Transparency">检测到低透明偏好，亚克力已回退为实心表面。</k-alert>
        <k-alert variant="danger" title="Validation Failed">请检查必填表单字段后重试。</k-alert>
      </div>
    `,
    code: `<k-alert variant="info" title="Design Tokens Synced" closable>
  语义令牌已同步至所有 ShadowRoot 作用域。
</k-alert>`,
    props: [
      {
        name: 'variant',
        type: "'info' | 'success' | 'warning' | 'danger' | 'neutral'",
        defaultVal: "'info'",
        desc: '语义状态变体',
      },
      { name: 'title', type: 'string', defaultVal: "''", desc: '告警标题' },
      { name: 'closable', type: 'boolean', defaultVal: 'false', desc: '是否显示关闭按钮' },
      {
        name: 'shape',
        type: "'rounded' | 'chamfer' | 'scallop' | 'notch'",
        defaultVal: "'rounded'",
        desc: '几何轮廓形态',
      },
    ],
    events: [
      {
        name: 'k-close',
        detail: 'Cancelable CustomEvent',
        desc: '点击关闭按钮时派发，可调用 preventDefault() 阻止关闭',
      },
    ],
    a11y: {
      keys: [['Enter / Space', '聚焦关闭按钮时关闭当前提示条']],
      notes: 'danger/warning 变体使用恰当的 ARIA live region，确保读屏及时播报。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/',
      ariaTitle: 'Alert pattern (W3C ARIA APG)',
    },
  },

  {
    slug: 'avatar',
    name: 'Avatar',
    tag: '<k-avatar>',
    className: 'KAvatar',
    pkg: '@kerno/primitives',
    summary: 'Avatar 以图形或首字母缩写代表用户、团队或实体，支持在线状态点与头像组溢出折叠。',
    guidance:
      '当头像图片不可用时，使用 initials 自动回退为高对比度首字母徽标；多人协作场景请使用 <k-avatar-group max="3">。',
    dos: ['始终为有意义的头像提供 alt 或 initials。'],
    donts: ['不要在纯装饰性头像上滥用状态点，状态点仅用于表达真实在线/忙碌状态。'],
    previewHtml: `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:18px">
        <k-avatar initials="AL" size="sm" status="online"></k-avatar>
        <k-avatar initials="GH" size="md" status="busy"></k-avatar>
        <k-avatar initials="KN" size="lg" status="away" shape="chamfer"></k-avatar>
        <k-avatar-group max="3">
          <k-avatar initials="A1"></k-avatar>
          <k-avatar initials="B2"></k-avatar>
          <k-avatar initials="C3"></k-avatar>
          <k-avatar initials="D4"></k-avatar>
          <k-avatar initials="E5"></k-avatar>
        </k-avatar-group>
      </div>
    `,
    code: `<k-avatar initials="KN" size="lg" status="online" shape="chamfer"></k-avatar>
<k-avatar-group max="3">
  <k-avatar initials="A1"></k-avatar>
  <k-avatar initials="B2"></k-avatar>
  <k-avatar initials="C3"></k-avatar>
  <k-avatar initials="D4"></k-avatar>
</k-avatar-group>`,
    props: [
      { name: 'src', type: 'string', defaultVal: "''", desc: '头像图片 URL' },
      { name: 'initials', type: 'string', defaultVal: "''", desc: '无图片时的首字母缩写' },
      {
        name: 'size',
        type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
        defaultVal: "'md'",
        desc: '头像尺寸',
      },
      {
        name: 'status',
        type: "'online' | 'busy' | 'away' | 'offline'",
        defaultVal: '—',
        desc: '右下角状态指示点',
      },
      {
        name: 'max (group)',
        type: 'number',
        defaultVal: '—',
        desc: '头像组最大展示数量，超出自动显示 +N',
      },
    ],
    a11y: { keys: [], notes: '通过 alt 属性提供无障碍替代文本。' },
  },

  {
    slug: 'badge',
    name: 'Badge',
    tag: '<k-badge>',
    className: 'KBadge',
    pkg: '@kerno/primitives',
    summary: 'Badge 用于展示紧凑的状态标签、分类标识或计数。',
    guidance: '徽章属于非交互式只读元信息；如需可勾选或可切换的标签，请使用 <k-chip>。',
    dos: ['保持文案简短（1~2 个词或数字）。'],
    donts: ['不要把长句子塞进 Badge。'],
    previewHtml: `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px">
        <k-badge variant="neutral">Neutral</k-badge>
        <k-badge variant="accent">Accent</k-badge>
        <k-badge variant="success">Success</k-badge>
        <k-badge variant="warning">Warning</k-badge>
        <k-badge variant="danger">Danger</k-badge>
        <k-badge variant="accent" pill>v1.0 Pill</k-badge>
      </div>
    `,
    code: `<k-badge variant="accent" pill>v1.0 Pill</k-badge>`,
    props: [
      {
        name: 'variant',
        type: "'neutral' | 'accent' | 'success' | 'warning' | 'danger'",
        defaultVal: "'neutral'",
        desc: '语义色变体',
      },
      { name: 'pill', type: 'boolean', defaultVal: 'false', desc: '胶囊圆角样式' },
    ],
    a11y: { keys: [], notes: '状态色彩搭配清晰文案，不单纯依赖颜色传达信息。' },
  },

  {
    slug: 'breadcrumb',
    name: 'Breadcrumb',
    tag: '<k-breadcrumb>',
    className: 'KBreadcrumb',
    pkg: '@kerno/components',
    summary: 'Breadcrumb 展示当前页面在层级结构中的位置，支持长路径自动省略折叠。',
    guidance: '当应用具有 3 层及以上清晰层级时使用面包屑；末项自动标记为 aria-current="page"。',
    dos: ['路径超过 4 级时设置 max-items 自动折叠中间节点。'],
    donts: ['不要将面包屑用作主导航栏。'],
    previewHtml: `
      <k-breadcrumb max-items="4">
        <k-breadcrumb-item href="#home">Kerno</k-breadcrumb-item>
        <k-breadcrumb-item href="#design">Design language</k-breadcrumb-item>
        <k-breadcrumb-item href="#components">Components</k-breadcrumb-item>
        <k-breadcrumb-item href="#nav">Navigation</k-breadcrumb-item>
        <k-breadcrumb-item>Breadcrumb</k-breadcrumb-item>
      </k-breadcrumb>
    `,
    code: `<k-breadcrumb max-items="4">
  <k-breadcrumb-item href="#home">Kerno</k-breadcrumb-item>
  <k-breadcrumb-item href="#components">Components</k-breadcrumb-item>
  <k-breadcrumb-item>Breadcrumb</k-breadcrumb-item>
</k-breadcrumb>`,
    props: [
      { name: 'separator', type: 'string', defaultVal: "'/'", desc: '自定义分隔符' },
      {
        name: 'max-items',
        type: 'number',
        defaultVal: '—',
        desc: '超出时自动折叠中间路径，点击省略号展开',
      },
    ],
    events: [
      { name: 'k-breadcrumb-select', detail: '{ href: string }', desc: '点击面包屑项时触发' },
    ],
    a11y: {
      keys: [['Tab / Enter', '在路径链接间移动并激活']],
      notes: '自动渲染 <nav aria-label="Breadcrumb"> 并在末项标记 aria-current="page"。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/',
      ariaTitle: 'Breadcrumb pattern (W3C ARIA APG)',
    },
  },

  {
    slug: 'dialog',
    name: 'Dialog',
    tag: '<k-dialog>',
    className: 'KDialog',
    pkg: '@kerno/components',
    summary:
      'Dialog 基于原生 <dialog> 与 Top Layer 构建模态/非模态对话框，原生支持 Acrylic 材质与背景 inert。',
    guidance:
      '仅在需要用户立即做出确认或完成独立子任务时使用模态对话框；展示大段配置表单时优先考虑 <k-drawer>。',
    dos: ['为对话框提供明确的 label 标题与清晰的主/次操作按钮。'],
    donts: ['避免从对话框内部再嵌套打开另一个模态对话框。'],
    previewHtml: `
      <div style="display:flex;gap:10px;align-items:center">
        <k-button id="doc-open-dialog" variant="accent">打开 Acrylic Dialog</k-button>
        <k-dialog id="doc-dialog" label="发布设计令牌版本" modal acrylic>
          <p style="margin:0 0 16px;font-size:13.5px;color:var(--k-color-fg-secondary)">
            确认将当前 @kerno/tokens 变更同步至所有工作区应用？
          </p>
          <div style="display:flex;justify-content:flex-end;gap:8px">
            <k-button id="doc-dialog-cancel" variant="standard" size="sm">取消</k-button>
            <k-button id="doc-dialog-ok" variant="accent" size="sm">确认发布</k-button>
          </div>
        </k-dialog>
      </div>
    `,
    code: `<k-dialog id="my-dialog" label="发布设计令牌版本" modal acrylic>
  <p>确认同步变更？</p>
  <k-button variant="accent">确认发布</k-button>
</k-dialog>`,
    props: [
      {
        name: 'open',
        type: 'boolean',
        defaultVal: 'false',
        desc: '控制显示/隐藏，也可用 .show() / .close()',
      },
      { name: 'label', type: 'string', defaultVal: "''", desc: '对话框标题与 aria-label' },
      {
        name: 'modal',
        type: 'boolean',
        defaultVal: 'true',
        desc: '模态模式（自动锁定滚动并 inert 背景）',
      },
      { name: 'acrylic', type: 'boolean', defaultVal: 'false', desc: '启用亚克力半透明背景' },
      { name: 'close-on-escape', type: 'boolean', defaultVal: 'true', desc: '按 Escape 关闭' },
    ],
    events: [
      { name: 'k-open', detail: 'CustomEvent', desc: '对话框打开后派发' },
      { name: 'k-close', detail: 'CustomEvent', desc: '对话框关闭后派发' },
      { name: 'k-request-close', detail: '{ source: string }', desc: '用户请求关闭时触发，可取消' },
    ],
    a11y: {
      keys: [
        ['Esc', '关闭对话框并将焦点还原至触发按钮'],
        ['Tab', '在对话框内部循环聚焦（背景自动 inert）'],
      ],
      notes: '基于浏览器原生 Top Layer <dialog> 实现，免去 z-index 层级冲突。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
      ariaTitle: 'Dialog (Modal) pattern (W3C ARIA APG)',
    },
    mount: (root) => {
      const dlg = root.querySelector<KDialog>('#doc-dialog');
      root.querySelector('#doc-open-dialog')?.addEventListener('click', () => dlg?.show());
      root.querySelector('#doc-dialog-cancel')?.addEventListener('click', () => dlg?.close());
      root.querySelector('#doc-dialog-ok')?.addEventListener('click', () => {
        dlg?.close();
        toast.success('已确认发布设计令牌', { placement: 'top-end', acrylic: true });
      });
    },
  },

  {
    slug: 'drawer',
    name: 'Drawer',
    tag: '<k-drawer>',
    className: 'KDrawer',
    pkg: '@kerno/components',
    summary:
      'Drawer 是从屏幕四边滑入的原生 <dialog> 抽屉面板，适合导航菜单、属性检查器与复杂编辑表单。',
    guidance: '相比居中 Dialog，Drawer 更适合保留主画面上下文并承载较长的垂直内容列表。',
    dos: ['右侧抽屉用于详情与属性检查器，左侧抽屉用于移动端导航。'],
    donts: ['不要在全屏抽屉中嵌套多余的模态弹窗。'],
    previewHtml: `
      <div style="display:flex;flex-wrap:wrap;gap:10px">
        <k-button id="doc-drawer-right" variant="accent">右侧 Acrylic 抽屉</k-button>
        <k-button id="doc-drawer-bottom" variant="standard">底部抽屉</k-button>
        <k-drawer id="doc-drawer" placement="right" size="sm" label="Surface Inspector" acrylic>
          <p style="margin:0 0 14px;font-size:13.5px;color:var(--k-color-fg-secondary)">
            基于原生 Top Layer 渲染，自带背景 inert 与平滑滑入动效。
          </p>
          <k-button id="doc-drawer-close" variant="accent" size="sm">关闭抽屉</k-button>
        </k-drawer>
      </div>
    `,
    code: `<k-drawer placement="right" size="sm" label="Surface Inspector" acrylic>
  <p>抽屉内容</p>
</k-drawer>`,
    props: [
      {
        name: 'placement',
        type: "'right' | 'left' | 'top' | 'bottom'",
        defaultVal: "'right'",
        desc: '滑入方向',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg' | 'full'",
        defaultVal: "'md'",
        desc: '抽屉宽度或高度预设',
      },
      { name: 'acrylic', type: 'boolean', defaultVal: 'false', desc: '启用亚克力材质' },
    ],
    events: [{ name: 'k-request-close', detail: 'Cancelable CustomEvent', desc: '请求关闭时触发' }],
    a11y: { keys: [['Esc', '关闭抽屉并还原焦点']], notes: '模态打开时自动隔离页面底层交互。' },
    mount: (root) => {
      const drw = root.querySelector<KDrawer>('#doc-drawer');
      root.querySelector('#doc-drawer-right')?.addEventListener('click', () => {
        if (!drw) return;
        drw.placement = 'right';
        drw.show();
      });
      root.querySelector('#doc-drawer-bottom')?.addEventListener('click', () => {
        if (!drw) return;
        drw.placement = 'bottom';
        drw.show();
      });
      root.querySelector('#doc-drawer-close')?.addEventListener('click', () => drw?.close());
    },
  },

  {
    slug: 'tabs',
    name: 'Tabs',
    tag: '<k-tabs>',
    className: 'KTabs',
    pkg: '@kerno/components',
    summary: 'Tabs 在同一视图区域内切换多组并列内容面板，自动维护 WAI-ARIA 关联。',
    guidance:
      '适用于同层级、相互独立的内容分组切换；如果仅切换单一状态值或过滤条件，请使用 <k-segmented-control>。',
    dos: ['保持每个 Tab 标签在 1~2 个词以内。'],
    donts: ['不要把 Tabs 当作跨页面的主路由导航。'],
    previewHtml: `
      <div style="width:100%;max-width:520px">
        <k-tabs value="tokens">
          <k-tab slot="nav" value="tokens">Tokens</k-tab>
          <k-tab slot="nav" value="effects">Effects</k-tab>
          <k-tab slot="nav" value="primitives">Primitives</k-tab>
          <k-tab-panel value="tokens"><p style="margin:12px 0 0;font-size:13.5px;color:var(--k-color-fg-secondary)">类型安全的语义变量与浅色/深色主题引擎。</p></k-tab-panel>
          <k-tab-panel value="effects"><p style="margin:12px 0 0;font-size:13.5px;color:var(--k-color-fg-secondary)">Parametric Shape、Acrylic、Elevation、Reveal 与 Pressure。</p></k-tab-panel>
          <k-tab-panel value="primitives"><p style="margin:12px 0 0;font-size:13.5px;color:var(--k-color-fg-secondary)">19 个零依赖表单关联基础控件。</p></k-tab-panel>
        </k-tabs>
      </div>
    `,
    code: `<k-tabs value="tokens">
  <k-tab slot="nav" value="tokens">Tokens</k-tab>
  <k-tab slot="nav" value="effects">Effects</k-tab>
  <k-tab-panel value="tokens">Tokens 内容</k-tab-panel>
  <k-tab-panel value="effects">Effects 内容</k-tab-panel>
</k-tabs>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", desc: '当前激活的选项卡 value' },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        defaultVal: "'horizontal'",
        desc: '排列方向',
      },
      {
        name: 'activation',
        type: "'auto' | 'manual'",
        defaultVal: "'auto'",
        desc: '方向键切换时是否立即激活面板',
      },
    ],
    events: [{ name: 'k-tab-change', detail: '{ value: string }', desc: '切换激活项时触发' }],
    a11y: {
      keys: [
        ['← / →', '在水平选项卡间移动焦点'],
        ['Home / End', '跳至首个或末个选项卡'],
      ],
      notes: '自动生成并绑定 aria-controls 与 aria-labelledby。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/',
      ariaTitle: 'Tabs pattern (W3C ARIA APG)',
    },
  },

  {
    slug: 'input',
    name: 'Input',
    tag: '<k-input>',
    className: 'KInput',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: 'Input 是表单关联的单行文本输入控件，内置一键清空、密码可见性切换与原生约束校验。',
    guidance: '搭配 <k-form-field> 使用以获得自动标签聚焦与实时校验消息展示。',
    dos: ['为搜索或过滤输入启用 clearable。'],
    donts: ['多行长文本请使用 <k-textarea>，纯数值步进请使用 <k-number-input>。'],
    previewHtml: `
      <div style="width:100%;max-width:360px;display:flex;flex-direction:column;gap:12px">
        <k-input placeholder="搜索设计令牌..." clearable></k-input>
        <k-input type="password" value="kerno-secret" password-toggle></k-input>
        <k-input placeholder="Chamfer 切角输入框" shape="chamfer"></k-input>
      </div>
    `,
    code: `<k-input placeholder="搜索设计令牌..." clearable></k-input>
<k-input type="password" password-toggle></k-input>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", desc: '输入值' },
      {
        name: 'type',
        type: 'string',
        defaultVal: "'text'",
        desc: '原生输入类型（text/password/email/url 等）',
      },
      { name: 'clearable', type: 'boolean', defaultVal: 'false', desc: '非空时显示清空按钮' },
      { name: 'password-toggle', type: 'boolean', defaultVal: 'false', desc: '密码显隐切换按钮' },
      {
        name: 'shape',
        type: "'rounded' | 'chamfer' | 'scallop' | 'notch'",
        defaultVal: "'rounded'",
        desc: '几何轮廓',
      },
    ],
    a11y: {
      keys: [['Tab', '聚焦输入区与右侧操作按钮']],
      notes: '完整接入原生 FormData 与 Constraint Validation API。',
    },
  },

  {
    slug: 'switch',
    name: 'Switch',
    tag: '<k-switch>',
    className: 'KSwitch',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: 'Switch 用于即时生效的二元开关设置（开启 / 关闭）。',
    guidance:
      '当选项切换后无需点击“保存”即可立即生效时使用 Switch；若需要随表单批量提交，优先使用 <k-checkbox>。',
    dos: ['使用清晰的肯定式标签描述开启状态（如“启用亚克力材质”）。'],
    donts: ['不要在标签中使用双重否定表述。'],
    previewHtml: `
      <div style="display:flex;flex-direction:column;gap:12px">
        <k-switch checked>Acrylic 亚克力表面</k-switch>
        <k-switch>Reveal 指针光照</k-switch>
        <k-switch disabled>Disabled 禁用开关</k-switch>
      </div>
    `,
    code: `<k-switch checked>Acrylic 亚克力表面</k-switch>`,
    props: [
      { name: 'checked', type: 'boolean', defaultVal: 'false', desc: '当前开关状态' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultVal: "'md'", desc: '开关尺寸' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', desc: '禁用交互' },
    ],
    a11y: {
      keys: [['Space / Enter', '切换开关状态']],
      notes: '使用 role="switch" 与 aria-checked。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/',
      ariaTitle: 'Switch pattern (W3C ARIA APG)',
    },
  },

  {
    slug: 'slider',
    name: 'Slider',
    tag: '<k-slider>',
    className: 'KSlider',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: 'Slider 允许用户在连续或离散数值区间内拖动选择精确值。',
    guidance:
      '适合调节模糊半径、透明度、音量等具有实时视觉反馈的参数；精确数字录入请配合 <k-number-input>。',
    dos: ['启用 show-value 与 unit 让用户实时看到当前数值与单位。'],
    donts: ['避免在没有数值提示的超大跨度区间里单独使用滑块。'],
    previewHtml: `
      <div style="width:100%;max-width:380px;display:flex;flex-direction:column;gap:16px">
        <k-slider label="Acrylic Blur" min="0" max="40" value="24" unit="px" show-value></k-slider>
        <k-slider label="Tint Opacity" min="0" max="100" step="5" value="55" unit="%" show-value></k-slider>
      </div>
    `,
    code: `<k-slider label="Acrylic Blur" min="0" max="40" value="24" unit="px" show-value></k-slider>`,
    props: [
      { name: 'value', type: 'number', defaultVal: '0', desc: '当前数值' },
      { name: 'min / max / step', type: 'number', defaultVal: '0 / 100 / 1', desc: '范围与步长' },
      { name: 'label / unit', type: 'string', defaultVal: "''", desc: '标签与单位后缀' },
      { name: 'show-value', type: 'boolean', defaultVal: 'false', desc: '实时展示数值读数' },
    ],
    a11y: {
      keys: [
        ['← / → / ↑ / ↓', '按步长微调数值'],
        ['Home / End', '跳至最小值或最大值'],
      ],
      notes: '完整实现 WAI-ARIA Slider 角色与 aria-valuenow / min / max。',
      ariaUrl: 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/',
      ariaTitle: 'Slider pattern (W3C ARIA APG)',
    },
  },

  {
    slug: 'segmented-control',
    name: 'Segmented control',
    tag: '<k-segmented-control>',
    className: 'KSegmentedControl',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: 'Segmented control 以动态滑动指示条在 2~5 个互斥选项之间快速切换。',
    guidance: '非常适合视图模式切换（列表/网格）、主题切换（Light/Dark/Auto）与数据时间跨度筛选。',
    dos: ['选项数量保持在 2~5 个之间且文本等长。'],
    donts: ['超过 5 个选项请改用 <k-select> 或 <k-tabs>。'],
    previewHtml: `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px">
        <k-segmented-control value="chamfer" variant="accent">
          <k-option value="rounded">Rounded</k-option>
          <k-option value="chamfer">Chamfer</k-option>
          <k-option value="scallop">Scallop</k-option>
          <k-option value="notch">Notch</k-option>
        </k-segmented-control>
        <k-segmented-control value="day" variant="surface" size="sm">
          <k-option value="day">24H</k-option>
          <k-option value="week">7D</k-option>
          <k-option value="month">30D</k-option>
        </k-segmented-control>
      </div>
    `,
    code: `<k-segmented-control value="chamfer" variant="accent">
  <k-option value="rounded">Rounded</k-option>
  <k-option value="chamfer">Chamfer</k-option>
  <k-option value="notch">Notch</k-option>
</k-segmented-control>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", desc: '当前选中项' },
      {
        name: 'variant',
        type: "'accent' | 'surface'",
        defaultVal: "'surface'",
        desc: '高亮滑块视觉风格',
      },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        defaultVal: "'horizontal'",
        desc: '布局方向',
      },
      { name: 'full-width', type: 'boolean', defaultVal: 'false', desc: '均分父容器宽度' },
    ],
    events: [{ name: 'k-change', detail: '{ value: string }', desc: '选中值变化时派发' }],
    a11y: { keys: [['← / →', '切换相邻选项']], notes: '采用单选组键盘漫游与动态测算过渡动画。' },
  },

  {
    slug: 'stepper',
    name: 'Stepper',
    tag: '<k-stepper>',
    className: 'KStepper',
    pkg: '@kerno/components',
    summary: 'Stepper 将多步骤流程可视化为带 Accent 进度连接线的向导步骤条。',
    guidance: '适合发布流程、初始化配置或分步表单，让用户随时清楚当前所处阶段。',
    dos: ['为每个步骤提供简短标题与一句话说明。'],
    donts: ['步骤超过 5 步时建议改为垂直方向 orientation="vertical"。'],
    previewHtml: `
      <div style="width:100%;max-width:560px;display:flex;flex-direction:column;gap:16px">
        <k-stepper id="doc-stepper" active="1">
          <k-stepper-step label="Tokens" description="配置语义主题"></k-stepper-step>
          <k-stepper-step label="Surface" description="选择几何形态"></k-stepper-step>
          <k-stepper-step label="Ship" description="零依赖构建"></k-stepper-step>
        </k-stepper>
        <div style="display:flex;justify-content:center;gap:8px">
          <k-button id="doc-step-prev" size="sm" variant="standard">上一步</k-button>
          <k-button id="doc-step-next" size="sm" variant="accent">下一步</k-button>
        </div>
      </div>
    `,
    code: `<k-stepper active="1">
  <k-stepper-step label="Tokens" description="配置语义主题"></k-stepper-step>
  <k-stepper-step label="Surface" description="选择几何形态"></k-stepper-step>
  <k-stepper-step label="Ship" description="零依赖构建"></k-stepper-step>
</k-stepper>`,
    props: [
      { name: 'active', type: 'number', defaultVal: '0', desc: '当前激活步骤索引（0-based）' },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        defaultVal: "'horizontal'",
        desc: '步骤条排列方向',
      },
      {
        name: 'allow-next-steps-select',
        type: 'boolean',
        defaultVal: 'false',
        desc: '是否允许直接跳至未完成步骤',
      },
    ],
    events: [{ name: 'k-step-change', detail: '{ active: number }', desc: '步骤索引变化时触发' }],
    a11y: {
      keys: [['Enter / Space', '激活允许跳转的步骤']],
      notes: '自动标注已完成、进行中与待处理状态。',
    },
    mount: (root) => {
      const st = root.querySelector<KStepper>('#doc-stepper');
      root.querySelector('#doc-step-prev')?.addEventListener('click', () => {
        if (st) st.active = Math.max(0, st.active - 1);
      });
      root.querySelector('#doc-step-next')?.addEventListener('click', () => {
        if (st) st.active = Math.min(3, st.active + 1);
      });
    },
  },

  {
    slug: 'ring-progress',
    name: 'Ring progress',
    tag: '<k-ring-progress>',
    className: 'KRingProgress',
    pkg: '@kerno/charts',
    summary: 'Ring progress 是零依赖多段 SVG 环形进度图，支持中心 KPI 插槽与分段悬停事件。',
    guidance: '适用于配额占比、存储分布或健康度仪表盘指标。',
    dos: ['在中心插槽放置简短 KPI 数字与单位。'],
    donts: ['分段超过 5 段时请改用 <k-bar-chart> 或 <k-distribution-bar>。'],
    previewHtml: `
      <k-ring-progress id="doc-ring" size="150" thickness="14" round-caps>
        <div style="text-align:center">
          <div style="font-size:22px;font-weight:700">84%</div>
          <div style="font-size:11px;color:var(--k-color-fg-tertiary)">Quota</div>
        </div>
      </k-ring-progress>
    `,
    code: `<k-ring-progress size="150" thickness="14" round-caps>
  <strong>84%</strong>
</k-ring-progress>`,
    props: [
      {
        name: 'sections',
        type: 'Array<{ value, color, label }>',
        defaultVal: '[]',
        desc: '多段进度配置',
      },
      {
        name: 'size / thickness',
        type: 'number',
        defaultVal: '120 / 12',
        desc: '外径与环宽（px）',
      },
      { name: 'round-caps', type: 'boolean', defaultVal: 'false', desc: '圆角端点' },
    ],
    events: [{ name: 'k-section-hover', detail: '{ section }', desc: '悬停分段时触发' }],
    a11y: { keys: [], notes: 'SVG 语义化标记并提供可读中心文本。' },
    mount: (root) => {
      const ring = root.querySelector<KRingProgress>('#doc-ring');
      if (ring) {
        ring.sections = [
          { value: 42, color: '#2a52d9', label: 'Compute' },
          { value: 26, color: '#1f8457', label: 'Storage' },
          { value: 16, color: '#f0a000', label: 'Network' },
        ];
      }
    },
  },

  {
    slug: 'bar-chart',
    name: 'Bar chart',
    tag: '<k-bar-chart>',
    className: 'KBarChart',
    pkg: '@kerno/charts',
    summary: 'Bar chart 是零依赖 SVG 柱状/条形图组件，支持分组与堆叠多系列、图例交互和悬停提示框。',
    guidance: '无需引入第三方图表库即可在 Kerno 应用中呈现清晰的高对比度对比数据。',
    dos: ['多系列对比时启用图例交互，允许用户聚焦单一指标。'],
    donts: ['连续高频时间序列趋势请优先使用 <k-sparkline>。'],
    previewHtml: `<k-bar-chart id="doc-bar-chart" mode="grouped" style="width:100%;max-width:520px;height:220px;display:block"></k-bar-chart>`,
    code: `<k-bar-chart mode="grouped"></k-bar-chart>`,
    props: [
      {
        name: 'orientation',
        type: "'vertical' | 'horizontal'",
        defaultVal: "'vertical'",
        desc: '柱状图或条形图',
      },
      {
        name: 'mode',
        type: "'grouped' | 'stacked'",
        defaultVal: "'grouped'",
        desc: '分组或堆叠模式',
      },
    ],
    events: [
      { name: 'k-bar-click', detail: '{ category, series, value }', desc: '点击柱条时触发' },
      { name: 'k-bar-hover', detail: '{ category, series, value }', desc: '悬停柱条时触发' },
    ],
    a11y: { keys: [], notes: '原生 SVG 渲染，颜色遵循 Kerno 语义调色板。' },
    mount: (root) => {
      const chart = root.querySelector<KBarChart>('#doc-bar-chart') as unknown as Record<
        string,
        unknown
      > | null;
      if (chart) {
        chart.categories = ['Tokens', 'Core', 'Effects', 'Primitives', 'Components'];
        chart.series = [
          { key: 'modules', label: 'Modules', color: '#2a52d9', values: [10, 8, 7, 19, 44] },
          { key: 'tests', label: 'Tests', color: '#1f8457', values: [14, 18, 22, 36, 52] },
        ];
      }
    },
  },

  {
    slug: 'toast',
    name: 'Toast',
    tag: '<k-toast>',
    className: 'KToast',
    pkg: '@kerno/components',
    summary:
      'Toast 通过 Top Layer 通知栈展示轻量非阻塞反馈，支持六方位停靠、Acrylic 与悬停暂停倒计时。',
    guidance:
      '使用命令式 toast.info / success / warning / danger 快速触发，无需在页面中手动维护弹窗状态。',
    dos: ['保持标题与描述简短，重要可撤回操作可附加 actionLabel。'],
    donts: ['不要用 Toast 展示需要用户长时间查阅的错误详情，请改用 <k-alert>。'],
    previewHtml: `
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">
        <k-button id="doc-toast-info" variant="standard">Info Toast</k-button>
        <k-button id="doc-toast-success" variant="accent">Success Toast</k-button>
        <k-button id="doc-toast-warn" variant="standard">Warning Toast</k-button>
      </div>
    `,
    code: `import { toast } from '@kerno/components';

toast.success('Deployment Complete', {
  placement: 'top-end',
  acrylic: true,
  description: 'Kerno bundle published with zero dependencies.',
});`,
    props: [
      {
        name: 'placement',
        type: "'top-start' | 'top-center' | 'top-end' | 'bottom-*'",
        defaultVal: "'bottom-end'",
        desc: '通知栈停靠方位',
      },
      { name: 'acrylic', type: 'boolean', defaultVal: 'false', desc: '启用亚克力背景模糊' },
      {
        name: 'duration',
        type: 'number',
        defaultVal: '4000',
        desc: '自动关闭毫秒数（悬停自动暂停）',
      },
    ],
    a11y: {
      keys: [],
      notes: '通过 ARIA status/alert live region 播报，悬停或聚焦自动暂停倒计时。',
    },
    mount: (root) => {
      root.querySelector('#doc-toast-info')?.addEventListener('click', () => {
        toast.info('Tokens Synchronized', {
          placement: 'top-end',
          acrylic: true,
          description: '已同步至全部 ShadowRoot。',
        });
      });
      root.querySelector('#doc-toast-success')?.addEventListener('click', () => {
        toast.success('Build Succeeded', {
          placement: 'top-end',
          acrylic: true,
          description: '零第三方运行时依赖。',
        });
      });
      root.querySelector('#doc-toast-warn')?.addEventListener('click', () => {
        toast.warning('Hover to Pause', {
          placement: 'top-end',
          acrylic: true,
          description: '鼠标移入可暂停倒计时。',
        });
      });
    },
  },

  {
    slug: 'data-grid',
    name: 'Data grid',
    tag: '<k-data-grid>',
    className: 'KDataGrid',
    pkg: '@kerno/components',
    summary: 'Data grid 是面向万级数据的高性能虚拟滚动网格，支持拖拽列宽、排序、全局过滤与行多选。',
    guidance:
      '当行数超过百行或需要列宽拖拽与固定视口虚拟滚动时使用 <k-data-grid>；常规轻量表格使用 <k-table>。',
    dos: ['为高频扫描列设置合理的固定宽度与右对齐（如数值/耗时列）。'],
    donts: ['避免在单元格内渲染过重的嵌套交互表单。'],
    previewHtml: `<k-data-grid id="doc-grid" selectable style="width:100%;height:240px;display:block"></k-data-grid>`,
    code: `<k-data-grid id="grid" selectable style="height:320px"></k-data-grid>`,
    props: [
      {
        name: 'columns',
        type: 'DataGridColumn[]',
        defaultVal: '[]',
        desc: '列定义（width/sortable/resizable/render）',
      },
      { name: 'data', type: 'T[]', defaultVal: '[]', desc: '支持 10,000+ 行 60fps 虚拟滚动数据' },
      { name: 'filter', type: 'string', defaultVal: "''", desc: '实时全局过滤关键词' },
      { name: 'selectable', type: 'boolean', defaultVal: 'false', desc: '启用行多选复选框' },
    ],
    events: [
      { name: 'k-sort-change', detail: '{ key, direction }', desc: '列排序变化时触发' },
      { name: 'k-selection-change', detail: '{ selectedKeys }', desc: '选中行变化时触发' },
      { name: 'k-column-resize', detail: '{ key, width }', desc: '拖拽调整列宽时触发' },
    ],
    a11y: { keys: [['↑ / ↓', '滚动与浏览数据行']], notes: '提供标准网格角色与列排序状态播报。' },
    mount: (root) => {
      const grid = root.querySelector<KDataGrid<Record<string, unknown>>>('#doc-grid');
      if (grid) {
        grid.columns = [
          { key: 'id', title: 'ID', width: 100, sortable: true, resizable: true },
          { key: 'pkg', title: 'Package', width: 170, sortable: true, resizable: true },
          { key: 'modules', title: 'Modules', width: 100, align: 'right', sortable: true },
          { key: 'status', title: 'Status', width: 110 },
        ];
        grid.data = [
          { id: 'KR-01', pkg: '@kerno/tokens', modules: 10, status: 'Ready' },
          { id: 'KR-02', pkg: '@kerno/core', modules: 8, status: 'Ready' },
          { id: 'KR-03', pkg: '@kerno/effects', modules: 7, status: 'Ready' },
          { id: 'KR-04', pkg: '@kerno/primitives', modules: 19, status: 'Ready' },
          { id: 'KR-05', pkg: '@kerno/components', modules: 44, status: 'Ready' },
        ];
      }
    },
  },
];

/* ============================================================================
 * Compact live specs for all remaining Kerno components so every single item
 * in the sidebar has a real live preview, code block, props table & a11y note!
 * ============================================================================ */
interface CompactSpec {
  slug: string;
  name: string;
  tag: string;
  className: string;
  pkg:
    | '@kerno/effects'
    | '@kerno/primitives'
    | '@kerno/components'
    | '@kerno/tiles'
    | '@kerno/charts'
    | '@kerno/business-marketing'
    | '@kerno/business-health';
  formAssociated?: boolean;
  summary: string;
  guidance: string;
  previewHtml: string;
  code: string;
  props: PropDoc[];
  mount?: (root: HTMLElement) => void;
}

const COMPACT_SPECS: CompactSpec[] = [
  {
    slug: 'autocomplete',
    name: 'Autocomplete',
    tag: '<k-autocomplete>',
    className: 'KAutocomplete',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '表单关联可搜索 Combobox，支持选项过滤、自定义输入与 Acrylic Top Layer 下拉。',
    guidance: '适合从较长选项列表中通过键入关键词快速定位目标值。',
    previewHtml: `<k-autocomplete placeholder="输入搜索 Kerno 包..." clearable style="width:280px"><k-option value="@kerno/tokens">@kerno/tokens</k-option><k-option value="@kerno/core">@kerno/core</k-option><k-option value="@kerno/effects">@kerno/effects</k-option><k-option value="@kerno/primitives">@kerno/primitives</k-option><k-option value="@kerno/components">@kerno/components</k-option></k-autocomplete>`,
    code: `<k-autocomplete placeholder="输入搜索..." clearable>\n  <k-option value="@kerno/tokens">@kerno/tokens</k-option>\n  <k-option value="@kerno/effects">@kerno/effects</k-option>\n</k-autocomplete>`,
    props: [
      {
        name: 'clearable / allow-custom',
        type: 'boolean',
        defaultVal: 'false',
        desc: '清空按钮 / 允许提交非列表自定义值',
      },
      { name: 'acrylic', type: 'boolean', defaultVal: 'false', desc: '下拉浮层启用亚克力材质' },
    ],
  },
  {
    slug: 'card',
    name: 'Card',
    tag: '<k-card>',
    className: 'KCard',
    pkg: '@kerno/components',
    summary: '基于 <k-surface> 封装的结构化卡片容器，支持标题栏与全套视觉特效。',
    guidance: '用于聚合同一实体的相关信息与操作，可开启 interactive 获得可点击反馈。',
    previewHtml: `<k-card title="Kerno Surface Card" shape="chamfer" elevation="2" reveal pressure interactive style="width:320px"><p style="margin:0;font-size:13px;color:var(--k-color-fg-secondary)">内置 Chamfer 切角、Reveal 指针光照与 3D 按压反馈。</p></k-card>`,
    code: `<k-card title="Kerno Surface Card" shape="chamfer" elevation="2" reveal pressure interactive>\n  卡片正文内容\n</k-card>`,
    props: [
      { name: 'title', type: 'string', defaultVal: "''", desc: '卡片标题' },
      {
        name: 'shape / elevation / acrylic / reveal / pressure',
        type: 'SurfaceProps',
        defaultVal: '—',
        desc: '透传至底层 <k-surface>',
      },
    ],
  },
  {
    slug: 'cascader',
    name: 'Cascader',
    tag: '<k-cascader>',
    className: 'KCascader',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '表单关联多列级联选择器，支持 click/hover 展开与跨列方向键导航。',
    guidance: '适用于地区、组织架构或集群拓扑等多级树形路径选择。',
    previewHtml: `<k-cascader id="doc-cascader" placeholder="选择区域 / 集群..." clearable style="width:280px"></k-cascader>`,
    code: `<k-cascader placeholder="选择区域 / 集群..." clearable></k-cascader>`,
    props: [
      { name: 'options', type: 'CascaderOption[]', defaultVal: '[]', desc: '树形级联选项' },
      {
        name: 'expand-trigger',
        type: "'click' | 'hover'",
        defaultVal: "'click'",
        desc: '子列展开方式',
      },
    ],
    mount: (root) => {
      const el = root.querySelector('#doc-cascader') as unknown as { options?: unknown } | null;
      if (el) {
        el.options = [
          {
            value: 'cn',
            label: 'China',
            children: [
              { value: 'sh', label: 'Shanghai' },
              { value: 'cs', label: 'Changsha' },
            ],
          },
          { value: 'jp', label: 'Japan', children: [{ value: 'tyo', label: 'Tokyo' }] },
        ];
      }
    },
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    tag: '<k-checkbox>',
    className: 'KCheckbox',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '表单关联复选框，支持选中、未选中与 indeterminate 半选态。',
    guidance: '用于多选列表或需要用户明确勾选确认的表单条款。',
    previewHtml: `<div style="display:flex;gap:18px;flex-wrap:wrap"><k-checkbox checked>Checked</k-checkbox><k-checkbox indeterminate>Indeterminate</k-checkbox><k-checkbox>Unchecked</k-checkbox><k-checkbox disabled>Disabled</k-checkbox></div>`,
    code: `<k-checkbox checked>Checked</k-checkbox>\n<k-checkbox indeterminate>Indeterminate</k-checkbox>`,
    props: [
      {
        name: 'checked / indeterminate',
        type: 'boolean',
        defaultVal: 'false',
        desc: '选中态与半选态',
      },
      {
        name: 'required / disabled',
        type: 'boolean',
        defaultVal: 'false',
        desc: '必填校验与禁用态',
      },
    ],
  },
  {
    slug: 'chip',
    name: 'Chip',
    tag: '<k-chip>',
    className: 'KChip',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '可勾选芯片开关，配套 <k-chip-group> 支持单选与多选协调。',
    guidance: '适合筛选标签、兴趣主题或紧凑多选选项。',
    previewHtml: `<k-chip-group multiple><k-chip value="tokens" checked>Tokens</k-chip><k-chip value="acrylic" checked>Acrylic</k-chip><k-chip value="reveal">Reveal</k-chip><k-chip value="motion">Motion</k-chip></k-chip-group>`,
    code: `<k-chip-group multiple>\n  <k-chip value="tokens" checked>Tokens</k-chip>\n  <k-chip value="acrylic">Acrylic</k-chip>\n</k-chip-group>`,
    props: [
      {
        name: 'variant',
        type: "'outline' | 'filled' | 'light'",
        defaultVal: "'outline'",
        desc: '芯片外观变体',
      },
      {
        name: 'multiple / pill',
        type: 'boolean',
        defaultVal: 'false',
        desc: '多选协调 / 胶囊圆角',
      },
    ],
  },
  {
    slug: 'color-picker',
    name: 'Color picker',
    tag: '<k-color-picker>',
    className: 'KColorPicker',
    pkg: '@kerno/components',
    formAssociated: true,
    summary:
      'Kerno 结构化色彩仪表盘：融合参数化几何轮廓、亚克力与动态色光晕、十字准星光谱台、实时 5 阶明暗阶梯条、A/B 对比还原、WCAG 2.1 对比度遥测、RGB/HSV/HSL 分段检查器及和谐配色推荐。',
    guidance:
      '面向设计系统与主题定制场景；支持 shape="chamfer" 与 acrylic 融入 Kerno 表面语言，展开检查器即可精确调校三套色彩空间或一键探索和谐配色。',
    previewHtml: `<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start;justify-content:center"><k-color-picker value="#00ffaa" heading="Brand Accent" shape="chamfer" acrylic with-actions></k-color-picker><k-color-input value="#00ffaa" format="hex" clearable acrylic style="width:240px"></k-color-input></div>`,
    code: `<k-color-picker value="#00ffaa" heading="Brand Accent" shape="chamfer" acrylic with-actions></k-color-picker>\n<k-color-input value="#00ffaa" format="hex" clearable acrylic></k-color-input>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "'#0d9488'", desc: '颜色值' },
      {
        name: 'format',
        type: "'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla'",
        defaultVal: "'hex'",
        desc: '输出格式',
      },
      {
        name: 'shape',
        type: "'rounded' | 'chamfer' | 'scallop' | 'notch'",
        defaultVal: "'rounded'",
        desc: 'Kerno 参数化几何外框形态',
      },
      {
        name: 'acrylic / bare',
        type: 'boolean',
        defaultVal: 'false',
        desc: '启用亚克力半透明表面 / 无外框嵌入模式',
      },
      {
        name: 'heading',
        type: 'string',
        defaultVal: "''",
        desc: '顶部标题文案（搭配实时 H/S 坐标遥测）',
      },
      {
        name: 'more-expanded / hide-more',
        type: 'boolean',
        defaultVal: 'false',
        desc: '展开或隐藏 RGB/HSV/HSL 通道检查器与和谐配色栏',
      },
      {
        name: 'with-actions / with-alpha',
        type: 'boolean',
        defaultVal: 'false',
        desc: '底部完成/取消操作栏与不透明度控制',
      },
    ],
  },
  {
    slug: 'command',
    name: 'Command',
    tag: '<k-command>',
    className: 'KCommand',
    pkg: '@kerno/components',
    summary:
      '全局 ⌘K 命令面板与内嵌模糊搜索列表，本官网左上角的 Search / 即由真实 <k-command> 驱动。',
    guidance: '为高频键盘用户提供全站页面跳转、主题切换与快捷命令入口。',
    previewHtml: `<k-button id="doc-cmd-open" variant="accent">唤起全站 Command Palette (⌘K)</k-button>`,
    code: `<k-command shortcut="mod+k" acrylic>\n  <k-command-group heading="Navigation">\n    <k-command-item value="home">Design principles</k-command-item>\n  </k-command-group>\n</k-command>`,
    props: [
      { name: 'shortcut', type: 'string', defaultVal: "'mod+k'", desc: '全局唤起快捷键' },
      {
        name: 'inline / acrylic',
        type: 'boolean',
        defaultVal: 'false',
        desc: '内嵌模式 / 亚克力材质',
      },
    ],
    mount: (root) => {
      root.querySelector('#doc-cmd-open')?.addEventListener('click', () => {
        (document.getElementById('site-command') as { show?: () => void } | null)?.show?.();
      });
    },
  },
  {
    slug: 'copy-button',
    name: 'Copy button',
    tag: '<k-copy-button>',
    className: 'KCopyButton',
    pkg: '@kerno/components',
    summary: '剪贴板复制按钮，点击后自动切换 copied 成功状态并在 timeout 后还原。',
    guidance: '常用于代码块右上角、Token 变量名与安装命令复制。',
    previewHtml: `<div style="display:flex;align-items:center;gap:12px"><code class="inline-code">pnpm add @kerno/tokens</code><k-copy-button value="pnpm add @kerno/tokens"></k-copy-button></div>`,
    code: `<k-copy-button value="pnpm add @kerno/tokens" timeout="2000"></k-copy-button>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", desc: '要复制的文本内容' },
      { name: 'timeout', type: 'number', defaultVal: '1800', desc: '成功态持续毫秒数' },
    ],
  },
  {
    slug: 'date-picker',
    name: 'Date picker',
    tag: '<k-date-picker>',
    className: 'KDatePicker',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '零依赖表单关联日期选择器，支持单日与区间模式及日/月/年三视图。',
    guidance: '无需引入 date-fns 或 dayjs，自带完整键盘网格导航与 Acrylic Top Layer 弹层。',
    previewHtml: `<k-date-picker placeholder="选择日期..." acrylic style="width:260px"></k-date-picker>`,
    code: `<k-date-picker mode="single" placeholder="选择日期..." acrylic></k-date-picker>`,
    props: [
      { name: 'mode', type: "'single' | 'range'", defaultVal: "'single'", desc: '单选或日期区间' },
      { name: 'min / max', type: 'string', defaultVal: '—', desc: '可选日期上下界 (YYYY-MM-DD)' },
    ],
  },
  {
    slug: 'distribution-bar',
    name: 'Distribution bar',
    tag: '<k-distribution-bar>',
    className: 'KDistributionBar',
    pkg: '@kerno/charts',
    summary: '多段占比条，展示不同分类在总量中的相对比例。',
    guidance: '适合磁盘占用、组件包体积占比或状态分布统计。',
    previewHtml: `<k-distribution-bar id="doc-dist-bar" show-legend show-percent style="width:100%;max-width:480px;display:block"></k-distribution-bar>`,
    code: `<k-distribution-bar show-legend show-percent></k-distribution-bar>`,
    props: [
      {
        name: 'segments',
        type: 'Array<{ key, label, value, color }>',
        defaultVal: '[]',
        desc: '分段占比数据',
      },
      {
        name: 'show-legend / show-percent',
        type: 'boolean',
        defaultVal: 'false',
        desc: '展示图例与百分比',
      },
    ],
    mount: (root) => {
      const el = root.querySelector<KDistributionBar>('#doc-dist-bar');
      if (el) {
        el.segments = [
          { key: 'comp', label: 'Components', value: 44, color: '#2a52d9' },
          { key: 'prim', label: 'Primitives', value: 19, color: '#1f8457' },
          { key: 'fx', label: 'Effects', value: 7, color: '#f0a000' },
        ];
      }
    },
  },
  {
    slug: 'dropdown',
    name: 'Dropdown',
    tag: '<k-dropdown>',
    className: 'KDropdown',
    pkg: '@kerno/components',
    summary: '浮层下拉菜单（配合 <k-menu> / <k-menu-item>），支持方向键循环导航与焦点自动还原。',
    guidance: '用于收纳次要操作列表，保持工具栏整洁。',
    previewHtml: `<k-dropdown><k-button slot="trigger" variant="standard">操作菜单 ▾</k-button><k-menu><k-menu-item value="edit">编辑配置</k-menu-item><k-menu-item value="dup">复制副本</k-menu-item><k-menu-item value="del">移除项</k-menu-item></k-menu></k-dropdown>`,
    code: `<k-dropdown>\n  <k-button slot="trigger">操作菜单</k-button>\n  <k-menu>\n    <k-menu-item value="edit">编辑配置</k-menu-item>\n  </k-menu>\n</k-dropdown>`,
    props: [
      {
        name: 'open / placement',
        type: 'boolean / string',
        defaultVal: 'false / bottom-start',
        desc: '展开状态与弹出方位',
      },
    ],
  },
  {
    slug: 'empty-state',
    name: 'Empty state',
    tag: '<k-empty-state>',
    className: 'KEmptyState',
    pkg: '@kerno/components',
    summary: '空状态引导视图，在列表无数据或筛选无结果时提供清晰说明与下一步动作。',
    guidance: '提供简短原因与一个明确的可执行按钮（如“清除筛选”或“新建项目”）。',
    previewHtml: `<k-empty-state title="暂无匹配令牌" description="尝试调整搜索关键词或切换分类过滤器。"><k-button variant="accent" size="sm">重置筛选</k-button></k-empty-state>`,
    code: `<k-empty-state title="暂无匹配令牌" description="尝试调整搜索关键词。">\n  <k-button variant="accent" size="sm">重置筛选</k-button>\n</k-empty-state>`,
    props: [
      {
        name: 'title / description / icon',
        type: 'string',
        defaultVal: "''",
        desc: '空状态标题、说明与图标',
      },
    ],
  },
  {
    slug: 'form',
    name: 'Form',
    tag: '<k-form>',
    className: 'KForm',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '声明式表单编排容器，协调原生与 Kerno 表单控件，提供顶部错误汇总与提交锁定。',
    guidance: '配合 <k-form-field> 与所有表单关联 Primitives 即可自动完成约束校验与数据收集。',
    previewHtml: `<k-form style="width:100%;max-width:360px"><k-form-field label="项目名称" required><k-input name="project" required placeholder="输入名称..."></k-input></k-form-field><k-button type="submit" variant="accent" size="sm" style="margin-top:8px">校验提交</k-button></k-form>`,
    code: `<k-form layout="vertical">\n  <k-form-field label="项目名称" required>\n    <k-input name="project" required></k-input>\n  </k-form-field>\n  <k-button type="submit" variant="accent">提交</k-button>\n</k-form>`,
    props: [
      {
        name: 'layout',
        type: "'vertical' | 'horizontal' | 'grid'",
        defaultVal: "'vertical'",
        desc: '表单排布模式',
      },
      { name: 'loading', type: 'boolean', defaultVal: 'false', desc: '提交中锁定全部子控件' },
    ],
  },
  {
    slug: 'form-field',
    name: 'Form field',
    tag: '<k-form-field>',
    className: 'KFormField',
    pkg: '@kerno/components',
    summary: '表单字段标签容器，点击标签自动聚焦内部控件并实时展示原生 validationMessage。',
    guidance: '为每个输入控件提供清晰的 label、可选 help 提示与错误反馈。',
    previewHtml: `<k-form-field label="API Key" help="用于验证工作区发布权限" required style="width:320px"><k-input required placeholder="kn_live_..."></k-input></k-form-field>`,
    code: `<k-form-field label="API Key" help="用于验证权限" required>\n  <k-input required></k-input>\n</k-form-field>`,
    props: [
      {
        name: 'label / help / error / required',
        type: 'string / boolean',
        defaultVal: '—',
        desc: '标签、帮助文本、错误文案与必填标记',
      },
    ],
  },
  {
    slug: 'hover-card',
    name: 'Hover card',
    tag: '<k-hover-card>',
    className: 'KHoverCard',
    pkg: '@kerno/components',
    summary: '交互式悬停预览卡片，鼠标移入卡片体保持常驻可点击。',
    guidance: '适用于用户信息卡、文档链接预览或图标说明浮层。',
    previewHtml: `<k-hover-card acrylic><k-button slot="trigger" variant="subtle">悬停预览 @kerno/effects</k-button><div style="padding:12px;max-width:240px;font-size:12.5px"><strong>@kerno/effects</strong><p style="margin:6px 0 0;color:var(--k-color-fg-secondary)">Shape、Surface、Acrylic、Elevation、Reveal 与 Pressure 视觉引擎。</p></div></k-hover-card>`,
    code: `<k-hover-card acrylic>\n  <k-button slot="trigger">悬停预览</k-button>\n  <div>预览卡片内容</div>\n</k-hover-card>`,
    props: [
      {
        name: 'open-delay / close-delay / acrylic',
        type: 'number / boolean',
        defaultVal: '200 / 150 / false',
        desc: '延迟毫秒与亚克力材质',
      },
    ],
  },
  {
    slug: 'icon',
    name: 'Icon',
    tag: '<k-icon>',
    className: 'KIcon',
    pkg: '@kerno/primitives',
    summary:
      '统一 SVG 图标容器，内置 98 枚采用 Kerno 45° 切角几何语言的常用矢量图标（涵盖导航、网关/Mesh、硬件诊断、语音媒体与系统操作），并支持 registerIcon(name, svg) 按需扩展。',
    guidance:
      '遵循 16×16 光学栅格与 1.5px 统一线宽，装饰性图标可省略 label；独立图标按钮必须传入语义化 label。点击下方任意图标即可复制对应标签。',
    previewHtml: `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <k-input id="doc-icon-filter" placeholder="搜索内置图标（如 mesh / bluetooth / waveform / cpu）..." clearable style="flex:1;min-width:220px"></k-input>
          <k-badge id="doc-icon-count" variant="accent"></k-badge>
        </div>
        <div id="doc-icon-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;max-height:280px;overflow:auto;padding:2px"></div>
      </div>
    `,
    code: `<!-- 直接使用内置 Kerno 切角几何图标 -->
<k-icon name="home" size="md"></k-icon>
<k-icon name="waveform" size="md"></k-icon>
<k-icon name="bluetooth" size="md"></k-icon>
<k-icon name="mesh" size="md"></k-icon>
<k-icon name="terminal" size="md"></k-icon>
<k-icon name="settings" size="md"></k-icon>

<!-- 按需注册自定义图标 -->
import { registerIcon } from '@kerno/primitives';
registerIcon('custom-mark', '<svg viewBox="0 0 16 16">...</svg>');`,
    props: [
      {
        name: 'name / size / label / spin',
        type: 'IconName / IconSize / string / boolean',
        defaultVal: "'' / 'md' / '' / false",
        desc: '内置图标名（带 TS 自动补全）、尺寸、无障碍标签与旋转动画',
      },
    ],
    mount: (root) => {
      const grid = root.querySelector<HTMLElement>('#doc-icon-grid');
      const count = root.querySelector<HTMLElement>('#doc-icon-count');
      const filter = root.querySelector<KInput>('#doc-icon-filter');
      if (!grid) return;

      registerKernoIcons();
      const allNames = listIcons();
      const render = (keyword = '') => {
        const q = keyword.trim().toLowerCase();
        const items = q ? allNames.filter((n) => n.toLowerCase().includes(q)) : allNames;
        if (count) count.textContent = `${items.length} / ${allNames.length}`;
        grid.innerHTML = items
          .map(
            (name) =>
              `<button type="button" data-icon="${name}" title="点击复制 <k-icon name=&quot;${name}&quot;></k-icon>" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 6px;border:1px solid var(--k-color-stroke-default);border-radius:6px;background:var(--k-color-bg-subtle);color:var(--k-color-fg-primary);cursor:pointer;font-size:11px;line-height:1.2"><k-icon name="${name}" size="lg"></k-icon><span style="color:var(--k-color-fg-secondary);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${name}</span></button>`,
          )
          .join('');
      };

      render();
      filter?.addEventListener('input', () => render(filter.value));
      grid.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-icon]');
        const name = btn?.dataset.icon;
        if (!name) return;
        const snippet = `<k-icon name="${name}"></k-icon>`;
        navigator.clipboard?.writeText(snippet).catch(() => {});
        toast.info(`已复制 ${snippet}`, { placement: 'top-end', acrylic: true, duration: 2000 });
      });
    },
  },
  {
    slug: 'indicator',
    name: 'Indicator',
    tag: '<k-indicator>',
    className: 'KIndicator',
    pkg: '@kerno/primitives',
    summary: '9 方位角标包裹器，支持计数、镂空描边与 processing 脉冲波纹。',
    guidance: '用于头像未读数、消息红点或实时同步状态提示。',
    previewHtml: `<div style="display:flex;gap:24px;align-items:center"><k-indicator label="9" variant="danger" with-border><k-avatar initials="KN" size="lg"></k-avatar></k-indicator><k-indicator variant="success" processing with-border><k-button variant="standard">Sync Active</k-button></k-indicator></div>`,
    code: `<k-indicator label="9" variant="danger" with-border>\n  <k-avatar initials="KN"></k-avatar>\n</k-indicator>`,
    props: [
      {
        name: 'position / label / variant / processing',
        type: 'string / boolean',
        defaultVal: "'top-end'",
        desc: '方位、计数文本、语义色与脉冲波纹',
      },
    ],
  },
  {
    slug: 'kbd',
    name: 'Kbd',
    tag: '<k-kbd>',
    className: 'KKbd',
    pkg: '@kerno/primitives',
    summary: '语义化键盘按键展示组件，带立体下沿与等宽字体。',
    guidance: '用于快捷键提示、命令面板与无障碍文档。',
    previewHtml: `<div style="display:flex;align-items:center;gap:8px"><k-kbd>⌘</k-kbd><span>+</span><k-kbd>K</k-kbd><span style="margin:0 8px;color:var(--k-color-fg-tertiary)">或</span><k-kbd>/</k-kbd></div>`,
    code: `<k-kbd>⌘</k-kbd> + <k-kbd>K</k-kbd>`,
    props: [
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", defaultVal: "'sm'", desc: '按键尺寸' },
    ],
  },
  {
    slug: 'list',
    name: 'List',
    tag: '<k-list>',
    className: 'KList',
    pkg: '@kerno/components',
    summary: '列表视图，带左侧 Accent 激活指示条与单选/多选键盘漫游。',
    guidance: '适合侧边列表、设置项或轻量记录集合。',
    previewHtml: `<k-list selection="single" bordered divided style="width:100%;max-width:340px"><k-list-item value="tokens" selected>@kerno/tokens — 设计令牌</k-list-item><k-list-item value="effects">@kerno/effects — 视觉引擎</k-list-item><k-list-item value="primitives">@kerno/primitives — 基础控件</k-list-item></k-list>`,
    code: `<k-list selection="single" bordered divided>\n  <k-list-item value="tokens" selected>@kerno/tokens</k-list-item>\n</k-list>`,
    props: [
      {
        name: 'selection / bordered / divided / dense',
        type: 'string / boolean',
        defaultVal: "'none'",
        desc: '选择模式与视觉密度',
      },
    ],
  },
  {
    slug: 'loading-overlay',
    name: 'Loading overlay',
    tag: '<k-loading-overlay>',
    className: 'KLoadingOverlay',
    pkg: '@kerno/components',
    summary: '局部容器毛玻璃加载遮罩，隔离底层交互并清晰传达加载状态。',
    guidance: '放置在 position: relative 的卡片或表格容器内，局部刷新数据时不阻断整个页面。',
    previewHtml: `<div style="position:relative;width:300px;height:110px;border:1px solid var(--k-color-stroke-default);border-radius:8px;padding:16px"><div>底层卡片内容区域</div><k-loading-overlay visible acrylic label="Syncing tokens..."></k-loading-overlay></div>`,
    code: `<k-loading-overlay visible acrylic label="Syncing tokens..."></k-loading-overlay>`,
    props: [
      {
        name: 'visible / acrylic / label',
        type: 'boolean / string',
        defaultVal: 'false',
        desc: '显隐、亚克力模糊与提示文本',
      },
    ],
  },
  {
    slug: 'multi-select',
    name: 'Multi select',
    tag: '<k-multi-select>',
    className: 'KMultiSelect',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '表单关联可搜索多选下拉，内嵌可移除标签芯片与 Acrylic 复选列表。',
    guidance: '当多选选项较多且需要搜索过滤时优先使用。',
    previewHtml: `<k-multi-select searchable clearable placeholder="选择目标框架..." style="width:300px"><k-option value="web" selected>Web Components</k-option><k-option value="react">React</k-option><k-option value="vue">Vue 3</k-option><k-option value="svelte">Svelte</k-option></k-multi-select>`,
    code: `<k-multi-select searchable clearable>\n  <k-option value="web" selected>Web Components</k-option>\n  <k-option value="react">React</k-option>\n</k-multi-select>`,
    props: [
      {
        name: 'searchable / max-values / hide-picked-options',
        type: 'boolean / number',
        defaultVal: 'true',
        desc: '搜索过滤、上限与隐藏已选项',
      },
    ],
  },
  {
    slug: 'sidebar',
    name: 'Sidebar',
    tag: '<k-sidebar>',
    className: 'KSidebar',
    pkg: '@kerno/components',
    summary:
      '可组合的侧栏布局容器（<aside>），内置固定 header/footer 插槽、独立滚动主体，以及 sticky、bordered、acrylic 与 collapsed 状态。',
    guidance:
      '遵循 Kerno 职责分离原则：<k-sidebar> 只负责侧栏容器与表面材质，不绑定任何特定内容。搭配 <k-nav> 即构成桌面端侧边导航（本官网左侧边栏即由此组合驱动），搭配 <k-tree> 可作文件树面板，设为 placement="end" 也可作右侧检查器。',
    previewHtml: `
      <div style="width:100%;max-width:300px;height:360px;border:1px solid var(--k-color-stroke-default);border-radius:10px;overflow:hidden;display:flex">
        <k-sidebar label="示例侧栏" width="100%" style="height:100%">
          <div slot="header" style="display:flex;align-items:center;justify-content:space-between">
            <strong style="font-size:13.5px">Kerno Studio</strong>
            <k-badge variant="accent">v0.5</k-badge>
          </div>
          <k-nav value="overview" orientation="vertical" label="示例导航">
            <k-nav-group label="Workspace" open>
              <k-nav-item value="overview">Overview</k-nav-item>
              <k-nav-item value="tokens">Design Tokens</k-nav-item>
            </k-nav-group>
            <k-nav-group label="Components" open>
              <k-nav-group label="Layout" variant="subtle" open>
                <span slot="suffix" style="font-size:11px;color:var(--k-color-fg-tertiary)">2</span>
                <k-nav-item value="sidebar">Sidebar</k-nav-item>
                <k-nav-item value="surface">Surface</k-nav-item>
              </k-nav-group>
              <k-nav-group label="Navigation" variant="subtle">
                <span slot="suffix" style="font-size:11px;color:var(--k-color-fg-tertiary)">2</span>
                <k-nav-item value="nav">Nav</k-nav-item>
                <k-nav-item value="tabs">Tabs</k-nav-item>
              </k-nav-group>
            </k-nav-group>
          </k-nav>
          <div slot="footer" style="font-size:12px;color:var(--k-color-fg-tertiary)">
            Composable · @kerno/components
          </div>
        </k-sidebar>
      </div>
    `,
    code: `<k-sidebar label="主导航" sticky bordered>
  <div slot="header">Brand &amp; Search</div>

  <k-nav value="overview" orientation="vertical">
    <k-nav-group label="Components" open>
      <k-nav-item value="sidebar">Sidebar</k-nav-item>
      <k-nav-item value="nav">Nav</k-nav-item>
    </k-nav-group>
  </k-nav>

  <div slot="footer">@kerno/system</div>
</k-sidebar>`,
    props: [
      {
        name: 'placement',
        type: "'start' | 'end'",
        defaultVal: "'start'",
        desc: '侧栏方位（配合 bordered 自动决定右边框或左边框）',
      },
      {
        name: 'sticky / bordered / acrylic',
        type: 'boolean',
        defaultVal: 'false / true / false',
        desc: '吸顶 100vh、边线分隔与亚克力磨砂材质',
      },
      {
        name: 'collapsed',
        type: 'boolean',
        defaultVal: 'false',
        desc: '收起态（宽度平滑过渡至 --k-sidebar-collapsed-width 并自动 inert）',
      },
      {
        name: 'width',
        type: 'string',
        defaultVal: "'268px'",
        desc: '侧栏宽度（亦可用 --k-sidebar-width 控制）',
      },
    ],
  },
  {
    slug: 'nav',
    name: 'Nav',
    tag: '<k-nav>',
    className: 'KNav',
    pkg: '@kerno/components',
    summary:
      '导航栏与嵌套导航树容器（配套 <k-nav-group> 与 <k-nav-item>），自动维护激活项 aria-current="page"、折叠分组与键盘漫游。',
    guidance:
      '横向摆放用于顶部导航条；设为 orientation="vertical" 并放入 <k-sidebar> 或 <k-drawer> 即构成桌面/移动端侧边导航，支持任意层级的 <k-nav-group> 折叠与 revealActive() 自动展开。',
    previewHtml: `<div style="display:flex;flex-direction:column;gap:16px;width:100%;max-width:340px"><k-nav value="principles" orientation="horizontal"><k-nav-item value="principles">Principles</k-nav-item><k-nav-item value="tokens">Tokens</k-nav-item><k-nav-item value="components">Components</k-nav-item></k-nav><k-nav value="sidebar" orientation="vertical"><k-nav-group label="Foundation" open><k-nav-item value="sidebar">Sidebar</k-nav-item><k-nav-item value="nav">Nav</k-nav-item></k-nav-group></k-nav></div>`,
    code: `<k-nav value="sidebar" orientation="vertical">\n  <k-nav-group label="Foundation" open>\n    <k-nav-item value="sidebar">Sidebar</k-nav-item>\n    <k-nav-item value="nav">Nav</k-nav-item>\n  </k-nav-group>\n</k-nav>`,
    props: [
      {
        name: 'value / orientation / label',
        type: 'string',
        defaultVal: "'' / 'horizontal' / ''",
        desc: '当前激活项、排列方向与无障碍标签',
      },
      {
        name: 'label / open / collapsible / variant (<k-nav-group>)',
        type: 'string / boolean',
        defaultVal: "'' / false / true / 'default'",
        desc: '折叠分组标题、展开态、是否可折叠与二级紧凑样式 variant="subtle"',
      },
    ],
  },
  {
    slug: 'number-input',
    name: 'Number input',
    tag: '<k-number-input>',
    className: 'KNumberInput',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '数值步进输入框，支持范围限制、小数精度、长按连发与键盘步进。',
    guidance: '用于精确数字参数（如圆角像素、数量、端口号）。',
    previewHtml: `<k-number-input value="12" min="0" max="64" step="2" style="width:180px"></k-number-input>`,
    code: `<k-number-input value="12" min="0" max="64" step="2"></k-number-input>`,
    props: [
      {
        name: 'value / min / max / step / precision',
        type: 'number',
        defaultVal: '—',
        desc: '数值、边界、步长与小数精度',
      },
    ],
  },
  {
    slug: 'pagination',
    name: 'Pagination',
    tag: '<k-pagination>',
    className: 'KPagination',
    pkg: '@kerno/components',
    summary: '分页器组件，内置智能省略号区间计算与同色系 Accent 当前页反馈。',
    guidance: '用于表格、搜索结果或商品列表的分页浏览。',
    previewHtml: `<k-pagination page="3" total="120" page-size="10" show-edges show-total></k-pagination>`,
    code: `<k-pagination page="3" total="120" page-size="10" show-edges show-total></k-pagination>`,
    props: [
      {
        name: 'page / total / page-size / show-edges / show-total',
        type: 'number / boolean',
        defaultVal: '1 / 0 / 10',
        desc: '分页参数与首尾页按钮',
      },
    ],
  },
  {
    slug: 'pin-input',
    name: 'Pin input',
    tag: '<k-pin-input>',
    className: 'KPinInput',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: 'OTP / 验证码多格输入，支持整段粘贴分发、自动前进与退格回退。',
    guidance: '用于双因素认证、邮箱校验码或短授权码输入。',
    previewHtml: `<k-pin-input length="6" type="number"></k-pin-input>`,
    code: `<k-pin-input length="6" type="number"></k-pin-input>`,
    props: [
      {
        name: 'length / type / mask',
        type: 'number / string / boolean',
        defaultVal: "4 / 'number' / false",
        desc: '格数、字符类型与掩码',
      },
    ],
  },
  {
    slug: 'popover',
    name: 'Popover',
    tag: '<k-popover>',
    className: 'KPopover',
    pkg: '@kerno/components',
    summary: '锚点自动翻转定位气泡浮层，支持 Acrylic 材质与点击外部关闭。',
    guidance: '适合承载轻量筛选器、快捷设置或富文本说明。',
    previewHtml: `<k-popover acrylic><k-button slot="trigger" variant="standard">打开 Popover</k-button><div style="padding:14px;width:220px;font-size:13px"><strong>Quick Filter</strong><p style="margin:6px 0 0;color:var(--k-color-fg-secondary)">自动根据视口边缘翻转定位。</p></div></k-popover>`,
    code: `<k-popover acrylic>\n  <k-button slot="trigger">打开 Popover</k-button>\n  <div>浮层内容</div>\n</k-popover>`,
    props: [
      {
        name: 'open / placement / offset / acrylic',
        type: 'boolean / string / number',
        defaultVal: "'bottom'",
        desc: '定位与材质配置',
      },
    ],
  },
  {
    slug: 'progress',
    name: 'Progress',
    tag: '<k-progress>',
    className: 'KProgress',
    pkg: '@kerno/components',
    summary: '线性进度条，支持确定百分比进度与 indeterminate 不确定循环态。',
    guidance: '用于文件上传、编译构建或批量同步进度展示。',
    previewHtml: `<div style="width:100%;max-width:380px;display:flex;flex-direction:column;gap:14px"><k-progress value="68" max="100"></k-progress><k-progress indeterminate></k-progress></div>`,
    code: `<k-progress value="68" max="100"></k-progress>\n<k-progress indeterminate></k-progress>`,
    props: [
      {
        name: 'value / max / indeterminate / variant',
        type: 'number / boolean / string',
        defaultVal: '0 / 100 / false',
        desc: '进度数值与不确定态',
      },
    ],
  },
  {
    slug: 'radio-group',
    name: 'Radio group',
    tag: '<k-radio-group>',
    className: 'KRadioGroup',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '表单关联单选组，支持水平/垂直排布与方向键漫游。',
    guidance: '当选项少于 5 个且希望全部选项一眼可见时优先使用 Radio group。',
    previewHtml: `<k-radio-group name="mode" value="chamfer" orientation="horizontal"><k-radio value="rounded">Rounded</k-radio><k-radio value="chamfer">Chamfer</k-radio><k-radio value="notch">Notch</k-radio></k-radio-group>`,
    code: `<k-radio-group name="mode" value="chamfer" orientation="horizontal">\n  <k-radio value="rounded">Rounded</k-radio>\n  <k-radio value="chamfer">Chamfer</k-radio>\n</k-radio-group>`,
    props: [
      {
        name: 'name / value / orientation',
        type: 'string',
        defaultVal: "'vertical'",
        desc: '表单字段名、选中值与方向',
      },
    ],
  },
  {
    slug: 'range-slider',
    name: 'Range slider',
    tag: '<k-range-slider>',
    className: 'KRangeSlider',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '双端区间滑块，支持防碰撞最小间距（min-range）与独立双滑块键盘步进。',
    guidance: '适合价格区间、耗时阈值或时间段过滤。',
    previewHtml: `<k-range-slider min="0" max="500" step="10" min-range="40" style="width:100%;max-width:360px"></k-range-slider>`,
    code: `<k-range-slider min="0" max="500" step="10" min-range="40"></k-range-slider>`,
    props: [
      {
        name: 'min / max / step / min-range',
        type: 'number',
        defaultVal: '0 / 100 / 1 / 0',
        desc: '区间范围与防碰撞最小距离',
      },
    ],
  },
  {
    slug: 'rating',
    name: 'Rating',
    tag: '<k-rating>',
    className: 'KRating',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '星级评分控件，支持半星等分（fractions）、悬停预览与清除。',
    guidance: '适用于满意度打分或内容评级。',
    previewHtml: `<k-rating value="4.5" count="5" fractions="2" clearable></k-rating>`,
    code: `<k-rating value="4.5" count="5" fractions="2" clearable></k-rating>`,
    props: [
      {
        name: 'value / count / fractions / readonly',
        type: 'number / boolean',
        defaultVal: '0 / 5 / 1 / false',
        desc: '分值、星数、等分粒度与只读态',
      },
    ],
  },
  {
    slug: 'scroll-view',
    name: 'Scroll view',
    tag: '<k-scroll-view>',
    className: 'KScrollView',
    pkg: '@kerno/components',
    summary: '原生滚动 + 覆盖式 Fluent / Minimal 滚动条，支持平滑滑行与标记点悬停预览。',
    guidance: '用于长代码面板、日志视图或需要自定义精致滚动条的容器。',
    previewHtml: `<k-scroll-view variant="fluent" style="width:100%;max-width:420px;height:140px;border:1px solid var(--k-color-stroke-default);border-radius:6px;padding:12px"><div style="height:360px;font-size:13px;color:var(--k-color-fg-secondary)">滚动查看覆盖式 Fluent 滚动条交互效果。<br><br>支持 fluent / classic / minimal 三种变体。</div></k-scroll-view>`,
    code: `<k-scroll-view variant="fluent" style="height:240px">...</k-scroll-view>`,
    props: [
      {
        name: 'variant / indicator / snap',
        type: 'string / boolean',
        defaultVal: "'fluent' / 'auto'",
        desc: '滚动条风格与显隐模式',
      },
    ],
  },
  {
    slug: 'select',
    name: 'Select',
    tag: '<k-select>',
    className: 'KSelect',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '表单关联下拉选择器，支持键盘快速定位与原生 FormData 绑定。',
    guidance: '选项超过 5 个时使用 Select 替代 Radio group。',
    previewHtml: `<k-select value="web" style="width:240px"><k-option value="web">Web Components</k-option><k-option value="react">React</k-option><k-option value="vue">Vue 3</k-option><k-option value="svelte">Svelte</k-option></k-select>`,
    code: `<k-select value="web">\n  <k-option value="web">Web Components</k-option>\n  <k-option value="react">React</k-option>\n</k-select>`,
    props: [
      {
        name: 'value / placeholder / size / disabled',
        type: 'string / boolean',
        defaultVal: "'' / '' / 'md'",
        desc: '当前值、占位符与尺寸',
      },
    ],
  },
  {
    slug: 'separator',
    name: 'Separator',
    tag: '<k-separator>',
    className: 'KSeparator',
    pkg: '@kerno/primitives',
    summary: '水平或垂直语义分隔线，清晰划分内容区块。',
    guidance: '适度使用分隔线，优先通过留白建立层级。',
    previewHtml: `<div style="width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px"><span>区块 A</span><k-separator></k-separator><span>区块 B</span></div>`,
    code: `<k-separator orientation="horizontal"></k-separator>`,
    props: [
      {
        name: 'orientation / decorative',
        type: "'horizontal' | 'vertical' / boolean",
        defaultVal: "'horizontal'",
        desc: '方向与是否纯装饰',
      },
    ],
  },
  {
    slug: 'skeleton',
    name: 'Skeleton',
    tag: '<k-skeleton>',
    className: 'KSkeleton',
    pkg: '@kerno/components',
    summary: '骨架屏占位组件，在异步数据返回前保持页面结构稳定避免布局抖动。',
    guidance: '尽量让骨架屏尺寸贴合真实内容轮廓。',
    previewHtml: `<div style="width:100%;max-width:340px;display:flex;gap:12px;align-items:center"><k-skeleton variant="circular" width="44px" height="44px"></k-skeleton><div style="flex:1;display:flex;flex-direction:column;gap:8px"><k-skeleton variant="text" width="70%" height="14px"></k-skeleton><k-skeleton variant="text" width="100%" height="12px"></k-skeleton></div></div>`,
    code: `<k-skeleton variant="circular" width="44px" height="44px"></k-skeleton>\n<k-skeleton variant="text" width="70%"></k-skeleton>`,
    props: [
      {
        name: 'variant / effect / width / height',
        type: 'string',
        defaultVal: "'text' / 'pulse'",
        desc: '形状、脉动动画与尺寸',
      },
    ],
  },
  {
    slug: 'sparkline',
    name: 'Sparkline',
    tag: '<k-sparkline>',
    className: 'KSparkline',
    pkg: '@kerno/charts',
    summary: '迷你趋势图，支持 line / area / bars 三种变体与点悬停交互。',
    guidance: '适合嵌入 KPI 卡片或表格单元格展示近期趋势。',
    previewHtml: `<k-sparkline id="doc-spark" variant="area" style="width:260px;height:64px;display:block"></k-sparkline>`,
    code: `<k-sparkline variant="area"></k-sparkline>`,
    props: [
      {
        name: 'variant / data',
        type: "'line' | 'area' | 'bars' / number[]",
        defaultVal: "'line'",
        desc: '图形变体与数据序列',
      },
    ],
    mount: (root) => {
      const sp = root.querySelector<KSparkline>('#doc-spark') as unknown as {
        data?: number[];
      } | null;
      if (sp) sp.data = [18, 26, 22, 35, 31, 48, 44, 62, 58, 74];
    },
  },
  {
    slug: 'spoiler',
    name: 'Spoiler',
    tag: '<k-spoiler>',
    className: 'KSpoiler',
    pkg: '@kerno/components',
    summary: '平滑高度内容折叠器，自动检测内容溢出并渲染底部渐隐遮罩。',
    guidance: '适合长简介、更新日志或评论正文折叠。',
    previewHtml: `<k-spoiler max-height="58" show-label="展开全部" hide-label="收起" style="width:100%;max-width:420px"><p style="margin:0;font-size:13.5px;line-height:1.7;color:var(--k-color-fg-secondary)">Kerno 是一套面向现代 Web 应用的模块化 UI 组件系统。它不仅是传统的组件集合，还提供完整的设计 Token、主题引擎、参数化几何基础设施、亚克力材质、指针光照与 3D 按压反馈，所有能力均基于原生 Web Standards 零依赖构建。</p></k-spoiler>`,
    code: `<k-spoiler max-height="60" show-label="展开全部" hide-label="收起">...</k-spoiler>`,
    props: [
      {
        name: 'max-height / expanded / show-label / hide-label',
        type: 'number / boolean / string',
        defaultVal: '100 / false',
        desc: '折叠高度阈值与按钮文案',
      },
    ],
  },
  {
    slug: 'table',
    name: 'Table',
    tag: '<k-table>',
    className: 'KTable',
    pkg: '@kerno/components',
    summary: '轻量数据表格，支持列排序、行多选、实时过滤、吸顶表头与斑马纹。',
    guidance: '用于常规百行以内结构化数据展示；万级数据请使用 <k-data-grid>。',
    previewHtml: `<k-table id="doc-table" striped style="width:100%"></k-table>`,
    code: `<k-table striped></k-table>`,
    props: [
      {
        name: 'columns / data / selectable / filter / striped',
        type: 'Array / boolean / string',
        defaultVal: '[] / false',
        desc: '列配置、数据与交互开关',
      },
    ],
    mount: (root) => {
      const tbl = root.querySelector<KTable<Record<string, unknown>>>('#doc-table');
      if (tbl) {
        tbl.columns = [
          { key: 'token', title: 'Token', sortable: true },
          { key: 'value', title: 'Value' },
        ];
        tbl.data = [
          { token: '--k-color-accent-default', value: '#2a52d9' },
          { token: '--k-motion-duration-normal', value: '167ms' },
          { token: '--k-surface-acrylic-blur', value: '24px' },
        ];
      }
    },
  },
  {
    slug: 'tags-input',
    name: 'Tags input',
    tag: '<k-tags-input>',
    className: 'KTagsInput',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '自由标签输入控件，支持回车/逗号/粘贴拆分、退格删尾与 Acrylic 联想建议。',
    guidance: '适合文章标签、收件人列表或自定义关键词录入。',
    previewHtml: `<k-tags-input placeholder="输入标签并按回车..." style="width:320px"></k-tags-input>`,
    code: `<k-tags-input placeholder="输入标签并按回车..." max-tags="8"></k-tags-input>`,
    props: [
      {
        name: 'max-tags / allow-duplicates / suggestions',
        type: 'number / boolean / string[]',
        defaultVal: '— / false / []',
        desc: '数量上限与联想列表',
      },
    ],
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    tag: '<k-textarea>',
    className: 'KTextarea',
    pkg: '@kerno/primitives',
    formAssociated: true,
    summary: '表单关联多行文本域，支持 auto-resize 自适应增高与 show-count 字数统计。',
    guidance: '适合反馈意见、简介或备注等长文本输入。',
    previewHtml: `<k-textarea rows="3" auto-resize show-count maxlength="200" placeholder="输入多行内容..." style="width:100%;max-width:380px"></k-textarea>`,
    code: `<k-textarea rows="3" auto-resize show-count maxlength="200"></k-textarea>`,
    props: [
      {
        name: 'rows / auto-resize / show-count / maxlength',
        type: 'number / boolean',
        defaultVal: '3 / false',
        desc: '行数、自适应高度与字数统计',
      },
    ],
  },
  {
    slug: 'tile-group',
    name: 'Tile group',
    tag: '<k-tile-group>',
    className: 'KTileGroup',
    pkg: '@kerno/tiles',
    summary: 'Windows Start 风格动态磁贴网格，支持拖拽重排与 3D 翻转启动过渡。',
    guidance: '适合工作台启动器、仪表盘快捷入口等特色视觉场景。',
    previewHtml: `<k-tile-group style="width:100%;max-width:400px"><k-tile size="wide" label="Kerno Surface" style="--k-tile-bg:#2a52d9;color:#fff"></k-tile><k-tile size="medium" label="Tokens" style="--k-tile-bg:#1f8457;color:#fff"></k-tile><k-tile size="medium" label="Motion" style="--k-tile-bg:#2c2c31;color:#fff"></k-tile></k-tile-group>`,
    code: `<k-tile-group>\n  <k-tile size="wide" label="Kerno Surface"></k-tile>\n</k-tile-group>`,
    props: [
      {
        name: 'size (tile)',
        type: "'small' | 'medium' | 'wide' | 'large'",
        defaultVal: "'medium'",
        desc: '磁贴尺寸规格',
      },
    ],
  },
  {
    slug: 'time-picker',
    name: 'Time picker',
    tag: '<k-time-picker>',
    className: 'KTimePicker',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '表单关联时间选择器，支持 24h / 12h 模式、可选秒列与 Acrylic 浮层。',
    guidance: '适合定时任务、日程安排或发布窗口选择。',
    previewHtml: `<k-time-picker value="14:30" acrylic style="width:220px"></k-time-picker>`,
    code: `<k-time-picker value="14:30" show-seconds acrylic></k-time-picker>`,
    props: [
      {
        name: 'value / show-seconds / hour-step / minute-step',
        type: 'string / boolean / number',
        defaultVal: "'' / false / 1",
        desc: '时间值与步长',
      },
    ],
  },
  {
    slug: 'timeline',
    name: 'Timeline',
    tag: '<k-timeline>',
    className: 'KTimeline',
    pkg: '@kerno/components',
    summary: '时间轴日志组件，支持激活进度线、虚线/点线样式与时间戳。',
    guidance: '适合展示版本里程碑、审计日志或工单处理进度。',
    previewHtml: `<k-timeline active="1" style="width:100%;max-width:360px"><k-timeline-item title="Tokens & Core" timestamp="Phase 1">建立语义令牌与运行时基础。</k-timeline-item><k-timeline-item title="Visual Effects" timestamp="Phase 2">完成 Shape、Acrylic 与 Reveal 引擎。</k-timeline-item><k-timeline-item title="Components" timestamp="Phase 3">交付 60+ 原生 Web Components。</k-timeline-item></k-timeline>`,
    code: `<k-timeline active="1">\n  <k-timeline-item title="Tokens" timestamp="Phase 1">说明</k-timeline-item>\n</k-timeline>`,
    props: [
      {
        name: 'active / align / line-variant',
        type: "number / 'left' | 'right' / 'solid' | 'dashed' | 'dotted'",
        defaultVal: "0 / 'left' / 'solid'",
        desc: '激活进度、对齐与线条样式',
      },
    ],
  },
  {
    slug: 'tooltip',
    name: 'Tooltip',
    tag: '<k-tooltip>',
    className: 'KTooltip',
    pkg: '@kerno/components',
    summary: '悬停/聚焦轻量文字提示，自动绑定 aria-describedby。',
    guidance: '仅用于简短纯文本解释；需要交互按钮或富内容请使用 <k-popover> 或 <k-hover-card>。',
    previewHtml: `<k-tooltip content="基于原生 Shadow DOM 与 CSS Custom Properties" placement="top"><k-button variant="standard">悬停查看 Tooltip</k-button></k-tooltip>`,
    code: `<k-tooltip content="轻量说明" placement="top">\n  <k-button>悬停查看</k-button>\n</k-tooltip>`,
    props: [
      {
        name: 'content / placement / delay / disabled',
        type: 'string / number / boolean',
        defaultVal: "'' / 'top' / 200",
        desc: '提示内容、方位与延迟',
      },
    ],
  },
  {
    slug: 'tree',
    name: 'Tree',
    tag: '<k-tree>',
    className: 'KTree',
    pkg: '@kerno/components',
    summary: 'WAI-ARIA TreeView，支持父子级联勾选、半选态、懒加载与方向键漫游。',
    guidance: '适合文件目录、分类树或权限配置树。',
    previewHtml: `<k-tree checkable style="width:100%;max-width:320px"><k-tree-item value="packages" label="packages" expanded><k-tree-item value="tokens" label="tokens"></k-tree-item><k-tree-item value="effects" label="effects"></k-tree-item><k-tree-item value="components" label="components"></k-tree-item></k-tree-item></k-tree>`,
    code: `<k-tree checkable>\n  <k-tree-item value="packages" label="packages" expanded>\n    <k-tree-item value="tokens" label="tokens"></k-tree-item>\n  </k-tree-item>\n</k-tree>`,
    props: [
      {
        name: 'selection / checkable / lazy',
        type: 'string / boolean',
        defaultVal: "'single' / false",
        desc: '选择模式、级联勾选与懒加载',
      },
    ],
  },
  {
    slug: 'upload',
    name: 'Upload',
    tag: '<k-upload>',
    className: 'KUpload',
    pkg: '@kerno/components',
    formAssociated: true,
    summary: '表单关联拖拽上传控件，支持文件类型/体积校验与队列进度条。',
    guidance: '原生提交 File FormData，可直接与 <k-form> 配合使用。',
    previewHtml: `<k-upload accept=".png,.jpg,.json,.md" max-files="3" style="width:100%;max-width:380px"></k-upload>`,
    code: `<k-upload accept=".png,.jpg,.md" max-files="3"></k-upload>`,
    props: [
      {
        name: 'accept / max-size / max-files',
        type: 'string / number',
        defaultVal: "'' / — / —",
        desc: '允许类型、单文件大小上限与数量限制',
      },
    ],
  },
];

function hydrateCompact(spec: CompactSpec): ComponentDoc {
  return {
    ...spec,
    dos: ['遵循 Kerno 语义令牌与默认键盘交互规范，通过 ::part() 与 CSS 变量进行品牌定制。'],
    donts: ['不要直接修改组件内部 Shadow DOM 结构，避免破坏无障碍语义与升级兼容性。'],
    a11y: {
      keys: [
        ['Tab', '在可交互控件间移动焦点'],
        ['Enter / Space', '激活或切换当前聚焦元素'],
      ],
      notes: `${spec.tag} 遵循 WAI-ARIA 规范${spec.formAssociated ? '，并通过 ElementInternals 原生支持表单关联与约束校验' : ''}。`,
    },
  };
}

export const ALL_COMPONENT_DOCS: ComponentDoc[] = [
  ...DETAILED_DOCS,
  ...COMPACT_SPECS.map(hydrateCompact),
].sort((a, b) => a.name.localeCompare(b.name));

export const COMPONENT_DOC_MAP = new Map<string, ComponentDoc>(
  ALL_COMPONENT_DOCS.map((doc) => [doc.slug, doc]),
);
