export type PageId =
  | 'design-principles'
  | 'color'
  | 'elevation'
  | 'shapes'
  | 'surface'
  | 'reveal'
  | 'motion'
  | 'typography'
  | 'get-started'
  | 'web-tokens'
  | 'components';

export type PlatformId = 'web' | 'react' | 'vue' | 'svelte';

export const PAGE_TITLES: Record<PageId, string> = {
  'design-principles': 'Design principles',
  color: 'Color',
  elevation: 'Elevation',
  shapes: 'Shapes',
  surface: 'Surface & Acrylic',
  reveal: 'Reveal & Pressure',
  motion: 'Motion',
  typography: 'Typography',
  'get-started': 'Get started',
  'web-tokens': 'Web tokens',
  components: 'Components',
};

export const KERNO_PALETTE = {
  azure: [
    ['50', '#eef4ff'],
    ['100', '#dbe7ff'],
    ['200', '#b8cfff'],
    ['300', '#8db1ff'],
    ['400', '#5f8cff'],
    ['500', '#3d6bf5'],
    ['600', '#2a52d9'],
    ['700', '#2141ad'],
    ['800', '#1d3687'],
    ['900', '#1b2f6b'],
    ['950', '#121d40'],
  ] as const,
  neutral: [
    ['0', '#ffffff'],
    ['50', '#fafafa'],
    ['100', '#f4f4f5'],
    ['150', '#ececee'],
    ['200', '#e2e2e5'],
    ['300', '#c9c9ce'],
    ['400', '#a1a1a8'],
    ['500', '#7c7c84'],
    ['600', '#5d5d64'],
    ['700', '#404046'],
    ['800', '#2c2c31'],
    ['850', '#232327'],
    ['900', '#1c1c1f'],
    ['950', '#131315'],
    ['1000', '#000000'],
  ] as const,
};

export interface TokenRow extends Record<string, unknown> {
  name: string;
  category: string;
  light: string;
  dark: string;
  desc: string;
}

