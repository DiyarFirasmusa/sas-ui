import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OrgMemberRow } from '@/components/ui/org-member-row';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('OrgMemberRow', () => {
  it('renders the columns and the action', () => {
    renderWithLocale(
      <OrgMemberRow
        name="Haider"
        employeeId="EMP-0311"
        position="Senior accountant"
        jobTitle="Accountant"
        initials="HA"
        action={<button type="button">Open profile</button>}
      />,
    );
    expect(screen.getByText('Haider')).toBeInTheDocument();
    expect(screen.getByText('Accountant')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open profile' })).toBeInTheDocument();
    expect(screen.queryByText('Unit head')).not.toBeInTheDocument();
  });

  it('is a fixed 56px row with a bottom border', () => {
    const { container } = renderWithLocale(<OrgMemberRow name="Haider" initials="HA" />);
    expect(container.firstElementChild).toHaveClass('h-14', 'border-b');
  });

  it('shows the unit-head badge in Arabic with no a11y violations', async () => {
    const { container } = renderWithLocale(
      <OrgMemberRow name="حيدر عبد الأمير" initials="حع" jobTitle="محاسب" head />,
      { locale: 'ar' },
    );
    expect(screen.getByText('مسؤول الوحدة')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
