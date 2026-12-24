/**
 * The colour token contract. Every preset defines every name in
 * CORE_TOKEN_NAMES for both its light and dark theme; the generator derives the
 * ALIAS_TOKENS (shadcn-style names such as --card or --border) from them, so a
 * preset never repeats a value that already has a home.
 *
 * The names are the ones the three SAS dashboards already use, so adopting a
 * preset in an existing app is a file swap, not a rename.
 */

export const TAG_HUES = [
  'green',
  'red',
  'yellow',
  'orange',
  'cyan',
  'purple',
  'blue',
  'neutral',
] as const;
export type TagHue = (typeof TAG_HUES)[number];

export const STATUS_NAMES = ['success', 'warning', 'danger', 'info'] as const;

const SURFACE_TOKENS = [
  'background',
  'surface',
  'surface-dim',
  'surface-elevated',
  'popover',
  'secondary',
  'hover-row',
  'surface-solid-secondary',
  'kbd',
  'switch-off',
  'scrim',
] as const;

const TEXT_TOKENS = ['text-primary', 'text-secondary', 'text-muted', 'text-inactive'] as const;

const BRAND_TOKENS = [
  'primary',
  'primary-foreground',
  'primary-hover',
  'primary-container',
  'primary-text',
  'primary-highlight',
  'primary-light',
  'primary-tint',
  'brand-light',
  'brand-dark',
] as const;

const BORDER_TOKENS = ['stroke', 'stroke-subtle', 'stroke-strong'] as const;

const STATUS_TOKENS = [
  'success',
  'success-foreground',
  'warning',
  'warning-foreground',
  'danger',
  'danger-foreground',
  'info',
  'info-foreground',
  'danger-solid',
  'danger-hover',
  'success-container',
  'warning-container',
  'danger-container',
  'info-container',
] as const;

const TAG_TOKENS = [
  'tag-green',
  'tag-green-container',
  'tag-red',
  'tag-red-container',
  'tag-yellow',
  'tag-yellow-container',
  'tag-orange',
  'tag-orange-container',
  'tag-cyan',
  'tag-cyan-container',
  'tag-purple',
  'tag-purple-container',
  'tag-blue',
  'tag-blue-container',
  'tag-neutral',
  'tag-neutral-container',
] as const;

const NEUTRAL_TOKENS = [
  'neutral-700',
  'neutral-600',
  'neutral-500',
  'neutral-400',
  'neutral-300',
  'neutral-200',
  'neutral-50',
] as const;

const SIDEBAR_TOKENS = [
  'sidebar',
  'sidebar-foreground',
  'sidebar-muted-foreground',
  'sidebar-accent',
  'sidebar-accent-foreground',
  'sidebar-selected',
  'sidebar-selected-foreground',
  'sidebar-border',
  'sidebar-ring',
] as const;

const ACCENT_TOKENS = [
  'gold',
  'gold-foreground',
  'coral',
  'auth-panel-from',
  'auth-panel-to',
  'brand-tile',
  'brand-tile-foreground',
] as const;

const CHART_TOKENS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] as const;

export const CORE_TOKEN_GROUPS = {
  surfaces: SURFACE_TOKENS,
  text: TEXT_TOKENS,
  brand: BRAND_TOKENS,
  borders: BORDER_TOKENS,
  status: STATUS_TOKENS,
  tags: TAG_TOKENS,
  neutral: NEUTRAL_TOKENS,
  sidebar: SIDEBAR_TOKENS,
  accents: ACCENT_TOKENS,
  charts: CHART_TOKENS,
} as const;

export const CORE_TOKEN_NAMES = [
  ...SURFACE_TOKENS,
  ...TEXT_TOKENS,
  ...BRAND_TOKENS,
  ...BORDER_TOKENS,
  ...STATUS_TOKENS,
  ...TAG_TOKENS,
  ...NEUTRAL_TOKENS,
  ...SIDEBAR_TOKENS,
  ...ACCENT_TOKENS,
  ...CHART_TOKENS,
] as const;

export type CoreTokenName = (typeof CORE_TOKEN_NAMES)[number];

/** One theme (light or dark) of a preset: every core token has a value. */
export type ThemeTokens = Record<CoreTokenName, string>;

/** A theme plus the tokens a preset may leave out. */
export type PresetTheme = ThemeTokens & {
  /** Placeholder text of fields. Follows `text-muted` when omitted. */
  'text-placeholder'?: string;
};

/**
 * Derived tokens. Each maps to the core token it follows (a `var()` reference),
 * so the active theme resolves them. They exist for shadcn-style utilities
 * (`bg-card`, `border-border`, `ring-ring`) and for the existing apps' names.
 */
export const ALIAS_TOKENS: Record<string, CoreTokenName> = {
  brand: 'primary',
  border: 'stroke',
  input: 'stroke',
  'surface-border': 'stroke',
  destructive: 'danger-solid',
  foreground: 'text-primary',
  card: 'surface',
  'card-foreground': 'text-primary',
  'popover-foreground': 'text-primary',
  muted: 'secondary',
  'secondary-foreground': 'text-primary',
  'muted-foreground': 'text-secondary',
  accent: 'primary-light',
  'accent-foreground': 'primary-text',
  ring: 'primary-highlight',
  'disabled-container': 'surface-solid-secondary',
  'neutral-100': 'surface-solid-secondary',
  'sidebar-active': 'sidebar-accent',
};