export const KERNO_TOKENS: TokenRow[] = [
  {
    name: '--k-color-accent-default',
    category: 'Color',
    light: '#2a52d9',
    dark: '#3d6bf5',
    desc: '主品牌强调色 (Azure)',
  },
  {
    name: '--k-color-accent-hover',
    category: 'Color',
    light: '#3d6bf5',
    dark: '#5f8cff',
    desc: '强调色悬停态',
  },
  {
    name: '--k-color-accent-active',
    category: 'Color',
    light: '#2141ad',
    dark: '#2a52d9',
    desc: '强调色按下态',
  },
  {
    name: '--k-color-accent-text',
    category: 'Color',
    light: '#2141ad',
    dark: '#8db1ff',
    desc: '强调文字与链接色',
  },
  {
    name: '--k-color-bg-canvas',
    category: 'Color',
    light: '#f4f4f5',
    dark: '#1c1c1f',
    desc: '应用底布背景色',
  },
  {
    name: '--k-color-bg-layer',
    category: 'Color',
    light: '#ffffff',
    dark: '#232327',
    desc: '表面与卡片层背景色',
  },
  {
    name: '--k-color-bg-layer-alt',
    category: 'Color',
    light: '#fafafa',
    dark: '#2c2c31',
    desc: '次级层次背景色',
  },
  {
    name: '--k-color-fg-default',
    category: 'Color',
    light: 'rgba(0,0,0,0.89)',
    dark: '#ffffff',
    desc: '主文本前景色',
  },
  {
    name: '--k-color-fg-secondary',
    category: 'Color',
    light: 'rgba(0,0,0,0.62)',
    dark: 'rgba(255,255,255,0.79)',
    desc: '次要说明文本色',
  },
  {
    name: '--k-color-stroke-default',
    category: 'Color',
    light: 'rgba(0,0,0,0.06)',
    dark: 'rgba(255,255,255,0.08)',
    desc: '默认分隔线与边框',
  },
  {
    name: '--k-surface-acrylic-tint',
    category: 'Surface',
    light: '#ffffff',
    dark: '#141416',
    desc: '亚克力叠色基底色',
  },
  {
    name: '--k-surface-acrylic-tint-opacity',
    category: 'Surface',
    light: '0.55',
    dark: '0.58',
    desc: '亚克力叠色不透明度',
  },
  {
    name: '--k-surface-acrylic-blur',
    category: 'Surface',
    light: '24px',
    dark: '24px',
    desc: '亚克力背景模糊半径',
  },
  {
    name: '--k-surface-acrylic-saturation',
    category: 'Surface',
    light: '190%',
    dark: '190%',
    desc: '亚克力色彩饱和度提纯',
  },
  {
    name: '--k-surface-acrylic-brightness',
    category: 'Surface',
    light: '104%',
    dark: '92%',
    desc: '亚克力明度微调系数',
  },
  {
    name: '--k-surface-acrylic-noise-opacity',
    category: 'Surface',
    light: '0.035',
    dark: '0.04',
    desc: '128×128 xorshift32 程序化噪点透明度',
  },
  {
    name: '--k-surface-acrylic-border',
    category: 'Surface',
    light: 'rgba(255,255,255,0.55)',
    dark: 'rgba(255,255,255,0.16)',
    desc: '亚克力边缘高光描边',
  },
  {
    name: '--k-surface-acrylic-fallback',
    category: 'Surface',
    light: '#f5f5f7',
    dark: '#242428',
    desc: 'reduced-transparency 或无 backdrop-filter 时的实心回退色',
  },
  {
    name: '--k-surface-reveal-color',
    category: 'Surface',
    light: 'rgba(0,0,0,0.13)',
    dark: 'rgba(255,255,255,0.2)',
    desc: 'Reveal 表面指针悬停径向光照',
  },
  {
    name: '--k-surface-reveal-border-color',
    category: 'Surface',
    light: 'rgba(0,0,0,0.26)',
    dark: 'rgba(255,255,255,0.45)',
    desc: 'Reveal 邻近边框动态高亮',
  },
  {
    name: '--k-surface-reveal-press-color',
    category: 'Surface',
    light: 'rgba(0,0,0,0.4)',
    dark: 'rgba(255,255,255,0.45)',
    desc: 'Reveal 按压蓄力与松手波纹颜色',
  },
  {
    name: '--k-surface-reveal-size',
    category: 'Surface',
    light: 'auto',
    dark: 'auto',
    desc: '光照半径（auto 为 1.5×max(w,h)，或固定像素值）',
  },
  {
    name: '--k-surface-reveal-press-speed',
    category: 'Surface',
    light: '2000',
    dark: '2000',
    desc: '长按蓄力波纹完整周期（ms）',
  },
  {
    name: '--k-surface-reveal-release-accelerate',
    category: 'Surface',
    light: '6',
    dark: '6',
    desc: '松手瞬间波纹加速倍率增量（1 + 6 = 7×）',
  },
  {
    name: '--k-tilt-mode',
    category: 'Surface',
    light: 'absolute',
    dark: 'absolute',
    desc: 'Pressure 3D 倾斜物理模型（absolute 像素下沉 / relative 角度）',
  },
  {
    name: '--k-tilt-depth',
    category: 'Surface',
    light: '1.5',
    dark: '1.5',
    desc: 'absolute 模式下边缘物理下沉深度（px）',
  },
  {
    name: '--k-tilt-zoom',
    category: 'Surface',
    light: '0.8',
    dark: '0.8',
    desc: 'absolute 模式下中心 Z 轴下沉深度（px）',
  },
  {
    name: '--k-tilt-perspective',
    category: 'Surface',
    light: '600',
    dark: '600',
    desc: '3D 透视视距（px）',
  },
  {
    name: '--k-shape-radius-control',
    category: 'Shape',
    light: '0px',
    dark: '0px',
    desc: '基础控件默认几何半径（克制直角）',
  },
  {
    name: '--k-shape-radius-overlay',
    category: 'Shape',
    light: '0px',
    dark: '0px',
    desc: '浮层容器默认几何半径',
  },
  {
    name: '--k-shape-radius-parametric',
    category: 'Shape',
    light: '6px',
    dark: '6px',
    desc: '参数化异形默认切角/缺口半径',
  },
  {
    name: '--k-surface-radius',
    category: 'Shape',
    light: '8px',
    dark: '8px',
    desc: '<k-surface> 默认回退半径（支持 1–4 空格分隔值）',
  },
  {
    name: '--k-surface-border-width',
    category: 'Shape',
    light: '1px',
    dark: '1px',
    desc: '<k-surface> 默认描边宽度（支持四边独立变量覆盖）',
  },
  {
    name: '--k-elevation-0',
    category: 'Elevation',
    light: 'none',
    dark: 'none',
    desc: 'Level 0 · Flush 底布与嵌入式区域',
  },
  {
    name: '--k-elevation-1',
    category: 'Elevation',
    light: '0 1px 2px rgba(0,0,0,0.06), 0 0 1px rgba(0,0,0,0.08)',
    dark: '0 1px 2px rgba(0,0,0,0.24), 0 0 1px rgba(0,0,0,0.28)',
    desc: 'Level 1 · Subtle 静态卡片与信息面板',
  },
  {
    name: '--k-elevation-2',
    category: 'Elevation',
    light: '0 2px 4px rgba(0,0,0,0.08), 0 0 2px rgba(0,0,0,0.08)',
    dark: '0 2px 4px rgba(0,0,0,0.28), 0 0 2px rgba(0,0,0,0.28)',
    desc: 'Level 2 · Rest 可交互卡片与导航浮块',
  },
  {
    name: '--k-elevation-3',
    category: 'Elevation',
    light: '0 4px 8px rgba(0,0,0,0.1), 0 0 2px rgba(0,0,0,0.1)',
    dark: '0 4px 8px rgba(0,0,0,0.32), 0 0 2px rgba(0,0,0,0.3)',
    desc: 'Level 3 · Flyout Dropdown / Popover / Tooltip',
  },
  {
    name: '--k-elevation-4',
    category: 'Elevation',
    light: '0 8px 16px rgba(0,0,0,0.12), 0 0 2px rgba(0,0,0,0.1)',
    dark: '0 8px 16px rgba(0,0,0,0.36), 0 0 2px rgba(0,0,0,0.3)',
    desc: 'Level 4 · Overlay Drawer 与 Command 面板',
  },
  {
    name: '--k-elevation-5',
    category: 'Elevation',
    light: '0 16px 32px rgba(0,0,0,0.16), 0 0 8px rgba(0,0,0,0.1)',
    dark: '0 16px 32px rgba(0,0,0,0.44), 0 0 8px rgba(0,0,0,0.3)',
    desc: 'Level 5 · Modal Dialog 模态对话框',
  },
  {
    name: '--k-motion-duration-instant',
    category: 'Motion',
    light: '0ms',
    dark: '0ms',
    desc: '零延迟瞬时状态切换（减弱动态默认回退值）',
  },
  {
    name: '--k-motion-duration-fast',
    category: 'Motion',
    light: '83ms',
    dark: '83ms',
    desc: '5 帧 @60Hz · 微交互与即时状态反馈',
  },
  {
    name: '--k-motion-duration-normal',
    category: 'Motion',
    light: '167ms',
    dark: '167ms',
    desc: '10 帧 @60Hz · 标准组件展开与切换',
  },
  {
    name: '--k-motion-duration-slow',
    category: 'Motion',
    light: '250ms',
    dark: '250ms',
    desc: '15 帧 @60Hz · 浮层、抽屉与面板过渡',
  },
  {
    name: '--k-motion-duration-slower',
    category: 'Motion',
    light: '333ms',
    dark: '333ms',
    desc: '20 帧 @60Hz · 页面级大范围视觉编排',
  },
  {
    name: '--k-motion-easing-standard',
    category: 'Motion',
    light: 'cubic-bezier(0.33, 0, 0.67, 1)',
    dark: 'cubic-bezier(0.33, 0, 0.67, 1)',
    desc: '对称标准缓动，用于视口内状态过渡',
  },
  {
    name: '--k-motion-easing-decelerate',
    category: 'Motion',
    light: 'cubic-bezier(0.1, 0.9, 0.2, 1)',
    dark: 'cubic-bezier(0.1, 0.9, 0.2, 1)',
    desc: '快出慢入减速曲线，用于元素入场',
  },
  {
    name: '--k-motion-easing-accelerate',
    category: 'Motion',
    light: 'cubic-bezier(0.9, 0.1, 1, 0.2)',
    dark: 'cubic-bezier(0.9, 0.1, 1, 0.2)',
    desc: '慢出快入加速曲线，用于元素退场',
  },
  {
    name: '--k-motion-easing-emphasized',
    category: 'Motion',
    light: 'cubic-bezier(0.2, 0, 0, 1)',
    dark: 'cubic-bezier(0.2, 0, 0, 1)',
    desc: '强强调减速曲线，用于大面积浮层展开',
  },
  {
    name: '--k-motion-loop-spin',
    category: 'Motion',
    light: '850ms',
    dark: '850ms',
    desc: '加载旋转周期（减弱动态下降速至 2200ms）',
  },
  {
    name: '--k-motion-loop-pulse',
    category: 'Motion',
    light: '1500ms',
    dark: '1500ms',
    desc: '装饰性脉冲周期（减弱动态下归零停止）',
  },
  {
    name: '--k-motion-loop-indeterminate',
    category: 'Motion',
    light: '1200ms',
    dark: '1200ms',
    desc: '不确定进度条周期（功能性状态保留）',
  },
  {
    name: '--k-control-height-sm',
    category: 'Spacing',
    light: '24px',
    dark: '24px',
    desc: '紧凑控件高度',
  },
  {
    name: '--k-control-height-md',
    category: 'Spacing',
    light: '32px',
    dark: '32px',
    desc: '标准控件高度',
  },
  {
    name: '--k-control-height-lg',
    category: 'Spacing',
    light: '40px',
    dark: '40px',
    desc: '大号控件高度',
  },
  {
    name: '--k-font-family-display',
    category: 'Typography',
    light: 'Segoe UI Variable Display / SF Pro',
    dark: 'Segoe UI Variable Display / SF Pro',
    desc: '大字号光学显示字体栈',
  },
  {
    name: '--k-type-display-size',
    category: 'Typography',
    light: '3rem (48px)',
    dark: '3rem (48px)',
    desc: 'Display 主视觉字号（Expressive 自动流体缩放）',
  },
  {
    name: '--k-type-heading-xl-size',
    category: 'Typography',
    light: '2rem (32px)',
    dark: '2rem (32px)',
    desc: '页面主标题 H1 字号',
  },
  {
    name: '--k-type-body-md-size',
    category: 'Typography',
    light: '0.875rem (14px)',
    dark: '0.875rem (14px)',
    desc: 'UI 正文基准字号',
  },
  {
    name: '--k-type-body-md-line-height',
    category: 'Typography',
    light: '1.25rem (20px / 中文 22px)',
    dark: '1.25rem (20px / 中文 22px)',
    desc: '4px 栅格正文行高（CJK 自动补偿）',
  },
  {
    name: '--k-font-tracking-tighter',
    category: 'Typography',
    light: '-0.03em',
    dark: '-0.03em',
    desc: 'Display 光学负字距收紧',
  },
  {
    name: '--k-font-measure-normal',
    category: 'Typography',
    light: '65ch',
    dark: '65ch',
    desc: '编辑长文最佳可读行长',
  },
];

