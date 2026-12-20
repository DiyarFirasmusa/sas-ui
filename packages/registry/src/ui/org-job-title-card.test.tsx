import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OrgJobTitleCard } from '@/components/ui/org-job-title-card';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('OrgJobTitleCard', () => {
  it('fills the bar with the occupied share', () => {
    renderWithLocale(
      <OrgJobTitleCard
        title="Accountant"
        occupied={2}
        capacity={4}
        occupancyLabel="2 of 4 filled"
      />,
    );
    const bar = screen.getByRole('progressbar', { name: '2 of 4 filled' });
    expect(bar).toHaveAttribute('aria-valuenow', '2');
    expect(bar.firstElementChild).toHaveStyle({ inlineSize: '50%' });
  });

  it('does not divide by zero', () => {
    renderWithLocale(
      <OrgJobTitleCard title="Clerk" occupied={0} capacity={0} occupancyLabel="none" />,
    );
    expect(screen.getByRole('progressbar').firstElementChild).toHaveStyle({
      inlineSize: '0%',
    });
  });

  it('has a square rounded tile with the user icon and a status dot in the badge', () => {
    const { container } = renderWithLocale(
      <OrgJobTitleCard
        title="Accountant"
        occupied={1}
        capacity={2}
        occupancyLabel="1 of 2"
        badge="Active"
      />,
    );
    const tile = container.querySelector('[aria-hidden="true"].size-10');
    expect(tile).toHaveClass('rounded-control', 'size-10');
    expect(tile).not.toHaveClass('rounded-full');
    expect(tile?.querySelector('svg')).toBeInTheDocument();
    const dot = screen.getByText('Active').querySelector('span');
    expect(dot).toHaveClass('bg-success', 'size-1.5', 'rounded-full');
  });

  it('renders Arabic with no a11y violations', async () => {
    const { container } = renderWithLocale(
      <OrgJobTitleCard
        title="محاسب"
        description="الدرجة 6 · ACC-02"
        occupied={3}
        capacity={3}
        occupancyLabel="3 من 3 مشغول"
        badge="3 من 3"
      />,
      { locale: 'ar' },
    );
    expect(screen.getByText('محاسب')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