/**
 * Component geometry: how tall, round and large-typed controls are. Two sets
 * exist: the shared `DEFAULT_GEOMETRY` and the smaller `ERP_CORE_GEOMETRY` of
 * `hr` and `accounts`. Components read these through the `h-control*`,
 * `rounded-control` and `text-control*` utilities.
 */
export interface Geometry {
  /** Default button height. */
  controlHeight: string;
  controlHeightLg: string;
  controlHeightSm: string;
  controlHeightXs: string;
  /** Text input, select trigger and other field-like controls. */
  inputHeight: string;
  controlRadius: string;
  buttonPaddingX: string;
  /** `font` shorthand for button labels. */
  buttonFont: string;
  /** `font` shorthand for text typed into fields. */
  inputFont: string;
  /** Icon size in default and large buttons. Default 18px. */
  controlIcon?: string;
  /**
   * Order of a dialog's actions on one line. They come primary first in the
   * markup: `row` (default) puts it at the inline start, `row-reverse` at the end.
   */
  dialogActions?: 'row' | 'row-reverse';
  /** Fill of the switch knob. Follows `surface` when omitted. */
  switchThumb?: string;
  /** Size of the library's own icons in those buttons. Default 16px. */
  controlGlyph?: string;
  /** Extra small buttons. Defaults: 14px icons, 12px padding, the control radius, 600 13/20. */
  controlXsIcon?: string;
  controlXsPaddingX?: string;
  controlXsRadius?: string;
  controlXsFont?: string;
  /** Icon size in tabs. Default 16px. */
  tabIcon?: string;
  /** Icon size in the tinted tile of a dialog heading. Default 20px. */
  dialogTileIcon?: string;
  /** Surface gap between a field and its 2px focus ring. Default 2px. */
  fieldFocusGap?: string;
  /** Border of a field under the pointer. Unchanged when omitted. */
  fieldHoverBorder?: string;
  /** Menu rows and the menu's padding. Defaults: 32px, 8px, 6px, 400 13/20, 16px icons, 4px. */
  menuItemHeight?: string;
  menuItemPaddingX?: string;
  menuItemRadius?: string;
  menuItemFont?: string;
  menuIcon?: string;
  menuPadding?: string;
  /** Inline margin of a menu's separator. Default -4px, which reaches the edges. */
  menuSeparatorX?: string;
  /** The row actions menu: shadow, icon colour and separator margins. */
  rowMenuShadow?: string;
  rowMenuIconColor?: string;
  rowMenuSeparatorX?: string;
  rowMenuSeparatorY?: string;
  /** Page header: subtitle type, gap between text and actions, gap between actions. */
  pageSubtitleFont?: string;
  pageHeaderGap?: string;
  pageActionsGap?: string;
  /** Section title: gap before the action, and the colour of the `gold` accent. */
  sectionTitleGap?: string;
  sectionGold?: string;
  /** Sidebar links that are not the current page: colour (default the sidebar's text) and weight (default 600). */
  navItemColor?: string;
  navItemWeight?: string;
  /** Count pill of a sidebar link, and the same pill on the current page. Default the primary colours. */
  navBadge?: string;
  navBadgeForeground?: string;
  navBadgeActive?: string;
  navBadgeActiveForeground?: string;
  /** Unread count on the notifications button. Default the danger colours. */
  unreadBadge?: string;
  unreadBadgeForeground?: string;
}

/**
 * The optional geometry: custom property and the value written when a preset
 * leaves the key out. Always written, so a preset applied to a subtree does not
 * inherit them from the page's. `initial` leaves the choice to the component.
 */