export interface TypeRampItem {
  variant: string;
  label: string;
  tokenPrefix: string;
  productiveSpec: string;
  expressiveSpec: string;
  tracking: string;
  defaultWeight: string;
  usage: string;
}

export const KERNO_TYPE_RAMP: TypeRampItem[] = [
  {
    variant: 'display',
    label: 'Display',
    tokenPrefix: '--k-type-display-*',
    productiveSpec: '48px / 56px',
    expressiveSpec: 'clamp(40–64px) / 1.12',
    tracking: '-0.03em',
    defaultWeight: '600',
    usage: '官网 Hero 主视觉、大屏核心 KPI',
  },
  {
    variant: 'heading-xl',
    label: 'Heading XL',
    tokenPrefix: '--k-type-heading-xl-*',
    productiveSpec: '32px / 40px',
    expressiveSpec: 'clamp(32–40px) / 1.2',
    tracking: '-0.025em',
    defaultWeight: '600',
    usage: '页面主标题（Page H1）',
  },
  {
    variant: 'heading-lg',
    label: 'Heading LG',
    tokenPrefix: '--k-type-heading-lg-*',
    productiveSpec: '24px / 32px',
    expressiveSpec: '28px / 36px',
    tracking: '-0.02em',
    defaultWeight: '600',
    usage: '页面一级章节标题（Section H2）',
  },
  {
    variant: 'heading-md',
    label: 'Heading MD',
    tokenPrefix: '--k-type-heading-md-*',
    productiveSpec: '20px / 28px',
    expressiveSpec: '20px / 28px',
    tracking: '-0.015em',
    defaultWeight: '600',
    usage: 'Dialog / Drawer 标题、卡片主标题',
  },
  {
    variant: 'heading-sm',
    label: 'Heading SM',
    tokenPrefix: '--k-type-heading-sm-*',
    productiveSpec: '16px / 24px',
    expressiveSpec: '16px / 24px',
    tracking: '-0.01em',
    defaultWeight: '600',
    usage: '面板子标题、侧边分组标题',
  },
  {
    variant: 'body-lg',
    label: 'Body LG',
    tokenPrefix: '--k-type-body-lg-*',
    productiveSpec: '16px / 24px (中 26px)',
    expressiveSpec: '17px / 28px',
    tracking: '0em',
    defaultWeight: '400',
    usage: '导语段落（Lead）、长文编辑阅读',
  },
  {
    variant: 'body-md',
    label: 'Body MD',
    tokenPrefix: '--k-type-body-md-*',
    productiveSpec: '14px / 20px (中 22px)',
    expressiveSpec: '14px / 20px (中 22px)',
    tracking: '0em',
    defaultWeight: '400',
    usage: '通用 UI 正文、表单值、菜单项（默认）',
  },
  {
    variant: 'body-sm',
    label: 'Body SM',
    tokenPrefix: '--k-type-body-sm-*',
    productiveSpec: '13px / 20px',
    expressiveSpec: '13px / 20px',
    tracking: '0em',
    defaultWeight: '400',
    usage: '紧凑数据单元格、辅助描述',
  },
  {
    variant: 'label-md',
    label: 'Label MD',
    tokenPrefix: '--k-type-label-md-*',
    productiveSpec: '12px / 16px',
    expressiveSpec: '12px / 16px',
    tracking: '+0.01em',
    defaultWeight: '500',
    usage: '表单标签、按钮辅助文本、Badge',
  },
  {
    variant: 'label-sm',
    label: 'Label SM',
    tokenPrefix: '--k-type-label-sm-*',
    productiveSpec: '11px / 16px',
    expressiveSpec: '11px / 16px',
    tracking: '+0.02em',
    defaultWeight: '500',
    usage: '分组眉标（Eyebrow）、脚注、时间戳',
  },
  {
    variant: 'micro',
    label: 'Micro',
    tokenPrefix: '--k-type-micro-*',
    productiveSpec: '10px / 14px',
    expressiveSpec: '10px / 14px',
    tracking: '+0.03em',
    defaultWeight: '500',
    usage: '<k-kbd> 按键、极高密度状态徽标',
  },
  {
    variant: 'data',
    label: 'Data / Numeric',
    tokenPrefix: 'tabular-nums',
    productiveSpec: '继承字号 · 等宽数字',
    expressiveSpec: '继承字号 · 等宽数字',
    tracking: '0em',
    defaultWeight: '500',
    usage: '表格数值、实时计数、进度与金额',
  },
  {
    variant: 'code',
    label: 'Code',
    tokenPrefix: '--k-font-family-mono',
    productiveSpec: '0.875em / 1.5',
    expressiveSpec: '0.875em / 1.5',
    tracking: '0em',
    defaultWeight: '400',
    usage: '行内代码、CSS 变量名、技术标识符',
  },
];

