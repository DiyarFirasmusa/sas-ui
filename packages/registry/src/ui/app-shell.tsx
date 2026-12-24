import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Sidebar, SidebarContext, type SidebarContextValue } from '@/components/ui/sidebar';
import { SidebarMobileHeader } from '@/components/ui/sidebar-mobile-header';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'skip' | 'navigation'> = {
  en: { skip: 'Skip to main content', navigation: 'Navigation' },
  ar: { skip: 'تخطي إلى المحتوى الرئيسي', navigation: 'التنقل' },
};

const DESKTOP_QUERY = '(min-width: 768px)';

/** Closes the drawer when the window grows past the breakpoint, so it cannot linger invisibly. */
function useCloseOnDesktop(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const query = globalThis.matchMedia?.(DESKTOP_QUERY);
    if (!query) {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        close();
      }
    };
    query.addEventListener('change', onChange);
    return () => {
      query.removeEventListener('change', onChange);
    };
  }, [open, close]);
}

interface AppShellProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Sidebar content: `SidebarBrand`, `SidebarTenant`, `SidebarContent` with a `SidebarNav`, `SidebarFooter`. Rendered on desktop and in the drawer. */
  sidebar: ReactNode;
  /** Usually a `Topbar`. */
  topbar?: ReactNode;
  /** The page. */
  children: ReactNode;
  /** Logo and name for the phone header: a strip in the sidebar's colours with the menu button, shown below `md`. */
  mobileBrand?: ReactNode;
  /** Id of the main region and target of the skip link. */
  mainId?: string;
  skipLabel?: string;
  navigationLabel?: string;
  /** Offer a button that collapses the desktop sidebar to a 72px icon rail. */
  collapsible?: boolean;
  /** Controlled collapsed state; pass it with `onCollapsedChange` to remember the choice. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Classes for the main region (padding, max width). */
  mainClassName?: string;
}

/**
 * Application frame: the sidebar at the inline start (right in RTL), a top bar
 * and the page, with a skip link. On desktop the sidebar is a fixed 248px
 * column, or with `collapsible` an icon rail on demand; below `md` it becomes a drawer opened from the phone header's menu
 * button and closed by Escape, the backdrop or following a link.
 */
function AppShell({
  sidebar,
  topbar,
  children,
  mobileBrand,
  mainId = 'main-content',
  skipLabel,
  navigationLabel,
  collapsible = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  mainClassName,
  className,
  ...props
}: AppShellProps) {
  const labels = useLabels(messages, {
    ...(skipLabel ? { skip: skipLabel } : {}),
    ...(navigationLabel ? { navigation: navigationLabel } : {}),
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => {
    setMobileOpen(false);
  };
  useCloseOnDesktop(mobileOpen, closeMobile);
  const [collapsedState, setCollapsedState] = useState(defaultCollapsed);
  const collapsed = collapsible && (collapsedProp ?? collapsedState);
  const toggleCollapsed = () => {
    setCollapsedState(!collapsed);
    onCollapsedChange?.(!collapsed);
  };

  const shared = {
    inShell: true,
    mobileOpen,
    openMobile: () => {
      setMobileOpen(true);
    },
    closeMobile,
  } satisfies Partial<SidebarContextValue>;
  const desktop: SidebarContextValue = {
    ...shared,
    variant: 'desktop',
    collapsed,
    ...(collapsible ? { toggleCollapsed } : {}),
  };
  const drawer: SidebarContextValue = { ...shared, variant: 'drawer' };

  return (
    <SidebarContext value={desktop}>
      <div
        data-slot="app-shell"
        className={cn('flex min-h-dvh bg-background text-text-primary', className)}
        {...props}
      >
        <a
          href={`#${mainId}`}
          className="focus:start-inline focus:top-inline focus:rounded-control focus:bg-primary focus:px-row focus:py-field focus:text-button-1 focus:text-primary-foreground focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:z-50 focus:ring-2 focus:outline-none"
        >
          {labels.skip}
        </a>

        <Sidebar aria-label={labels.navigation} className="sticky top-0 h-dvh max-md:hidden">
          {sidebar}
        </Sidebar>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="start"
            className="border-sidebar-border bg-sidebar text-sidebar-foreground p-row w-72 max-w-[85vw] md:hidden"
          >
            <SheetTitle className="sr-only">{labels.navigation}</SheetTitle>
            <SidebarContext value={drawer}>
              <div data-slot="sidebar-drawer" className="gap-row flex min-h-0 flex-1 flex-col">
                {sidebar}
              </div>
            </SidebarContext>
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <SidebarMobileHeader brand={mobileBrand} />
          {topbar}
          <main
            id={mainId}
            tabIndex={-1}
            className={cn('min-w-0 flex-1 p-4 outline-none md:px-7.5 md:py-6.5', mainClassName)}
          >
            {children}
          </main>
        </div>
      </div>
    </SidebarContext>
  );
}

export { AppShell };
export type { AppShellProps };
