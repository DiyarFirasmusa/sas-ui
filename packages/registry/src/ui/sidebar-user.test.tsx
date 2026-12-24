import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { SidebarContext, type SidebarContextValue } from '@/components/ui/sidebar';
import { SidebarIdentity, SidebarUser } from '@/components/ui/sidebar-user';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const base: SidebarContextValue = {
  inShell: true,
  variant: 'desktop',
  mobileOpen: false,
  openMobile: () => {},
  closeMobile: () => {},
};

function user(
  value: Partial<SidebarContextValue> = {},
  props: { drawerOnly?: boolean; plain?: boolean; onSignOut?: () => void } = {},
) {
  return renderWithLocale(
    <SidebarContext value={{ ...base, ...value }}>
      <SidebarUser
        name="Layla Hassan"
        subtitle="Operations manager"
        drawerOnly={props.drawerOnly}
        plain={props.plain}
      >
        <DropdownMenuItem onClick={props.onSignOut}>Sign out</DropdownMenuItem>
      </SidebarUser>
    </SidebarContext>,
  );
}

describe('SidebarUser', () => {
  it('shows the avatar, name and role on a ghost row that opens the menu', async () => {
    const onSignOut = vi.fn();
    user({}, { onSignOut });
    const trigger = document.querySelector('[data-slot="sidebar-user"]');
    expect(trigger).toHaveClass('hover:bg-sidebar-accent', 'text-sidebar-foreground');
    expect(screen.getByText('Layla Hassan')).toHaveClass('text-h5');
    expect(screen.getByText('Operations manager')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });

  it.each([false, true])('is named after its visible text only (plain: %s)', (plain) => {
    user({}, { plain });
    expect(screen.getByRole('button')).toHaveAccessibleName(
      /^Layla Hassan\s*Operations manager$/,
    );
  });

  it('draws a white round avatar without a chevron when plain', () => {
    user({}, { plain: true });
    const trigger = document.querySelector('[data-slot="sidebar-user"]');
    expect(trigger?.querySelector('[data-slot="avatar"]')).toHaveClass('size-9', '*:bg-white!');
    expect(trigger?.querySelector('svg')).toBeNull();
  });

  it('with drawerOnly renders in the phone drawer and not on desktop', () => {
    const desktop = user({}, { drawerOnly: true });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    desktop.unmount();
    user({ variant: 'drawer' }, { drawerOnly: true });
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('has no axe violations closed and open', async () => {
    const { container } = user();
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole('button'));
    await screen.findByRole('menu');
    await expectNoA11yViolations(document.body);
  });
});

describe('SidebarIdentity', () => {
  it.each([
    ['en', 'Layla Hassan', 'Operations manager'],
    ['ar', 'ليلى حسن', 'مديرة العمليات'],
  ] as const)(
    'shows the person and job title as text, not a button (%s)',
    async (locale, name, title) => {
      renderWithLocale(<SidebarIdentity name={name} subtitle={title} />, { locale });
      expect(screen.getByText(name)).toBeInTheDocument();
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      await expectNoA11yViolations();
    },
  );

  it('is hidden in the rail', () => {
    renderWithLocale(
      <SidebarContext value={{ ...base, collapsed: true }}>
        <SidebarIdentity name="Layla Hassan" subtitle="Operations manager" />
      </SidebarContext>,
    );
    expect(document.querySelector('[data-slot="sidebar-identity"]')).toBeNull();
  });
});