export const KERNO_PACKAGES = [
  {
    pkg: '@kerno/tokens',
    layer: 'Layer 1 · Design Tokens',
    desc: '类型安全的 CSS Custom Properties、浅色/深色语义主题与 createTheme / applyTheme 运行时切换引擎。',
    exports: 'token(), tokenName(), lightTheme, darkTheme, createTheme(), applyTheme()',
  },
  {
    pkg: '@kerno/core',
    layer: 'Layer 2 · Runtime & A11y',
    desc: 'Custom Element 生命周期、Focus Management、Overlay Manager、ElementInternals 表单基础设施与无障碍支持。',
    exports: 'KernoElement, OverlayManager, FocusTrap, FormAssociatedMixin',
  },
  {
    pkg: '@kerno/effects',
    layer: 'Layer 3 · Graphics & Effects',
    desc: 'Kerno 的视觉差异化核心：参数化几何 Shape、HiDPI Canvas Surface、Acrylic 亚克力、Elevation、Reveal 光照、Pressure 3D 按压与 Motion。',
    exports: '<k-surface>, animate(), fadeIn(), scaleIn(), slideIn()',
  },
  {
    pkg: '@kerno/primitives',
    layer: 'Layer 4 · 20 Primitives',
    desc: '最小粒度的原生 Web Components 基础控件，内置表单关联、语义排版、::part() 样式接口与完整键盘语义。',
    exports: '<k-text>, <k-button>, <k-input>, <k-switch>, <k-select>, <k-slider>, <k-kbd> ...',
  },
  {
    pkg: '@kerno/components',
    layer: 'Layer 5 · 44 Composite Components',
    desc: '面向复杂生产应用的复合与业务组件：虚拟滚动 Data Grid、Command 面板、Date/Color Picker、Chart 与 Start 磁贴网格。',
    exports:
      '<k-dialog>, <k-drawer>, <k-command>, <k-data-grid>, <k-date-picker>, <k-bar-chart> ...',
  },
];

