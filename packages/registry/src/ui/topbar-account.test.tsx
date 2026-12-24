import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { TopbarAccount } from '@/components/ui/topbar-account';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

function account(onSignOut = vi.fn(), locale: 'en' | 'ar' = 'en') {
  renderWithLocale(
    <TopbarAccount
      name={locale === 'ar' ? 'ليلى حسن' : 'Layla Hassan'}
      role="Operations manager"
      detail="Operations manager • Main depot"
    >
      <DropdownMenuItem onClick={onSignOut}>Sign out</DropdownMenuItem>
    </TopbarAccount>,
    { locale },
  );
  return onSignOut;
}

describe('TopbarAccount', () => {
  it('is a 44px bordered chip with the avatar, name and role; the name hides on phones', () => {
    account();
    const trigger = screen.getByRole('button', {
      name: 'Account menu for Layla Hassan Operations manager',
    });
    expect(trigger).toHaveClass('h-11', 'border-stroke', 'bg-surface-dim', 'rounded-md');
    expect(screen.getByText('Layla Hassan').parentElement).toHaveClass('max-md:sr-only');
    expect(screen.getByText('Operations manager')).toBeInTheDocument();
  });

  it('opens a menu whose header repeats the name and detail above the entries', async () => {
    const onSignOut = account();
    await userEvent.click(screen.getByRole('button'));
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveTextContent('Operations manager • Main depot');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });

  it('works in Arabic', () => {
    account(vi.fn(), 'ar');
    expect(
      screen.getByRole('button', { name: 'قائمة حساب ليلى حسن Operations manager' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ليلى حسن')).toHaveAttribute('dir', 'auto');
  });

  it.each([
    ['en', 'Layla Hassan', 'Operations manager', 'Account menu for'],
    ['ar', 'ليلى حسن', 'مديرة العمليات', 'قائمة حساب'],
  ] as const)('is named after the text it shows (%s)', (locale, name, role, prefix) => {
    for (const quiet of [false, true]) {
      const { unmount } = renderWithLocale(
        <>
          <TopbarAccount name={name} role={role} quiet={quiet}>
            {null}
          </TopbarAccount>
          <TopbarAccount name={name} quiet={quiet}>
            {null}
          </TopbarAccount>
        </>,
        { locale },
      );
      const [withRole, withoutRole] = screen.getAllByRole('button');
      expect(withRole).toHaveAccessibleName(`${prefix} ${name} ${role}`);
      expect(withoutRole).toHaveAccessibleName(`${prefix} ${name}`);
      expect(
        withRole?.querySelector('[data-slot="avatar"]')?.closest('[aria-hidden="true"]'),
      ).not.toBeNull();
      unmount();
    }
  });

  it('drops the border and rounds the avatar when quiet', () => {
    renderWithLocale(
      <TopbarAccount name="Layla Hassan" quiet>
        {null}
      </TopbarAccount>,
    );
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveClass('h-10', 'rounded-control');
    expect(trigger).not.toHaveClass('border-stroke');
    expect(trigger.querySelector('[data-slot="avatar"]')).toHaveClass('size-9', 'rounded-pill');
  });

  it('has no axe violations closed and open', async () => {
    account();
    await expectNoA11yViolations();
    await userEvent.click(screen.getByRole('button'));
    await screen.findByRole('menu');
    await expectNoA11yViolations(document.body);
  });
});
