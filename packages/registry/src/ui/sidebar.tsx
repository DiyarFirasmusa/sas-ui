import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'sidebar' | 'collapse' | 'expand'> = {
  en: { sidebar: 'Sidebar', collapse: 'Collapse the sidebar', expand: 'Expand the sidebar' },
  ar: {
    sidebar: 'الشريط الجانبي',
    collapse: 'طي الشريط الجانبي',
    expand: 'توسيع الشريط الجانبي',
  },
};

/**
 * What the sidebar parts need to know about the shell around them. `AppShell`
 * provides it; outside one, parts behave as a plain desktop sidebar.
 */
interface SidebarContextValue {
  /** True inside an `AppShell`. */
  inShell: boolean;
  variant: 'desktop' | 'drawer';
  mobileOpen: boolean;
  openMobile: () => void;
  /** Closes the drawer; a no-op on desktop. Call it after a navigation. */
  closeMobile: () => void;
  /** Desktop only: the sidebar shows as a 72px icon rail. */
  collapsed?: boolean;
  /** Set when the shell lets the user collapse the sidebar; the brand row shows the button. */
  toggleCollapsed?: () => void;
}

const noop = () => {};

const SidebarContext = createContext<SidebarContextValue>({
  inShell: false,
  variant: 'desktop',
  mobileOpen: false,
  openMobile: noop,
  closeMobile: noop,
});

function useSidebar(): SidebarContextValue {
  return useContext(SidebarContext);
}

type SidebarProps = ComponentProps<'aside'>;

/**
 * The sidebar column, coloured by the `sidebar-*` tokens: a fixed 248px column
 * (a 72px icon rail while the shell is collapsed) with the brand, a tenant card
 * and flat navigation. It sits at the inline
 * start of its flex parent, so it is on the right in RTL with no extra work.
 */
function Sidebar({ className, children, 'aria-label': ariaLabel, ...props }: SidebarProps) {
  const labels = useLabels(messages);
  const { collapsed = false } = useSidebar();
  return (
    <aside
      data-slot="sidebar"
      data-collapsed={collapsed || undefined}
      aria-label={ariaLabel ?? labels.sidebar}
      className={cn(
        'flex w-62 shrink-0 flex-col gap-tight overflow-x-hidden bg-sidebar p-row text-sidebar-foreground transition-[width] duration-200 motion-reduce:transition-none',
        collapsed && 'w-18',
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

interface SidebarBrandProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Logo or mark. */
  logo?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

/** Product mark and name at the top, with the collapse button when the shell offers one. */
function SidebarBrand({ logo, title, subtitle, className, ...props }: SidebarBrandProps) {
  const labels = useLabels(messages);
  const { variant, collapsed = false, toggleCollapsed } = useSidebar();
  const label = collapsed ? labels.expand : labels.collapse;
  const Arrow = collapsed ? ChevronRightIcon : ChevronLeftIcon;
  return (
    <div
      data-slot="sidebar-brand"
      className={cn(
        'flex h-10 shrink-0 items-center gap-inline',
        collapsed && 'h-auto flex-col justify-center gap-field',
        // The drawer's close button sits at the end of this row.
        variant === 'drawer' && 'pe-10',
        className,
      )}
      {...props}
    >
      {logo ? (
        <span className="flex size-10 shrink-0 items-center justify-center">{logo}</span>
      ) : null}
      <span className={cn('flex min-w-0 flex-1 flex-col', collapsed && 'sr-only')}>
        <span
          dir="auto"
          className="text-h5 truncate [text-align:-webkit-match-parent] supports-[text-align:match-parent]:[text-align:match-parent]"
        >
          {title}
        </span>
        {subtitle ? (
          <span
            dir="auto"
            className="text-b3 text-sidebar-foreground/70 truncate [text-align:-webkit-match-parent] supports-[text-align:match-parent]:[text-align:match-parent]"
          >
            {subtitle}
          </span>
        ) : null}
      </span>
      {toggleCollapsed ? (
        <button
          type="button"
          data-slot="sidebar-collapse"
          aria-label={label}
          aria-expanded={!collapsed}
          title={label}
          onClick={toggleCollapsed}
          className={cn(
            'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-sidebar-ring inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors outline-none focus-visible:outline-2 focus-visible:-outline-offset-2',
            !collapsed && '-me-2',
          )}
        >
          <Arrow />
        </button>
      ) : null}
    </div>
  );
}

/** Scrolls on its own when the navigation is taller than the viewport. */
function SidebarContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn('-mx-1 flex min-h-0 flex-1 flex-col overflow-y-auto px-1', className)}
      {...props}
    />
  );
}

interface SidebarFooterProps extends ComponentProps<'div'> {
  /** Service state beside a green dot, e.g. "All systems operational". */
  status?: string;
  /** Build or app version, shown left-to-right at the end of the status row. */
  version?: string;
}

/**
 * Pinned to the bottom of the sidebar. Pass `status` and `version` for the
 * dashboards' status row, and/or children (a user card, help links); children
 * render as given.
 */
function SidebarFooter({ status, version, className, children, ...props }: SidebarFooterProps) {
  const { collapsed = false } = useSidebar();
  return (
    <div
      data-slot="sidebar-footer"
      className={cn('mt-auto flex shrink-0 flex-col gap-field pt-row', className)}
      {...props}
    >
      {children}
      {status && !collapsed ? (
        <div className="text-b3 text-sidebar-foreground/70 flex items-center justify-between gap-3">
          <span className="inline-flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="bg-success size-2 shrink-0 rounded-full" />
            <span className="truncate">{status}</span>
          </span>
          {version ? (
            <span dir="ltr" className="shrink-0 tabular-nums">
              {version}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { Sidebar, SidebarBrand, SidebarContent, SidebarContext, SidebarFooter, useSidebar };
export type { SidebarBrandProps, SidebarContextValue, SidebarFooterProps, SidebarProps };
