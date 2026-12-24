import { useState } from 'react';
import { AppShell } from '@/components/ui/app-shell';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { BuildingIcon, HomeIcon, InboxIcon, SettingsIcon } from '@/components/ui/icons';
import { NotificationsMenu, type NotificationItem } from '@/components/ui/notifications-menu';
import { SidebarBrand, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/ui/sidebar-nav';
import { SidebarTenant } from '@/components/ui/sidebar-tenant';
import { SidebarIdentity } from '@/components/ui/sidebar-user';
import { Topbar } from '@/components/ui/topbar';
import { TopbarAccount } from '@/components/ui/topbar-account';
import {
  TopbarLanguageMenu,
  TopbarLanguagePicker,
  TopbarThemeSwitch,
  TopbarThemeToggle,
} from '@/components/ui/topbar-actions';
import type { Locale } from '@/lib/locale';
import type { NavItem } from '@/lib/nav-utils';
import type { ColorMode } from '@/lib/theme';
import type { Example } from '../example-types';

const items: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    href: '#home',
    exact: true,
    icon: <HomeIcon className="size-5" />,
  },
  {
    id: 'inbox',
    label: 'Inbox',
    href: '#inbox',
    badge: 4,
    icon: <InboxIcon className="size-5" />,
  },
  {
    id: 'admin',
    label: 'Administration',
    icon: <SettingsIcon className="size-5" />,
    children: [
      { id: 'users', label: 'Users', href: '#users' },
      { id: 'roles', label: 'Roles', href: '#roles' },
    ],
  },
];

const notifications: NotificationItem[] = [
  { id: 'n1', title: 'Invoice 1042 was paid', description: 'Paid in full.', time: '5 min ago' },
  { id: 'n2', title: 'Stock count approved', time: 'Yesterday', read: true },
];

function Frame({ preset, quiet = false }: { preset?: string; quiet?: boolean }) {
  const [mode, setMode] = useState<ColorMode>('light');
  const [locale, setLocale] = useState<Locale>('en');
  const Theme = quiet ? TopbarThemeToggle : TopbarThemeSwitch;
  const Language = quiet ? TopbarLanguagePicker : TopbarLanguageMenu;
  return (
    <div
      data-preset-scope={preset}
      className="border-stroke h-[32rem] w-full overflow-hidden rounded-lg border [contain:layout]"
    >
      <AppShell
        collapsible={quiet}
        mainId={`${preset ?? 'default'}${quiet ? '-quiet' : ''}-shell-demo-main`}
        mobileBrand={
          <>
            <BuildingIcon />
            <span>SAS Suite</span>
          </>
        }
        className="h-full min-h-0 overflow-auto"
        sidebar={
          <>
            <SidebarBrand title="SAS Suite" logo={<BuildingIcon className="size-6" />} />
            <SidebarTenant label="Workspace" name="Main depot" />
            <SidebarContent>
              <SidebarNav items={items} currentPath="#home" />
            </SidebarContent>
            {quiet ? (
              <SidebarFooter>
                <SidebarIdentity name="Layla Hassan" subtitle="Operations manager" />
              </SidebarFooter>
            ) : null}
          </>
        }
        topbar={
          <Topbar
            title="Dashboard"
            actions={
              <>
                <Theme mode={mode} onModeChange={setMode} />
                <Language locale={locale} onLocaleChange={setLocale} />
                <NotificationsMenu quiet={quiet} notifications={notifications} />
                <TopbarAccount quiet={quiet} name="Layla Hassan" role="Operations manager">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem destructive>Sign out</DropdownMenuItem>
                </TopbarAccount>
              </>
            }
          />
        }
      >
        <p className="text-b1">
          The sidebar sits at the inline start (right in Arabic) and becomes a drawer below 768px,
          opened from the phone header. Tab once to reveal the skip link.
        </p>
      </AppShell>
    </div>
  );
}

export const examples: Example[] = [
  {
    title: 'Shell with sidebar and topbar',
    description:
      'Resize the window or switch the docs language to see the drawer and RTL placement.',
    wide: true,
    render: () => <Frame />,
  },
  {
    title: 'Same shell, hr preset',
    description:
      'The identical shell in the hr preset: its own colours, and slightly smaller buttons and fields.',
    wide: true,
    render: () => <Frame preset="hr" />,
  },
  {
    title: 'Collapsible sidebar and quiet top bar',
    description:
      'The button beside the brand folds the sidebar to an icon rail; the top bar controls lose their borders.',
    wide: true,
    render: () => <Frame preset="hr" quiet />,
  },
];
