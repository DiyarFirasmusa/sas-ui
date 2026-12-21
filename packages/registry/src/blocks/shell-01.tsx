import type { ReactNode } from 'react';
import {
  ShellNotifications,
  type ShellNotification,
} from '@/components/blocks/shell-notifications';
import {
  sampleCommands,
  sampleNav,
  sampleNotifications,
  sampleUser,
  sampleWorkspace,
} from '@/components/blocks/shell-sample';
import { navSearchItems, ShellSearch, type SearchItem } from '@/components/blocks/shell-search';
import { ShellUserMenu, type ShellUser } from '@/components/blocks/shell-user-menu';
import { AppShell, type AppShellProps } from '@/components/ui/app-shell';
import { BuildingIcon } from '@/components/ui/icons';
import { SidebarBrand, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { SidebarNav, type RenderNavLink } from '@/components/ui/sidebar-nav';
import { SidebarTenant } from '@/components/ui/sidebar-tenant';
import { Topbar } from '@/components/ui/topbar';
import { TopbarLanguageMenu, TopbarThemeSwitch } from '@/components/ui/topbar-actions';
import { useLabels, useLocale, type Locale, type Messages } from '@/lib/locale';
import type { NavItem } from '@/lib/nav-utils';
import type { ColorMode } from '@/lib/theme';

const messages: Messages<'brand' | 'pages'> = {
  en: { brand: 'SAS Suite', pages: 'Pages' },
  ar: { brand: 'حزمة ساس', pages: 'الصفحات' },
};

/** Default logo: a bare glyph in the sidebar's text colour, as in the dashboards. */
function BrandMark() {
  return <BuildingIcon className="size-6" />;
}

interface Shell01Props extends Omit<AppShellProps, 'sidebar' | 'topbar' | 'children' | 'title'> {
  /** Navigation tree; groups expand in the sidebar and filter nothing, so pass only what the user may see. */
  items?: readonly NavItem[];
  currentPath?: string;
  /** Opening a group closes its siblings. */
  accordion?: boolean;
  /** Called when a nav link or a palette page is chosen; drive your router from it. */
  onNavigate?: (item: NavItem) => void;
  renderLink?: RenderNavLink;
  /** Product mark and name at the top of the sidebar. */
  brand?: { logo?: ReactNode; title: ReactNode; subtitle?: ReactNode };
  /** The workspace, warehouse or tenant under the brand, as an info card. `false` leaves it out. */
  workspace?: { label: string; name: string; detail?: string } | false;
  user?: ShellUser;
  /**
   * Where the account menu lives: the top bar or a block at the bottom of the
   * sidebar. The sidebar block also appears in the phone drawer, where the top
   * bar is hidden.
   */
  userPlacement?: 'topbar' | 'sidebar';
  onProfile?: () => void;
  onSignOut?: () => void;
  /** Shows the language control of the top bar when set. */
  onLocaleChange?: (locale: Locale) => void;
  mode?: ColorMode;
  /** Shows the theme switch of the top bar when set. */
  onModeChange?: (mode: ColorMode) => void;
  notifications?: readonly ShellNotification[];
  onNotificationSelect?: (notification: ShellNotification) => void;
  onMarkAllRead?: () => void;
  /** Palette entries besides the pages taken from `items`. */
  commands?: readonly SearchItem[];
  onCommandSelect?: (command: SearchItem) => void;
  /** Page title shown in the topbar; render your own `<h1>` in the content. */
  title?: ReactNode;
  /** Extra controls in the topbar, before search and notifications. */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * The application layout: a fixed sidebar (brand, tenant info card, flat
 * navigation sections; a drawer on phones) and a top bar with title, command
 * palette (⌘K / Ctrl+K), theme and language controls, a notification bell and
 * the account chip. `children` is the page. Every list and handler is a prop
 * with a sample default.
 */
function Shell01({
  items,
  currentPath,
  accordion = true,
  onNavigate,
  renderLink,
  brand,
  workspace,
  user,
  userPlacement = 'topbar',
  onProfile,
  onSignOut,
  onLocaleChange,
  mode,
  onModeChange,
  notifications,
  onNotificationSelect,
  onMarkAllRead,
  commands,
  onCommandSelect,
  title,
  actions,
  mobileBrand,
  children,
  ...shellProps
}: Shell01Props) {
  const labels = useLabels(messages);
  const { locale } = useLocale();
  const navItems = items ?? sampleNav(locale);
  const account = user ?? sampleUser(locale);
  const sample = sampleWorkspace(locale);
  const tenant = workspace === undefined ? sample : workspace;
  const searchItems = [
    ...navSearchItems(navItems, labels.pages),
    ...(commands ?? sampleCommands(locale)),
  ];
  const brandTitle = brand?.title ?? labels.brand;
  const mark = brand?.logo ?? <BrandMark />;
  const userInSidebar = userPlacement === 'sidebar';

  const selectCommand = (command: SearchItem) => {
    const page = navItems.find((item) => item.id === command.id);
    if (page) {
      onNavigate?.(page);
    }
    onCommandSelect?.(command);
  };

  return (
    <AppShell
      {...shellProps}
      mobileBrand={
        mobileBrand ?? (
          <>
            {mark}
            <span dir="auto" className="truncate">
              {brandTitle}
            </span>
          </>
        )
      }
      sidebar={
        <>
          <SidebarBrand logo={mark} title={brandTitle} subtitle={brand?.subtitle} />
          {tenant === false ? null : <SidebarTenant {...tenant} />}
          <SidebarContent>
            <SidebarNav
              items={navItems}
              currentPath={currentPath}
              accordion={accordion}
              onNavigate={onNavigate}
              renderLink={renderLink}
            />
          </SidebarContent>
          <SidebarFooter className="empty:hidden">
            <ShellUserMenu
              variant="sidebar"
              user={account}
              drawerOnly={!userInSidebar}
              onProfile={onProfile}
              onSignOut={onSignOut}
              onLocaleChange={onLocaleChange}
              mode={mode}
              onModeChange={onModeChange}
            />
          </SidebarFooter>
        </>
      }
      topbar={
        <Topbar
          title={title}
          actions={
            <>
              {actions}
              <ShellSearch items={searchItems} onSelect={selectCommand} />
              {onModeChange ? (
                <TopbarThemeSwitch mode={mode ?? 'system'} onModeChange={onModeChange} />
              ) : null}
              {onLocaleChange ? (
                <TopbarLanguageMenu locale={locale} onLocaleChange={onLocaleChange} />
              ) : null}
              <ShellNotifications
                notifications={notifications ?? sampleNotifications(locale)}
                onSelect={onNotificationSelect}
                onMarkAllRead={onMarkAllRead}
              />
              {userInSidebar ? null : (
                <ShellUserMenu
                  variant="topbar"
                  user={account}
                  onProfile={onProfile}
                  onSignOut={onSignOut}
                />
              )}
            </>
          }
        />
      }
    >
      {children}
    </AppShell>
  );
}

export { Shell01 };
export type { Shell01Props };
