import { useEffect, useState } from 'react';
import { Shell01, type Shell01Props } from '@/components/blocks/shell-01';
import type { RenderNavLink } from '@/components/ui/sidebar-nav';
import { directionOf, LocaleProvider, type Locale } from '@/lib/locale';
import type { ColorMode } from '@/lib/theme';
import type { Example } from '../example-types';
import { ShellDemoPage } from '../shell-demo-page';
import { SystemExample, type SystemExampleProps } from '../system-example';

/** Keeps the demo inside the preview: a real app hands `props` to its router's Link instead. */
const renderLink: RenderNavLink = ({ children, onClick, ...props }) => (
  <a
    {...props}
    onClick={(event) => {
      event.preventDefault();
      onClick?.(event);
    }}
  >
    {children}
  </a>
);

const TITLES: Record<Locale, string> = { en: 'Items', ar: 'المواد' };

interface DemoProps {
  locale: Locale;
  /** Preset painted on this subtree only, whatever the docs page uses. */
  preset: string;
  userPlacement?: Shell01Props['userPlacement'];
  topbarVariant?: Shell01Props['topbarVariant'];
}

/**
 * One full-page shell: pinned to a language (so left-to-right and
 * right-to-left sit side by side) and painted by one preset through
 * `data-preset-scope`, so every system can be shown beside the others.
 */
function ShellDemo({ locale, preset, userPlacement, topbarVariant }: DemoProps) {
  const [path, setPath] = useState('/customers');
  const [mode, setMode] = useState<ColorMode>('light');
  const [lang, setLang] = useState<Locale>(locale);
  // Menus and popovers render in a portal under <body>, outside the scoped
  // wrapper, so the same scope is mirrored there while the demo is mounted.
  useEffect(() => {
    document.body.dataset.presetScope = preset;
    document.body.dataset.mode = mode === 'dark' ? 'dark' : 'light';
    return () => {
      delete document.body.dataset.presetScope;
      delete document.body.dataset.mode;
    };
  }, [preset, mode]);
  return (
    <LocaleProvider locale={lang}>
      <div
        dir={directionOf(lang)}
        lang={lang}
        data-preset-scope={preset}
        data-mode={mode === 'dark' ? 'dark' : 'light'}
        className="bg-background text-text-primary"
      >
        <Shell01
          userPlacement={userPlacement}
          topbarVariant={topbarVariant}
          title={TITLES[lang]}
          version="v1.4.0"
          currentPath={path}
          renderLink={renderLink}
          onNavigate={(item) => {
            if (item.href) {
              setPath(item.href);
            }
          }}
          mode={mode}
          onModeChange={(next) => setMode(next === 'dark' ? 'dark' : 'light')}
          onLocaleChange={setLang}
          onProfile={() => {}}
          onSignOut={() => {}}
        >
          <ShellDemoPage locale={lang} />
        </Shell01>
      </div>
    </LocaleProvider>
  );
}

function systemExample(title: string, props: SystemExampleProps): Example {
  return {
    title,
    description:
      'A composed list page of the ERP examples: sidebar, top bar, page header and data table, painted by the matching system preset.',
    fullBleed: true,
    wide: true,
    render: () => <SystemExample {...props} />,
  };
}

export const examples: Example[] = [
  {
    fullBleed: true,
    title: 'Compact dashboard, LTR',
    description:
      'The SSO dashboard: navy sidebar with brand row and rail toggle, workspace card, grouped accordion navigation, status footer; the 72px bar with search, theme switch, language menu, notifications and the account chip. A page header, KPI tiles and a panel fill the content.',
    wide: true,
    render: () => <ShellDemo locale="en" preset="sso" />,
  },
  {
    fullBleed: true,
    title: 'Compact dashboard, RTL',
    description:
      'The same shell in Arabic: the sidebar moves to the right edge, rail tooltips open towards the page, icons mirror, nothing else changes.',
    wide: true,
    render: () => <ShellDemo locale="ar" preset="sso" />,
  },
  {
    fullBleed: true,
    title: 'Same shell, inventory preset',
    description:
      'The identical shell under the inventory preset: the sizes, icons, sidebar and top bar are the same, only the colours change.',
    wide: true,
    render: () => <ShellDemo locale="en" preset="inventory" />,
  },
  {
    fullBleed: true,
    title: 'Same shell, hr preset',
    description:
      'The identical shell under the hr preset: only the colours change.',
    wide: true,
    render: () => <ShellDemo locale="en" preset="hr" />,
  },
  {
    fullBleed: true,
    title: 'Same shell, accounts preset',
    description: 'The identical shell under the accounts preset: only the colours change.',
    wide: true,
    render: () => <ShellDemo locale="en" preset="accounts" />,
  },
  systemExample('SSO, list page, light', { system: 'sso', locale: 'ar' }),
  systemExample('Accounts, list page, light', { system: 'accounts', locale: 'ar' }),
  systemExample('HR, list page, light', { system: 'hr', locale: 'ar' }),
  systemExample('Inventory, list page, dark', { system: 'inventory', locale: 'ar', mode: 'dark' }),
  systemExample('Accounts, reject dialog', { system: 'accounts', locale: 'ar', overlay: 'reject' }),
  systemExample('SSO, list page, LTR', { system: 'sso', locale: 'en' }),
  systemExample('SSO, filters drawer', { system: 'sso', locale: 'ar', overlay: 'filters' }),
  systemExample('Inventory, status menu, dark', {
    system: 'inventory',
    locale: 'ar',
    mode: 'dark',
    overlay: 'status-menu',
  }),
];
