import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChevronRightIcon, CloseIcon } from '@/components/ui/icons';

describe('icons', () => {
  it('are decorative unless labelled', () => {
    const { container } = render(<CloseIcon />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('expose a role and name when given aria-label', () => {
    render(<CloseIcon aria-label="Close" />);
    expect(screen.getByRole('img', { name: 'Close' })).toBeInTheDocument();
  });

  it('mirror directional glyphs in RTL only', () => {
    const { container } = render(
      <>
        <ChevronRightIcon />
        <CloseIcon />
      </>,
    );
    const [chevron, close] = container.querySelectorAll('svg');
    expect(chevron).toHaveClass('rtl:-scale-x-100');
    expect(close).not.toHaveClass('rtl:-scale-x-100');
  });

  it('merges a custom size over the default', () => {
    const { container } = render(<CloseIcon className="size-6" />);
    expect(container.querySelector('svg')).toHaveClass('size-6');
    expect(container.querySelector('svg')).not.toHaveClass('size-(--icon-size,1rem)');
  });
});

describe('icon set', () => {
  it('draws 24px glyphs with a 1.8 stroke', async () => {
    const { UsersIcon, LogoutIcon } = await import('@/components/ui/icons');
    const { container } = render(
      <>
        <UsersIcon />
        <LogoutIcon />
      </>,
    );
    const [users, logout] = container.querySelectorAll('svg');
    expect(users).toHaveAttribute('viewBox', '0 0 24 24');
    expect(users).toHaveAttribute('stroke-width', '1.8');
    expect(logout).toHaveClass('rtl:-scale-x-100');
  });

  it('has the bar chart and sliders glyphs in the same style', async () => {
    const { BarChartIcon, SlidersIcon } = await import('@/components/ui/icons');
    const { container } = render(
      <>
        <BarChartIcon />
        <SlidersIcon />
      </>,
    );
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('stroke-width', '1.8');
      expect(svg).not.toHaveClass('rtl:-scale-x-100');
    }
  });
});
