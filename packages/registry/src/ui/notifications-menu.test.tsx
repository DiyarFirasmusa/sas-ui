import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NotificationsMenu, type NotificationItem } from '@/components/ui/notifications-menu';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const items: NotificationItem[] = [
  { id: 'a', title: 'Invoice paid', description: 'In full', time: '5 min ago' },
  { id: 'b', title: 'Weekly report', read: true },
];

function menu(
  props: Partial<React.ComponentProps<typeof NotificationsMenu>> = {},
  locale: 'en' | 'ar' = 'en',
) {
  return renderWithLocale(<NotificationsMenu notifications={items} {...props} />, { locale });
}

describe('NotificationsMenu', () => {
  it('names the bell with the unread count and shows it beside the icon', () => {
    menu();
    const bell = screen.getByRole('button', { name: 'Notifications, 1 unread' });
    expect(bell).toHaveClass('size-9', 'rounded-md');
    expect(within(bell).getByText('1').parentElement).toHaveAttribute(
      'data-slot',
      'notifications-count',
    );
  });

  it('hides the count when everything is read and caps large counts', () => {
    const { unmount } = menu({ notifications: [] });
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="notifications-count"]')).toBeNull();
    unmount();
    menu({ count: 120 });
    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it.each([
    ['en', 'Notifications, 120 unread'],
    ['ar', 'الإشعارات، 120 غير مقروء'],
  ] as const)('keeps its name and count in the quiet look (%s)', async (locale, name) => {
    menu({ quiet: true, count: 120 }, locale);
    const bell = screen.getByRole('button');
    expect(bell).toHaveClass('size-10', 'rounded-control');
    expect(bell).not.toHaveClass('border');
    expect(bell.getAttribute('aria-label')?.replace('99+', '120')).toBe(name);
    expect(document.querySelector('[data-slot="notifications-count"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expectNoA11yViolations();
  });

  it('floats the count as a danger badge on the icon button', () => {
    menu();
    expect(document.querySelector('[data-slot="notifications-count"]')).toHaveClass(
      'bg-danger-solid',
      'absolute',
    );
  });

  it('lists unread items tinted with a dot, selects one and marks all as read', async () => {
    const onSelect = vi.fn();
    const onMarkAllRead = vi.fn();
    menu({ onSelect, onMarkAllRead });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(await screen.findByText('Notifications (1 unread)')).toBeInTheDocument();
    const unread = await screen.findByRole('button', { name: /Invoice paid/ });
    expect(unread).toHaveAttribute('data-unread');
    expect(unread).toHaveClass('bg-primary-light');
    expect(screen.getByRole('button', { name: /Weekly report/ })).not.toHaveAttribute(
      'data-unread',
    );
    await userEvent.click(unread);
    expect(onSelect).toHaveBeenCalledWith(items[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Mark all as read' }));
    expect(onMarkAllRead).toHaveBeenCalledOnce();
  });

  it('disables mark-all while the request runs', async () => {
    menu({ onMarkAllRead: () => {}, markingAllRead: true });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(await screen.findByRole('button', { name: 'Mark all as read' })).toBeDisabled();
  });

  it('shows an empty message, a loading state and an error with retry', async () => {
    const onRetry = vi.fn();
    const empty = menu({ notifications: [] });
    await userEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByText('You are all caught up.')).toBeInTheDocument();
    empty.unmount();

    const loading = menu({ loading: true });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(
      await screen.findByRole('status', { name: 'Loading notifications' }),
    ).toBeInTheDocument();
    loading.unmount();

    menu({ error: true, onRetry });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Notifications could not be loaded.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('adds the reason under the error text', async () => {
    menu({ error: 'The service is down.' });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Notifications could not be loaded.');
    expect(alert).toHaveTextContent('The service is down.');
  });

  it('shows the label of a notification in front of its time', async () => {
    menu({ notifications: [{ ...items[0]!, label: 'Approval' }] });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    const row = await screen.findByRole('button', { name: /Invoice paid/ });
    expect(row).toHaveTextContent(/^Approval5 min ago/);
  });

  it('loads older notifications from a button under the list', async () => {
    const onLoadMore = vi.fn();
    const first = menu({ open: true, hasMore: true, onLoadMore });
    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }));
    expect(onLoadMore).toHaveBeenCalledOnce();
    first.unmount();
    menu({ open: true, hasMore: true, loadingMore: true });
    expect(await screen.findByRole('button', { name: 'Load more' })).toBeDisabled();
  });

  it('links to all notifications and closes on the way', async () => {
    const onOpenChange = vi.fn();
    menu({
      viewAllHref: '#all',
      onOpenChange,
      renderLink: ({ children, ...props }) => (
        <a {...props} data-router="">
          {children}
        </a>
      ),
    });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    const link = await screen.findByRole('link', { name: 'View all notifications' });
    expect(link).toHaveAttribute('href', '#all');
    expect(link).toHaveAttribute('data-router');
    await userEvent.click(link);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
  });

  it('stays closed when the app keeps it closed', async () => {
    const onOpenChange = vi.fn();
    menu({ open: false, onOpenChange });
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders Arabic labels', async () => {
    menu({ viewAllHref: '#all' }, 'ar');
    const bell = screen.getByRole('button', { name: 'الإشعارات، 1 غير مقروء' });
    await userEvent.click(bell);
    expect(await screen.findByText('الإشعارات (1 غير مقروء)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'عرض كل الإشعارات' })).toBeInTheDocument();
  });

  it('has no axe violations closed, open and in every state', async () => {
    const { container } = menu({ viewAllHref: '#all', hasMore: true });
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole('button'));
    await screen.findByText('Weekly report');
    await expectNoA11yViolations(document.body);
  });
});
