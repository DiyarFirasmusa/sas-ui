import { useState, type ComponentProps, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { CheckIcon, ChevronRightIcon } from '@/components/ui/icons';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { topbarChip } from '@/components/ui/topbar';
import { BellIcon } from '@/components/ui/topbar-icons';
import { fillTemplate } from '@/lib/format-message';
import { useLabels, type Messages } from '@/lib/locale';
import { formatBadge } from '@/lib/nav-utils';
import { cn } from '@/lib/utils';

const messages: Messages<
  | 'notifications'
  | 'withCount'
  | 'titleWithUnread'
  | 'empty'
  | 'markAllRead'
  | 'unread'
  | 'loading'
  | 'error'
  | 'retry'
  | 'loadMore'
  | 'viewAll'
> = {
  en: {
    notifications: 'Notifications',
    withCount: 'Notifications, {count} unread',
    titleWithUnread: 'Notifications ({count} unread)',
    empty: 'You are all caught up.',
    markAllRead: 'Mark all as read',
    unread: 'Unread',
    loading: 'Loading notifications',
    error: 'Notifications could not be loaded.',
    retry: 'Try again',
    loadMore: 'Load more',
    viewAll: 'View all notifications',
  },
  ar: {
    notifications: 'الإشعارات',
    withCount: 'الإشعارات، {count} غير مقروء',
    titleWithUnread: 'الإشعارات ({count} غير مقروء)',
    empty: 'لا توجد إشعارات جديدة.',
    markAllRead: 'تعليم الكل كمقروء',
    unread: 'غير مقروء',
    loading: 'جارٍ تحميل الإشعارات',
    error: 'تعذّر تحميل الإشعارات.',
    retry: 'أعد المحاولة',
    loadMore: 'تحميل المزيد',
    viewAll: 'عرض كل الإشعارات',
  },
};

interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  /** Display text such as "5 min ago"; the app formats it. */
  time?: string;
  /** Kind or sender, in front of the time: plain text or a small `Badge`. */
  label?: ReactNode;
  read?: boolean;
}

type ViewAllLinkProps = ComponentProps<'a'> & { href: string };

interface NotificationsMenuProps<TItem extends NotificationItem = NotificationItem> {
  notifications?: readonly TItem[];
  /** Overrides the badge when the total is known server-side. Defaults to the unread count. */
  count?: number;
  /** Shows skeleton rows in the list. */
  loading?: boolean;
  /** Shows an error with a retry button in the list; a string adds the reason. */
  error?: boolean | string;
  onRetry?: () => void;
  onSelect?: (notification: TItem) => void;
  onMarkAllRead?: () => void;
  /** Disables "mark all as read" while the request runs. */
  markingAllRead?: boolean;
  /** Controlled open state, for an app that loads the list when it opens. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shows a button for older notifications under the list. */
  hasMore?: boolean;
  onLoadMore?: () => void;
  loadingMore?: boolean;
  /** Address of the page with every notification; adds a link under the list. */
  viewAllHref?: string;
  /** Renders that link with the app's router. */
  renderLink?: (props: ViewAllLinkProps) => ReactNode;
  labels?: Partial<Record<keyof (typeof messages)['en'], string>>;
  /** Borderless trigger, beside the other `quiet` top bar buttons. */
  quiet?: boolean;
  className?: string;
}

function NotificationRow<TItem extends NotificationItem>({
  item,
  unreadLabel,
  onSelect,
}: {
  item: TItem;
  unreadLabel: string;
  onSelect?: (notification: TItem) => void;
}) {
  const unread = item.read !== true;
  return (
    <button
      type="button"
      data-unread={unread || undefined}
      onClick={() => onSelect?.(item)}
      className={cn(
        'flex min-h-11 w-full items-start gap-inline rounded-lg p-inline text-start transition-colors outline-none',
        'hover:bg-hover-row focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-highlight',
        unread && 'bg-primary-light hover:bg-primary-light',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'mt-1.5 size-2 shrink-0 rounded-full',
          unread ? 'bg-primary-highlight' : 'bg-transparent',
        )}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        {item.time || item.label ? (
          <span className="gap-field flex items-center">
            {item.label ? (
              <span dir="auto" className="text-b3 text-text-secondary min-w-0 truncate">
                {item.label}
              </span>
            ) : null}
            {item.time ? (
              <span dir="auto" className="text-b3 text-text-muted ms-auto shrink-0 tabular-nums">
                {item.time}
              </span>
            ) : null}
          </span>
        ) : null}
        <span dir="auto" className={cn('text-text-primary', unread ? 'text-h5' : 'text-b2')}>
          {unread ? <span className="sr-only">{unreadLabel}: </span> : null}
          {item.title}
        </span>
        {item.description ? (
          <span dir="auto" className="text-b3 text-text-secondary line-clamp-2">
            {item.description}
          </span>
        ) : null}
      </span>
    </button>
  );
}

