import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Topbar, topbarChip } from '@/components/ui/topbar';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('Topbar', () => {
  it('renders the title and actions in a banner landmark', () => {
    render(<Topbar title="Dashboard" actions={<button type="button">Account</button>} />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Account' })).toBeInTheDocument();
  });

  it('has no menu button: the shell draws the phone header', () => {
    render(<Topbar title="Dashboard" />);
    expect(screen.queryByRole('button', { name: 'Open navigation menu' })).not.toBeInTheDocument();
  });

  it('lets the title be Arabic', () => {
    renderWithLocale(<Topbar title="لوحة التحكم" />, { locale: 'ar' });
    expect(screen.getByText('لوحة التحكم')).toHaveAttribute('dir', 'auto');
  });

  it('is the 64px blurred bar with a title accent and no phone view', () => {
    render(<Topbar title="Employees" />);
    const bar = screen.getByRole('banner');
    expect(bar).toHaveClass('h-16', 'bg-surface/92', 'backdrop-blur-sm', 'max-md:hidden');
    expect(bar.querySelector('span[aria-hidden="true"]')).toHaveClass('from-gold', 'to-primary');
  });

  it('builds the three chip kinds', () => {
    expect(topbarChip('icon')).toContain('size-9');
    expect(topbarChip('text')).toContain('h-9');
    expect(topbarChip('account')).toContain('bg-surface-dim');
  });

  it('dresses a trigger placed in the bar', () => {
    render(
      <button type="button" className={topbarChip()}>
        x
      </button>,
    );
    expect(screen.getByRole('button')).toHaveClass('size-9', 'rounded-md', 'border-stroke');
  });

  it('has no axe violations', async () => {
    render(<Topbar title="Dashboard" actions={<button type="button">Account</button>} />);
    await expectNoA11yViolations();
  });
});
