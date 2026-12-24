import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  TopbarLanguageMenu,
  TopbarLanguagePicker,
  TopbarThemeSwitch,
  TopbarThemeToggle,
} from '@/components/ui/topbar-actions';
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

describe('TopbarThemeToggle', () => {
  it.each([
    ['en', 'Dark', 'Light'],
    ['ar', 'داكن', 'فاتح'],
  ] as const)(
    'is one quiet button named after the mode it turns on (%s)',
    async (locale, dark, light) => {
      const onModeChange = vi.fn();
      const { rerender } = renderWithLocale(
        <TopbarThemeToggle mode="light" onModeChange={onModeChange} />,
        { locale },
      );
      const button = screen.getByRole('button', { name: dark });
      expect(button).toHaveClass('size-10', 'rounded-control');
      expect(button).not.toHaveClass('border');
      await userEvent.click(button);
      expect(onModeChange).toHaveBeenLastCalledWith('dark');
      rerender(<TopbarThemeToggle mode="dark" onModeChange={onModeChange} />);
      await userEvent.click(screen.getByRole('button', { name: light }));
      expect(onModeChange).toHaveBeenLastCalledWith('light');
      await expectNoA11yViolations();
    },
  );
});

describe('TopbarLanguagePicker', () => {
  it.each([
    ['en', 'Language', 'English', 'العربية', 'ar'],
    ['ar', 'اللغة', 'العربية', 'English', 'en'],
  ] as const)(
    'lists both languages and ticks the current one (%s)',
    async (locale, name, current, other, next) => {
      const onLocaleChange = vi.fn();
      renderWithLocale(<TopbarLanguagePicker locale={locale} onLocaleChange={onLocaleChange} />, {
        locale,
      });
      const button = screen.getByRole('button', { name });
      expect(button).toHaveTextContent('');
      await userEvent.click(button);
      expect(await screen.findByRole('menuitem', { name: current })).toHaveAttribute(
        'aria-current',
        'true',
      );
      await expectNoA11yViolations();
      await userEvent.click(screen.getByRole('menuitem', { name: other }));
      expect(onLocaleChange).toHaveBeenCalledExactlyOnceWith(next);
    },
  );
});