export const OPTIONAL_GEOMETRY = {
  controlIcon: ['control-icon', '18px'],
  dialogActions: ['dialog-actions-direction', 'row'],
  switchThumb: ['switch-thumb', 'initial'],
  controlGlyph: ['control-glyph', '16px'],
  controlXsIcon: ['control-icon-xs', '14px'],
  controlXsPaddingX: ['control-px-xs', '12px'],
  controlXsRadius: ['control-radius-xs', 'var(--control-radius)'],
  controlXsFont: ['type-control-xs', '600 13px / 20px var(--font-sans)'],
  tabIcon: ['tab-icon', '16px'],
  dialogTileIcon: ['dialog-tile-icon', '20px'],
  fieldFocusGap: ['field-focus-gap', '2px'],
  fieldHoverBorder: ['field-hover-border', 'initial'],
  menuItemHeight: ['menu-item-h', '32px'],
  menuItemPaddingX: ['menu-item-px', '8px'],
  menuItemRadius: ['menu-item-radius', '6px'],
  menuItemFont: ['type-menu-item', '400 13px / 20px var(--font-sans)'],
  menuIcon: ['menu-icon', '16px'],
  menuPadding: ['menu-p', '4px'],
  menuSeparatorX: ['menu-separator-x', '-4px'],
  rowMenuShadow: ['row-menu-shadow', '0 2px 8px 0 rgb(0 0 0 / 0.06)'],
  rowMenuIconColor: ['row-menu-icon', 'initial'],
  rowMenuSeparatorX: ['row-menu-separator-x', '-6px'],
  rowMenuSeparatorY: ['row-menu-separator-y', '4px'],
  pageSubtitleFont: ['type-page-subtitle', '400 13px / 20px var(--font-sans)'],
  pageHeaderGap: ['page-header-gap', '24px'],
  pageActionsGap: ['page-actions-gap', '12px'],
  sectionTitleGap: ['section-title-gap', '16px'],
  sectionGold: ['section-gold', 'initial'],
  navItemColor: ['nav-item', 'initial'],
  navItemWeight: ['nav-item-weight', '600'],
  navBadge: ['nav-badge', 'initial'],
  navBadgeForeground: ['nav-badge-foreground', 'initial'],
  navBadgeActive: ['nav-badge-active', 'initial'],
  navBadgeActiveForeground: ['nav-badge-active-foreground', 'initial'],
  unreadBadge: ['unread-badge', 'initial'],
  unreadBadgeForeground: ['unread-badge-foreground', 'initial'],
} as const satisfies Partial<Record<keyof Geometry, readonly [string, string]>>;

/** Optional geometry that may name a colour token; written for dark too, so it resolves there. */
export const COLOUR_GEOMETRY = [
  'fieldHoverBorder',
  'rowMenuIconColor',
  'sectionGold',
  'navItemColor',
  'navBadge',
  'navBadgeForeground',
  'navBadgeActive',
  'navBadgeActiveForeground',
  'unreadBadge',
  'unreadBadgeForeground',
] as const;

export const DEFAULT_GEOMETRY: Geometry = {
  controlHeight: '44px',
  controlHeightLg: '52px',
  controlHeightSm: '40px',
  controlHeightXs: '32px',
  inputHeight: '44px',
  controlRadius: '10px',
  buttonPaddingX: '20px',
  buttonFont: '500 16px / 1.2 var(--font-sans)',
  inputFont: '400 14px / 1.5 var(--font-sans)',
};

/** The "ERP Core — Design System" control sizes, used by the presets that follow that file. */
export const ERP_CORE_GEOMETRY: Geometry = {
  controlHeight: '40px',
  controlHeightLg: '46px',
  controlHeightSm: '32px',
  controlHeightXs: '28px',
  inputHeight: '40px',
  controlRadius: '10px',
  buttonPaddingX: '16px',
  buttonFont: '600 14px / 22px var(--font-sans)',
  inputFont: '400 14px / 22px var(--font-sans)',
  controlIcon: '20px',
  dialogActions: 'row-reverse',
  switchThumb: '#ffffff',
  controlGlyph: '20px',
  controlXsIcon: '16px',
  controlXsPaddingX: '10px',
  controlXsRadius: '8px',
  controlXsFont: '600 12px / 18px var(--font-sans)',
  tabIcon: '18px',
  dialogTileIcon: '22px',
  fieldFocusGap: '1px',
  fieldHoverBorder: 'var(--text-muted)',
  menuItemHeight: '36px',
  menuItemPaddingX: '10px',
  menuItemRadius: '8px',
  menuItemFont: '400 13px / 22px var(--font-sans)',
  menuIcon: '18px',
  menuPadding: '12px',
  menuSeparatorX: '0px',
  rowMenuShadow: '0 16px 40px 0 rgb(16 24 40 / 0.18), 0 4px 8px 0 rgb(16 24 40 / 0.08)',
  rowMenuIconColor: 'var(--text-secondary)',
  rowMenuSeparatorX: '0px',
  rowMenuSeparatorY: '0px',
  pageSubtitleFont: '400 14px / 22px var(--font-sans)',
  pageHeaderGap: '16px',
  pageActionsGap: '8px',
  sectionTitleGap: '12px',
  sectionGold: 'var(--gold)',
  navItemColor: 'var(--sidebar-muted-foreground)',
  navItemWeight: '400',
  navBadge: 'var(--gold)',
  navBadgeForeground: 'var(--gold-foreground)',
  navBadgeActive: 'var(--sidebar)',
  navBadgeActiveForeground: 'var(--sidebar-foreground)',
  unreadBadge: 'var(--primary)',
  unreadBadgeForeground: 'var(--primary-foreground)',
};

export interface Preset {
  /** Stable id: used in `data-preset`, the CLI and file names. */
  name: string;
  label: { en: string; ar: string };
  description: string;
  /** Base corner radius (--radius). */
  radius: string;
  /** Control sizes; the shared default geometry when omitted. */
  geometry?: Geometry;
  light: PresetTheme;
  dark: PresetTheme;
}

/** Narrows a loose record to a complete theme (every core token present). */
export function isThemeTokens(record: Record<string, string>): record is ThemeTokens {
  return CORE_TOKEN_NAMES.every((name) => typeof record[name] === 'string');
}