export interface ComponentItem {
  tag: string;
  pkg: 'Primitives' | 'Effects' | 'Components' | 'Marketing' | 'Health';
  form: boolean;
  desc: string;
}

export const KERNO_COMPONENTS: ComponentItem[] = [
  {
    tag: '<k-surface>',
    pkg: 'Effects',
    form: false,
    desc: '统一表面渲染容器：Parametric Shape + Acrylic + Elevation + Reveal + Pressure',
  },
  {
    tag: '<k-button>',
    pkg: 'Primitives',
    form: true,
    desc: '支持 standard/accent/subtle 变体、4 种几何形态、loading 与原生 submit/reset',
  },
  {
    tag: '<k-icon>',
    pkg: 'Primitives',
    form: false,
    desc: '统一 SVG 图标容器，支持 registerIcon() 自定义图标接入与 spin 动效',
  },
  {
    tag: '<k-input>',
    pkg: 'Primitives',
    form: true,
    desc: '单行输入框，内置 clearable、password-toggle 与原生约束校验',
  },
  {
    tag: '<k-checkbox>',
    pkg: 'Primitives',
    form: true,
    desc: '复选框，支持 indeterminate 半选态与 ElementInternals 表单关联',
  },
  {
    tag: '<k-radio-group>',
    pkg: 'Primitives',
    form: true,
    desc: '单选组与独立同名互斥单选，完整方向键漫游',
  },
  {
    tag: '<k-switch>',
    pkg: 'Primitives',
    form: true,
    desc: 'role="switch" 开关控件，支持 FormData 与 reset',
  },
  { tag: '<k-select>', pkg: 'Primitives', form: true, desc: '表单关联下拉选择器，配套 <k-option>' },
  {
    tag: '<k-slider>',
    pkg: 'Primitives',
    form: true,
    desc: '单值滑块，支持 unit、show-value 与键盘步进',
  },
  {
    tag: '<k-badge>',
    pkg: 'Primitives',
    form: false,
    desc: '状态徽章，支持 neutral/accent/success/warning/danger 与 pill',
  },
  { tag: '<k-separator>', pkg: 'Primitives', form: false, desc: '水平/垂直语义分隔线' },
  {
    tag: '<k-avatar>',
    pkg: 'Primitives',
    form: false,
    desc: '头像与 <k-avatar-group> +N 溢出组，支持在线状态点',
  },
  {
    tag: '<k-textarea>',
    pkg: 'Primitives',
    form: true,
    desc: '多行文本域，支持 auto-resize 与 show-count 字数统计',
  },
  {
    tag: '<k-number-input>',
    pkg: 'Primitives',
    form: true,
    desc: '数值步进输入，支持 precision 精度与长按连发',
  },
  {
    tag: '<k-pin-input>',
    pkg: 'Primitives',
    form: true,
    desc: 'OTP 验证码多格输入，支持整段粘贴分发与自动前进',
  },
  {
    tag: '<k-rating>',
    pkg: 'Primitives',
    form: true,
    desc: '星级评分，支持 fractions 半星等分与悬停预览',
  },
  { tag: '<k-chip>', pkg: 'Primitives', form: true, desc: '可勾选芯片开关，支持单选/多选分组协调' },
  {
    tag: '<k-indicator>',
    pkg: 'Primitives',
    form: false,
    desc: '9 方位角标包裹器，支持镂空边与 processing 脉冲波纹',
  },
  {
    tag: '<k-kbd>',
    pkg: 'Primitives',
    form: false,
    desc: '语义化键盘按键展示，立体下沿与等宽字体',
  },
  {
    tag: '<k-range-slider>',
    pkg: 'Primitives',
    form: true,
    desc: '双端区间滑块，支持 min-range 防碰撞与刻度标记',
  },
  {
    tag: '<k-text>',
    pkg: 'Primitives',
    form: false,
    desc: '语义排版原语：13 种字阶角色、双轨模式、等宽数字、光学裁剪与 Acrylic 表面可读性补偿',
  },
  {
    tag: '<k-dialog>',
    pkg: 'Components',
    form: false,
    desc: '基于原生 <dialog> 的模态/非模态弹窗，支持 Acrylic 材质与背景 inert',
  },
  {
    tag: '<k-drawer>',
    pkg: 'Components',
    form: false,
    desc: '四向滑入抽屉，支持 sm/md/lg/full 尺寸与 Acrylic',
  },
  {
    tag: '<k-alert>',
    pkg: 'Components',
    form: false,
    desc: 'InfoBar 语义提示条，支持 5 种状态与可取消关闭',
  },
  {
    tag: '<k-toast>',
    pkg: 'Components',
    form: false,
    desc: 'Top Layer 六方位通知栈，悬停自动暂停倒计时，支持命令式 toast.*',
  },
  {
    tag: '<k-command>',
    pkg: 'Components',
    form: false,
    desc: '全局 ⌘K 命令面板与内嵌模糊搜索，ARIA Combobox 方向键漫游',
  },
  {
    tag: '<k-autocomplete>',
    pkg: 'Components',
    form: true,
    desc: '可搜索自动补全 Combobox，支持自定义输入与 Acrylic 浮层',
  },
  {
    tag: '<k-date-picker>',
    pkg: 'Components',
    form: true,
    desc: '零依赖单日/区间日期选择器，日/月/年三视图与完整键盘导航',
  },
  {
    tag: '<k-time-picker>',
    pkg: 'Components',
    form: true,
    desc: '24h/12h 时间选择器，支持可选秒列与步长约束',
  },
  {
    tag: '<k-cascader>',
    pkg: 'Components',
    form: true,
    desc: '多列级联选择器，支持 click/hover 展开与跨列方向键导航',
  },
  {
    tag: '<k-form>',
    pkg: 'Components',
    form: true,
    desc: '声明式表单编排容器，顶部可点击聚焦错误汇总与状态锁定',
  },
  {
    tag: '<k-data-grid>',
    pkg: 'Components',
    form: false,
    desc: '10,000+ 行 60fps 虚拟滚动数据网格，支持拖拽列宽、排序与全局过滤',
  },
  {
    tag: '<k-segmented-control>',
    pkg: 'Components',
    form: true,
    desc: '动态测算滑动高亮指示条的分段控制器',
  },
  {
    tag: '<k-tags-input>',
    pkg: 'Components',
    form: true,
    desc: '自由标签输入，支持逗号/粘贴拆分与 Acrylic 联想下拉',
  },
  {
    tag: '<k-multi-select>',
    pkg: 'Components',
    form: true,
    desc: '内嵌可移除标签芯片的可搜索多选下拉',
  },
  {
    tag: '<k-stepper>',
    pkg: 'Components',
    form: false,
    desc: '水平/垂直多步骤向导，带 Accent 进度连接线',
  },
  {
    tag: '<k-timeline>',
    pkg: 'Components',
    form: false,
    desc: '时间轴日志，支持实线/虚线/点线与自定义节点图标',
  },
  {
    tag: '<k-ring-progress>',
    pkg: 'Components',
    form: false,
    desc: '多段 SVG 环形进度图，支持中心 KPI 插槽与分段悬停事件',
  },
  {
    tag: '<k-color-picker>',
    pkg: 'Components',
    form: true,
    desc: '零依赖 HSVA 取色器，支持 2D 画板、预设色板与原生 EyeDropper 吸管',
  },
  {
    tag: '<k-hover-card>',
    pkg: 'Components',
    form: false,
    desc: '交互式悬停预览卡片，鼠标移入卡片体保持常驻可点击',
  },
  {
    tag: '<k-loading-overlay>',
    pkg: 'Components',
    form: false,
    desc: '局部容器毛玻璃加载遮罩，隔离底层交互',
  },
  {
    tag: '<k-spoiler>',
    pkg: 'Components',
    form: false,
    desc: '平滑高度内容折叠器，自动测量溢出并渲染底部渐隐遮罩',
  },
  {
    tag: '<k-copy-button>',
    pkg: 'Components',
    form: false,
    desc: '剪贴板复制按钮，自动切换 copied 成功状态反馈',
  },
  {
    tag: '<k-upload>',
    pkg: 'Components',
    form: true,
    desc: '表单关联拖拽上传，支持类型/大小校验与队列进度',
  },
  {
    tag: '<k-tree>',
    pkg: 'Components',
    form: false,
    desc: 'WAI-ARIA TreeView，支持父子级联勾选与懒加载',
  },
  {
    tag: '<k-list>',
    pkg: 'Components',
    form: false,
    desc: '列表视图，带左侧 Accent 指示条与单选/多选键盘漫游',
  },
  {
    tag: '<k-accordion>',
    pkg: 'Components',
    form: false,
    desc: 'CSS Grid 平滑高度折叠面板，折叠态自动 inert 隔离',
  },
  {
    tag: '<k-breadcrumb>',
    pkg: 'Components',
    form: false,
    desc: '面包屑导航，支持中间路径自动省略折叠',
  },
  {
    tag: '<k-pagination>',
    pkg: 'Components',
    form: false,
    desc: '分页器，智能省略号区间计算与同色系 Accent 当前页反馈',
  },
  {
    tag: '<k-popover>',
    pkg: 'Components',
    form: false,
    desc: '锚点自动翻转定位气泡浮层，支持 Acrylic',
  },
  {
    tag: '<k-tooltip>',
    pkg: 'Components',
    form: false,
    desc: '悬停/聚焦轻量提示，自动绑定 aria-describedby',
  },
  {
    tag: '<k-dropdown>',
    pkg: 'Components',
    form: false,
    desc: '浮层下拉菜单，方向键循环导航与焦点自动还原',
  },
  {
    tag: '<k-tabs>',
    pkg: 'Components',
    form: false,
    desc: '选项卡容器，自动 ARIA 关联与 auto/manual 激活模式',
  },
  {
    tag: '<k-nav>',
    pkg: 'Components',
    form: false,
    desc: '导航栏容器，自动维护激活项 aria-current="page" 与嵌套 <k-nav-group> 折叠分组',
  },
  {
    tag: '<k-sidebar>',
    pkg: 'Components',
    form: false,
    desc: '可组合侧栏布局容器，内置固定 header/footer 插槽、独立滚动区、sticky、acrylic 与 collapsed 收起态',
  },
  {
    tag: '<k-card>',
    pkg: 'Components',
    form: false,
    desc: '基于 <k-surface> 的交互式卡片容器，支持全套视觉特效',
  },
  {
    tag: '<k-table>',
    pkg: 'Components',
    form: false,
    desc: '数据表格，支持排序、多选、过滤与吸顶表头',
  },
  {
    tag: '<k-form-field>',
    pkg: 'Components',
    form: false,
    desc: '表单项标签容器，实时监听并展示子控件原生 validationMessage',
  },
  {
    tag: '<k-progress>',
    pkg: 'Components',
    form: false,
    desc: '进度条，支持确定值与 indeterminate 不确定态',
  },
  {
    tag: '<k-skeleton>',
    pkg: 'Components',
    form: false,
    desc: '骨架屏占位符，支持 text/circular/rectangular',
  },
  {
    tag: '<k-empty-state>',
    pkg: 'Components',
    form: false,
    desc: '空状态引导视图，支持自定义图标与操作按钮插槽',
  },
  {
    tag: '<k-scroll-view>',
    pkg: 'Components',
    form: false,
    desc: '原生滚动 + 覆盖式 Fluent/Minimal 滚动条与标记点悬停预览',
  },
  {
    tag: '<k-tile-group>',
    pkg: 'Components',
    form: false,
    desc: 'Windows Start 风格磁贴网格，支持拖拽重排与 3D 翻转过渡',
  },
  {
    tag: '<k-bar-chart>',
    pkg: 'Components',
    form: false,
    desc: '零依赖 SVG 条形/柱状图，支持堆叠/分组多系列与图例切换',
  },
  {
    tag: '<k-distribution-bar>',
    pkg: 'Components',
    form: false,
    desc: '分段占比条，支持百分比标签与悬停交互事件',
  },
  {
    tag: '<k-sparkline>',
    pkg: 'Components',
    form: false,
    desc: '迷你趋势图，支持 line/area/bars 三种变体',
  },
  {
    tag: '<k-pricing-card>',
    pkg: 'Marketing',
    form: false,
    desc: '产品定价方案卡，支持月付/年付切换、等宽金额与推荐档位高亮',
  },
  {
    tag: '<k-bento-grid>',
    pkg: 'Marketing',
    form: false,
    desc: '非对称 Bento 特性矩阵（配套 <k-bento-item>），内置 Reveal 光照触感',
  },
  {
    tag: '<k-hero-banner>',
    pkg: 'Marketing',
    form: false,
    desc: 'Expressive 流体大字轨产品首屏横幅，支持居中与左右分栏版式',
  },
  {
    tag: '<k-changelog-item>',
    pkg: 'Marketing',
    form: false,
    desc: '结构化版本更新日志条目，内置语义变更徽章与可折叠详情',
  },
  {
    tag: '<k-announcement-bar>',
    pkg: 'Marketing',
    form: false,
    desc: '顶部亚克力通栏公告条，支持行动链接与可关闭事件',
  },
  {
    tag: '<k-vital-card>',
    pkg: 'Health',
    form: false,
    desc: '生命体征指标卡，融合等宽主读数、语义状态徽章与趋势微图',
  },
  {
    tag: '<k-activity-rings>',
    pkg: 'Health',
    form: false,
    desc: '多目标同心圆活动进度环，支持悬停聚焦单个运动维度与图例联动',
  },
  {
    tag: '<k-sleep-stage-bar>',
    pkg: 'Health',
    form: false,
    desc: '睡眠四阶段比例结构条（Awake/REM/Light/Deep），自动汇总时长与占比',
  },
  {
    tag: '<k-habit-tracker>',
    pkg: 'Health',
    form: false,
    desc: '一周 7 天习惯与服药打卡条，支持单击切换、连续天数与完成度进度条',
  },
  {
    tag: '<k-health-gauge>',
    pkg: 'Health',
    form: false,
    desc: '健康指标三段区间标尺（偏低/理想区间/偏高），游标精确定位体征读数',
  },
];

