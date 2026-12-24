import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'sidebar'> = {
  en: { sidebar: 'Sidebar' },
  ar: { sidebar: 'الشريط الجانبي' },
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
 * with the brand, a tenant card and flat navigation. It sits at the inline
 * start of its flex parent, so it is on the right in RTL with no extra work.
 */
function Sidebar({ className, children, 'aria-label': ariaLabel, ...props }: SidebarProps) {
  const labels = useLabels(messages);
  return (
    <aside
      data-slot="sidebar"
      aria-label={ariaLabel ?? labels.sidebar}
      className={cn(
        'flex w-62 shrink-0 flex-col gap-tight overflow-x-hidden bg-sidebar p-row text-sidebar-foreground',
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

/** Product mark and name at the top. */
function SidebarBrand({ logo, title, subtitle, className, ...props }: SidebarBrandProps) {
  const { variant } = useSidebar();
  return (
    <div
      data-slot="sidebar-brand"
      className={cn(
        'flex h-10 shrink-0 items-center gap-inline',
        // The drawer's close button sits at the end of this row.
        variant === 'drawer' && 'pe-10',
        className,
      )}
      {...props}
    >
      {logo ? (
        <span className="flex size-10 shrink-0 items-center justify-center">{logo}</span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span dir="auto" className="text-h5 truncate [text-align:match-parent]">
          {title}
        </span>
        {subtitle ? (
          <span
            dir="auto"
            className="text-b3 text-sidebar-foreground/70 truncate [text-align:match-parent]"
          >
            {subtitle}
          </span>
        ) : null}
      </span>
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
  return (
    <div
      data-slot="sidebar-footer"
      className={cn('mt-auto flex shrink-0 flex-col gap-field pt-row', className)}
      {...props}
    >
      {children}
      {status ? (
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
