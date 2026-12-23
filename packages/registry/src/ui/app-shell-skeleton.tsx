import { useState, type ComponentProps, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'loading'> = {
  en: { loading: 'Loading' },
  ar: { loading: 'جارٍ التحميل' },
};

/** Placeholder block in the sidebar's colours. Decorative: use it in the slots of `AppShellSkeleton`. */
function SidebarSkeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-skeleton"
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-md bg-sidebar-foreground/15 motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}

interface AppShellSkeletonProps extends ComponentProps<'div'> {
  /** Accessible name of the loading region; defaults to "Loading". */
  label?: string;
  /**
   * Milliseconds after the page started loading before the frame shows, so a
   * fast start paints no skeleton at all. Give it the delay of the static
   * markup in index.html and the two share one clock. Default 0: at once.
   */
  appearAfter?: number;
  /** Placeholder rows in the navigation. Default 8. */
  navRows?: number;
  /** Placeholders between the brand and the navigation: a tenant card, a switcher. Use `SidebarSkeleton`. */
  sidebarHeader?: ReactNode;
  /** Placeholders pinned to the bottom of the sidebar, e.g. the user card. Use `SidebarSkeleton`. */
  sidebarFooter?: ReactNode;
  /** Placeholder of the page. A title and one panel by default, which suits lists and dashboards alike. */
  children?: ReactNode;
}

/**
 * The frame of `AppShell` while the session or the first page loads: the same
 * sidebar, phone header, top bar and page padding, so nothing moves when the
 * real shell takes its place. The blocks pulse from full strength, so it can
 * also take over from static markup in index.html without a visible jump.
 */
function AppShellSkeleton({
  label,
  appearAfter = 0,
  navRows = 8,
  sidebarHeader,
  sidebarFooter,
  className,
  style,
  children,
  ...props
}: AppShellSkeletonProps) {
  const labels = useLabels(messages, label ? { loading: label } : undefined);
  const [delay] = useState(() => Math.max(0, Math.round(appearAfter - performance.now())));
  return (
    <div
      data-slot="app-shell-skeleton"
      role="status"
      aria-busy="true"
      aria-label={labels.loading}
      className={cn(
        'flex h-dvh overflow-hidden bg-background',
        delay > 0 && 'transition-opacity duration-200 starting:opacity-0',
        className,
      )}
      style={delay > 0 ? { ...style, transitionDelay: `${delay}ms` } : style}
      {...props}
    >
      <div
        data-slot="app-shell-skeleton-sidebar"
        className="gap-tight bg-sidebar p-row flex w-62 shrink-0 flex-col max-md:hidden"
      >
        <div className="gap-inline flex h-10 shrink-0 items-center">
          <SidebarSkeleton className="size-10 shrink-0" />
          <SidebarSkeleton className="h-4 w-28" />
        </div>
        {sidebarHeader}
        <div className="gap-tight flex flex-col">
          {Array.from({ length: Math.max(0, navRows) }, (_, index) => (
            <SidebarSkeleton key={index} className="h-10 w-full" />
          ))}
        </div>
        {sidebarFooter ? (
          <div className="gap-field pt-row mt-auto flex shrink-0 flex-col">{sidebarFooter}</div>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          data-slot="app-shell-skeleton-mobile-header"
          className="bg-sidebar flex h-18 shrink-0 items-center gap-3 px-4 md:hidden"
        >
          <SidebarSkeleton className="size-11 shrink-0 rounded-lg" />
          <SidebarSkeleton className="h-4 w-28" />
        </div>
        <div
          data-slot="app-shell-skeleton-topbar"
          className="gap-field border-primary/5 bg-surface/92 flex h-16 w-full shrink-0 items-center justify-between border-b px-4 max-md:hidden md:px-7"
        >
          <Skeleton shimmer={false} className="h-5 w-40" />
          <div className="gap-field flex shrink-0 items-center">
            <Skeleton shimmer={false} className="size-9" />
            <Skeleton shimmer={false} className="size-9" />
            <Skeleton shimmer={false} className="h-9 w-16" />
            <Skeleton shimmer={false} className="h-11 w-44" />
          </div>
        </div>
        <div data-slot="app-shell-skeleton-main" className="min-w-0 flex-1 p-4 md:px-7.5 md:py-6.5">
          {children ?? (
            <div className="flex flex-col gap-6">
              <div className="gap-field flex flex-col">
                <Skeleton shimmer={false} className="h-8 w-56 max-w-full" />
                <Skeleton shimmer={false} className="h-4 w-80 max-w-full" />
              </div>
              <div className="gap-row rounded-modal border-stroke bg-surface p-panel flex h-96 flex-col overflow-hidden border">
                {Array.from({ length: 7 }, (_, index) => (
                  <Skeleton key={index} shimmer={false} className="h-8 w-full shrink-0" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { AppShellSkeleton, SidebarSkeleton };
export type { AppShellSkeletonProps };
