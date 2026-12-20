import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OrgChartNode } from '@/components/ui/org-chart-node';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('OrgChartNode', () => {
  it('draws the head with a 2px primary border', () => {
    const { container } = renderWithLocale(
      <OrgChartNode type="head" holder="Sara" position="Head" initials="SJ" count="9" />,
    );
    expect(container.firstElementChild).toHaveClass('border-2', 'border-primary', 'w-52');
    expect(screen.getByText('SJ')).toBeInTheDocument();
  });

  it('shows the vacant label in place of the holder', () => {
    const { container } = renderWithLocale(<OrgChartNode type="vacant" position="Accountant" />);
    expect(screen.getByText('Vacant')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('border-dashed');
  });

  it('shows the unknown mark in the vacant avatar in English and Arabic', () => {
    const { unmount } = renderWithLocale(<OrgChartNode type="vacant" position="Accountant" />);
    expect(screen.getByText('?')).toBeInTheDocument();
    unmount();
    renderWithLocale(<OrgChartNode type="vacant" position="محاسب" />, { locale: 'ar' });
    expect(screen.getByText('؟')).toBeInTheDocument();
  });

  it('is localised in Arabic with no a11y violations', async () => {
    const { container } = renderWithLocale(
      <OrgChartNode type="vacant" position="رئيس قسم الحسابات" count="9 موظفين" />,
      { locale: 'ar' },
    );
    expect(screen.getByText('شاغر')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