/**
 * Bell in the top bar with an unread count; opens a popover of the latest
 * notifications (unread ones tinted, with a dot), a "mark all as read" button,
 * an optional link to the page with all of them, and designed loading, error
 * and empty states.
 */
function NotificationsMenu<TItem extends NotificationItem = NotificationItem>({
  notifications = [],
  count,
  loading = false,
  error = false,
  onRetry,
  onSelect,
  onMarkAllRead,
  markingAllRead = false,
  open,
  onOpenChange,
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  viewAllHref,
  renderLink = ({ children, ...props }) => <a {...props}>{children}</a>,
  labels: overrides,
  quiet = false,
  className,
}: NotificationsMenuProps<TItem>) {
  const labels = useLabels(messages, overrides);
  const [innerOpen, setInnerOpen] = useState(false);
  const changeOpen = (next: boolean) => {
    setInnerOpen(next);
    onOpenChange?.(next);
  };
  const unread = count ?? notifications.filter((item) => item.read !== true).length;
  const shown = formatBadge(unread);

  return (
    <Popover open={open ?? innerOpen} onOpenChange={changeOpen}>
      <PopoverTrigger
        data-slot="notifications-menu"
        aria-label={
          unread > 0 ? fillTemplate(labels.withCount, { count: shown }) : labels.notifications
        }
        className={cn(topbarChip(quiet ? 'quiet' : 'icon'), className)}
      >
        <BellIcon className="size-4.5" />
        {unread > 0 ? (
          <span
            aria-hidden="true"
            data-slot="notifications-count"
            className="rounded-pill pointer-events-none absolute end-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center bg-(--unread-badge,var(--danger-solid)) px-[3px] text-[9px] leading-4 font-semibold text-(color:--unread-badge-foreground,var(--danger-foreground)) tabular-nums"
          >
            <bdi dir="ltr">{shown}</bdi>
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        positionMethod="fixed"
        data-slot="notifications-popup"
        className="shadow-mid flex max-h-[min(32rem,var(--available-height))] w-[min(22.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg p-0"
      >
        <div className="gap-inline border-stroke-subtle px-row py-inline flex flex-col items-start border-b">
          <PopoverTitle className="text-h4">
            {unread > 0
              ? fillTemplate(labels.titleWithUnread, { count: shown })
              : labels.notifications}
          </PopoverTitle>
          {onMarkAllRead && unread > 0 ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={markingAllRead}
              onClick={onMarkAllRead}
            >
              <CheckIcon />
              {labels.markAllRead}
            </Button>
          ) : null}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading ? (
            <div
              role="status"
              aria-label={labels.loading}
              className="gap-field p-inline flex flex-col"
            >
              {[0, 1, 2].map((row) => (
                <div key={row} className="gap-field flex flex-col">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-40" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="gap-inline px-row py-panel flex flex-col items-center text-center"
            >
              <p className="text-b2 text-text-secondary">{labels.error}</p>
              {typeof error === 'string' ? (
                <p dir="auto" className="text-b3 text-text-muted">
                  {error}
                </p>
              ) : null}
              {onRetry ? (
                <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                  {labels.retry}
                </Button>
              ) : null}
            </div>
          ) : notifications.length === 0 ? (
            <p className="px-row py-panel text-b2 text-text-muted text-center">{labels.empty}</p>
          ) : (
            <ul className="flex flex-col gap-1 p-1">
              {notifications.map((item) => (
                <li key={item.id}>
                  <NotificationRow item={item} unreadLabel={labels.unread} onSelect={onSelect} />
                </li>
              ))}
              {hasMore ? (
                <li className="flex justify-center p-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={loadingMore}
                    onClick={onLoadMore}
                  >
                    {labels.loadMore}
                  </Button>
                </li>
              ) : null}
            </ul>
          )}
        </div>
        {viewAllHref === undefined
          ? null
          : renderLink({
              href: viewAllHref,
              className:
                'flex min-h-11 items-center justify-between gap-inline border-t border-stroke-subtle px-row py-field text-h5 text-text-primary outline-none hover:bg-hover-row focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-highlight',
              onClick: () => {
                changeOpen(false);
              },
              children: (
                <>
                  {labels.viewAll}
                  <ChevronRightIcon className="text-text-secondary size-4 shrink-0" />
                </>
              ),
            })}
      </PopoverContent>
    </Popover>
  );
}

export { NotificationsMenu };
export type { NotificationItem, NotificationsMenuProps };
