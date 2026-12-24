import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TopbarLanguageMenu, TopbarThemeSwitch } from '@/components/ui/topbar-actions';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('TopbarThemeSwitch', () => {
  it('shows labelled buttons in a bordered 36px segment with the current mode pressed', async () => {
    const onModeChange = vi.fn();
    renderWithLocale(<TopbarThemeSwitch mode="dark" onModeChange={onModeChange} />);
    const group = screen.getByRole('group', { name: 'Theme' });
    expect(group).not.toHaveAttribute('dir');
    expect(group).toHaveClass('h-9', 'rounded-md', 'bg-surface-dim');
    const dark = screen.getByRole('button', { name: 'Dark' });
    expect(dark).toHaveClass('bg-primary', 'text-primary-foreground');
    expect(dark).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Light' }));
    expect(onModeChange).toHaveBeenCalledWith('light');
  });

  it('resolves the system mode through the OS preference', () => {
    renderWithLocale(<TopbarThemeSwitch mode="system" onModeChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('is labelled in Arabic', () => {
    renderWithLocale(<TopbarThemeSwitch mode="light" onModeChange={() => {}} />, {
      locale: 'ar',
    });
    expect(screen.getByRole('group', { name: 'المظهر' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'داكن' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    renderWithLocale(<TopbarThemeSwitch mode="light" onModeChange={() => {}} />);
    await expectNoA11yViolations();
  });
});

describe('TopbarLanguageMenu', () => {
  it('is a single toggle to the other language', async () => {
    const onLocaleChange = vi.fn();
    renderWithLocale(<TopbarLanguageMenu locale="ar" onLocaleChange={onLocaleChange} />, {
      locale: 'ar',
    });
    const button = screen.getByRole('button', { name: 'اللغة: العربية' });
    expect(button).toHaveClass('h-9', 'rounded-md');
    await userEvent.click(button);
    expect(onLocaleChange).toHaveBeenCalledWith('en');
  });

  it('switches from English to Arabic', async () => {
    const onLocaleChange = vi.fn();
    renderWithLocale(<TopbarLanguageMenu locale="en" onLocaleChange={onLocaleChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Language: English' }));
    expect(onLocaleChange).toHaveBeenCalledWith('ar');
  });

  it('has no axe violations', async () => {
    const { container } = renderWithLocale(
      <TopbarLanguageMenu locale="en" onLocaleChange={() => {}} />,
    );
    await expectNoA11yViolations(container);
  });
});
