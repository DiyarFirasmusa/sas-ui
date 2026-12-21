import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SidebarTenant } from '@/components/ui/sidebar-tenant';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

function tenant(locale: 'en' | 'ar' = 'en') {
  return renderWithLocale(
    <SidebarTenant
      label={locale === 'ar' ? 'مساحة العمل' : 'Workspace'}
      name={locale === 'ar' ? 'المستودع الرئيسي' : 'Main depot'}
      detail="Erbil"
    />,
    { locale },
  );
}

describe('SidebarTenant', () => {
  it('renders the info card with the label and detail', () => {
    tenant();
    expect(document.querySelector('[data-slot="sidebar-info-card"]')).toBeInTheDocument();
    expect(screen.getByText('Workspace · Erbil')).toBeInTheDocument();
    expect(screen.getByText('Main depot')).toBeInTheDocument();
  });

  it('works in Arabic', () => {
    tenant('ar');
    expect(screen.getByText('المستودع الرئيسي')).toHaveAttribute('dir', 'auto');
  });

  it('has no axe violations', async () => {
    tenant();
    await expectNoA11yViolations();
  });
});