export const FRAMEWORK_SNIPPETS: Record<PlatformId, { label: string; code: string }> = {
  web: {
    label: 'Web Components',
    code: `import '@kerno/tokens/tokens.css';
import '@kerno/tokens/base.css';
import '@kerno/effects/define';
import '@kerno/primitives/define';

<!-- 原生 HTML 直接使用，零框架运行时依赖 -->
<k-surface shape="chamfer" radius="12" elevation="2" acrylic reveal pressure>
  <k-button variant="accent" shape="chamfer">Build with Kerno</k-button>
</k-surface>`,
  },
  react: {
    label: 'React',
    code: `import '@kerno/tokens/tokens.css';
import '@kerno/effects/define';
import '@kerno/primitives/define';

export function ActionCard() {
  return (
    <k-surface shape="chamfer" radius="12" elevation="2" acrylic reveal pressure>
      <k-button variant="accent" onClick={() => console.log('Ready')}>
        Build with Kerno
      </k-button>
    </k-surface>
  );
}`,
  },
  vue: {
    label: 'Vue 3',
    code: `<script setup lang="ts">
import '@kerno/tokens/tokens.css';
import '@kerno/effects/define';
import '@kerno/primitives/define';
</script>

<template>
  <k-surface shape="chamfer" radius="12" elevation="2" acrylic reveal pressure>
    <k-button variant="accent">Build with Kerno</k-button>
  </k-surface>
</template>`,
  },
  svelte: {
    label: 'Svelte',
    code: `<script lang="ts">
  import '@kerno/tokens/tokens.css';
  import '@kerno/effects/define';
  import '@kerno/primitives/define';
</script>

<k-surface shape="chamfer" radius="12" elevation="2" acrylic reveal pressure>
  <k-button variant="accent">Build with Kerno</k-button>
</k-surface>`,
  },
};
