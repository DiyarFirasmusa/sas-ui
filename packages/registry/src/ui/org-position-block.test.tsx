import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OrgPositionBlock } from '@/components/ui/org-position-block';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('OrgPositionBlock', () => {
  it('shows holder, reports-to and the head badge', () => {
    renderWithLocale(
      <OrgPositionBlock
        position="Head of accounts"
        jobTitle="Title: head"
        holder="Sara Ali"
        holderSub="EMP-0142"
        initials="SA"
        reportsTo="Reports to: director"
        head
      />,
    );
    expect(screen.getByText('Sara Ali')).toBeInTheDocument();
    expect(screen.getByText('Unit head')).toBeInTheDocument();
    expect(screen.getByText('Reports to: director')).toBeInTheDocument();
  });

  it('replaces the holder with the vacant label and dashes the border', () => {
    const { container } = renderWithLocale(
      <OrgPositionBlock status="vacant" position="Accountant" holder="ignored" />,
    );
    expect(screen.getByText('Vacant')).toBeInTheDocument();
    expect(screen.queryByText('ignored')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('border-dashed');
  });

  it('shows the unknown mark in the vacant avatar in English and Arabic', () => {
    const { unmount } = renderWithLocale(
      <OrgPositionBlock status="vacant" position="Accountant" />,
    );
    expect(screen.getByText('?')).toBeInTheDocument();
    unmount();
    renderWithLocale(<OrgPositionBlock status="vacant" position="محاسب" />, { locale: 'ar' });
    expect(screen.getByText('؟')).toBeInTheDocument();
    expect(screen.getByText('شاغر')).toBeInTheDocument();
  });

  it('is localised in Arabic with no a11y violations', async () => {
    const { container } = renderWithLocale(
      <OrgPositionBlock
        position="رئيس قسم الحسابات"
        holder="سارة علي الجبوري"
        initials="سج"
        head
      />,
      { locale: 'ar' },
    );
    expect(screen.getByText('مسؤول الوحدة')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
