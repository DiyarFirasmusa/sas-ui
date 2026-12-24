import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SidebarContext, type SidebarContextValue } from '@/components/ui/sidebar';
import { SidebarNav, type RenderNavLink } from '@/components/ui/sidebar-nav';
import type { NavItem } from '@/lib/nav-utils';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const items: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    href: '/',
    exact: true,
    icon: <svg aria-hidden="true" />,
  },
  {
    id: 'sales',
    label: 'Sales',
    icon: <svg aria-hidden="true" />,
    children: [
      { id: 'orders', label: 'Orders', href: '/sales/orders', badge: 3 },
      {
        id: 'invoices',
        label: 'Invoices',
        href: '/sales/invoices',
        badge: 250,
      },
    ],
  },
  {
    id: 'people',
    label: 'People',
    icon: <svg aria-hidden="true" />,
    children: [{ id: 'staff', label: 'Staff', href: '/people/staff' }],
  },
  { id: 'billing', label: 'Billing', href: '/billing', disabled: true },
];

function Nav(props: Partial<React.ComponentProps<typeof SidebarNav>>) {
  return <SidebarNav items={items} currentPath="/" {...props} />;
}

describe('SidebarNav', () => {
  it('renders links and marks the active one as the current page', () => {
    render(<Nav currentPath="/" />);
    const home = screen.getByRole('link', { name: 'Home' });
    expect(home).toHaveAttribute('href', '/');
    expect(home).toHaveAttribute('aria-current', 'page');
  });

  it('shows each group as a flat section under a small heading, with no accordion', () => {
    render(<Nav currentPath="/sales/orders" />);
    expect(screen.getByText('Sales')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sales/ })).not.toBeInTheDocument();
    const orders = screen.getByRole('link', { name: /Orders/ });
    expect(orders).toHaveAttribute('aria-current', 'page');
    expect(orders.closest('ul')).toHaveAccessibleName('Sales');
    expect(screen.getByRole('link', { name: 'Staff' })).toBeInTheDocument();
  });

  it('marks a page under a link as location, not page', () => {
    render(<Nav currentPath="/sales/orders/42" />);
    expect(screen.getByRole('link', { name: /Orders/ })).toHaveAttribute(
      'aria-current',
      'location',
    );
  });

  it('shows badges, capped', () => {
    render(<Nav currentPath="/" />);
    expect(within(screen.getByRole('link', { name: /Orders/ })).getByText('3')).toBeInTheDocument();
    expect(
      within(screen.getByRole('link', { name: /Invoices/ })).getByText('99+'),
    ).toBeInTheDocument();
  });

  it('opens and closes a group nested inside a section', async () => {
    render(
      <SidebarNav
        currentPath="/"
        items={[
          {
            id: 'top',
            label: 'Top',
            children: [
              {
                id: 'inner',
                label: 'Inner',
                children: [{ id: 'leaf', label: 'Leaf', href: '/leaf' }],
              },
            ],
          },
        ]}
      />,
    );
    const inner = screen.getByRole('button', { name: /Inner/ });
    expect(inner).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(inner);
    expect(inner).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('link', { name: 'Leaf' })).toBeInTheDocument();
  });

  it('lets the app render links with its router', async () => {
    const renderLink = vi.fn<RenderNavLink>(({ children, ...rest }) => (
      <a data-router="true" data-to={rest.href} {...rest}>
        {children}
      </a>
    ));
    render(<Nav renderLink={renderLink} />);
    const home = screen.getByRole('link', { name: 'Home' });
    expect(home).toHaveAttribute('data-router', 'true');
    expect(home).toHaveAttribute('data-to', '/');
    expect(renderLink.mock.calls[0]?.[1]?.id).toBe('home');
  });

  it('follows isActive instead of the path', () => {
    render(<Nav currentPath="/" isActive={(item) => item.id === 'staff'} />);
    expect(screen.getByRole('link', { name: 'Staff' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('calls onNavigate and closes the mobile drawer on link press', async () => {
    const onNavigate = vi.fn();
    const closeMobile = vi.fn();
    const value: SidebarContextValue = {
      inShell: true,
      variant: 'drawer',
      mobileOpen: true,
      openMobile: vi.fn(),
      closeMobile,
    };
    render(
      <SidebarContext value={value}>
        <Nav
          onNavigate={onNavigate}
          renderLink={({ children, ...props }) => (
            <a
              {...props}
              onClick={(event) => {
                event.preventDefault();
                props.onClick?.(event);
              }}
            >
              {children}
            </a>
          )}
        />
      </SidebarContext>,
    );
    await userEvent.click(screen.getByRole('link', { name: 'Home' }));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 'home' }));
    expect(closeMobile).toHaveBeenCalledOnce();
  });

  it('does not make disabled items navigable', () => {
    render(<Nav />);
    expect(screen.queryByRole('link', { name: 'Billing' })).not.toBeInTheDocument();
    expect(screen.getByText('Billing').closest('[aria-disabled]')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('keeps focus order and exposes the nav landmark', async () => {
    render(<Nav />);
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: /Orders/ })).toHaveFocus();
  });

  describe('styling', () => {
    it('draws rows as flat 40px rows and the active one from the selected tokens', () => {
      render(<Nav currentPath="/sales/orders" />);
      expect(screen.getByRole('link', { name: /Orders/ })).toHaveClass(
        'h-10',
        'rounded-md',
        'text-h5',
        'bg-sidebar-selected',
        'text-sidebar-selected-foreground',
      );
      expect(screen.getByRole('link', { name: /Invoices/ })).not.toHaveClass('bg-sidebar-selected');
      expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('h-10', 'text-h5');
    });
  });

  describe('pinned entries', () => {
    const withPinned: NavItem[] = [
      ...items.slice(0, 2),
      { id: 'settings', label: 'Settings', href: '/settings', pinned: true },
    ];

    it('sit in their own section at the bottom under a divider', () => {
      render(<SidebarNav items={withPinned} currentPath="/" />);
      const settings = screen.getByRole('link', { name: 'Settings' });
      expect(settings.closest('ul')?.parentElement?.parentElement).toHaveClass(
        'mt-auto',
        'border-t',
        'border-sidebar-border',
      );
    });

    it('lists pinned groups last as their own labelled section', () => {
      render(
        <SidebarNav
          items={[
            ...items,
            {
              id: 'entity',
              label: 'Entity settings',
              pinned: true,
              children: [{ id: 'units', label: 'Units', href: '/units' }],
            },
          ]}
          currentPath="/"
        />,
      );
      const units = screen.getByRole('link', { name: 'Units' });
      expect(units.closest('ul')).toHaveAccessibleName('Entity settings');
      expect(units.closest('ul')?.parentElement?.parentElement).toHaveClass('mt-auto', 'border-t');
    });
  });

  it('localises the landmark and keeps RTL order', () => {
    renderWithLocale(<Nav currentPath="/sales/orders" />, { locale: 'ar' });
    expect(screen.getByRole('navigation', { name: 'التنقل الرئيسي' })).toBeInTheDocument();
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('has no axe violations', async () => {
    render(<Nav currentPath="/sales/orders" />);
    await expectNoA11yViolations();
  });
});

describe('SidebarNav in a collapsed shell', () => {
  const rail: SidebarContextValue = {
    inShell: true,
    variant: 'desktop',
    mobileOpen: false,
    openMobile: () => {},
    closeMobile: () => {},
    collapsed: true,
  };

  function renderRail(
    props: Partial<React.ComponentProps<typeof SidebarNav>> = {},
    locale: 'en' | 'ar' = 'en',
  ) {
    return renderWithLocale(
      <SidebarContext value={rail}>
        <Nav {...props} />
      </SidebarContext>,
      { locale },
    );
  }

  it('shows icons only, each named after its label and count', () => {
    renderRail();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByText('Home')).not.toBeInTheDocument();
    expect(screen.queryByText('Sales')).not.toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Sales' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Orders (3)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Invoices (99+)' })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-slot="sidebar-rail-dot"]')).toHaveLength(2);
    expect(screen.getByRole('img', { name: 'Billing' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('hides the letter that stands in for a missing icon', () => {
    renderRail({ items: [{ id: 'orders', label: 'Orders', href: '/orders', badge: 3 }] });
    const link = screen.getByRole('link', { name: 'Orders (3)' });
    expect(within(link).getByText('O')).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the name in a tooltip on keyboard focus', async () => {
    renderRail();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });

  it.each([
    ['en', 'Sales', 'Orders'],
    ['ar', 'المبيعات', 'الطلبات'],
  ] as const)('opens a group as a menu of its links (%s)', async (locale, group, child) => {
    const onNavigate = vi.fn();
    renderRail(
      {
        items: [
          {
            id: 'work',
            label: 'Work',
            children: [
              {
                id: 'sales',
                label: group,
                children: [
                  {
                    id: 'orders',
                    label: child,
                    href: '#orders',
                    matches: ['/sales/orders'],
                    badge: 3,
                  },
                  { id: 'closed', label: 'Closed', href: '#closed', disabled: true },
                ],
              },
            ],
          },
        ],
        currentPath: '/sales/orders/7',
        onNavigate,
      },
      locale,
    );
    await userEvent.click(screen.getByRole('button', { name: `${group} (3)` }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByText(group)).toBeInTheDocument();
    const link = within(menu).getByRole('menuitem', { name: new RegExp(child) });
    expect(link).toHaveAttribute('href', '#orders');
    expect(link).toHaveAttribute('aria-current', 'location');
    expect(within(link).getByText('3')).toBeInTheDocument();
    const disabled = within(menu).getByRole('menuitem', { name: 'Closed' });
    expect(disabled).not.toHaveAttribute('href');
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await expectNoA11yViolations();
    await userEvent.click(link);
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it('has no axe violations', async () => {
    renderRail();
    await expectNoA11yViolations();
  });
});
