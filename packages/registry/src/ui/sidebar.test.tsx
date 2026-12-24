import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarContext,
  SidebarFooter,
  useSidebar,
  type SidebarContextValue,
} from '@/components/ui/sidebar';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const base: SidebarContextValue = {
  inShell: true,
  variant: 'desktop',
  mobileOpen: false,
  openMobile: () => {},
  closeMobile: () => {},
};

function Harness() {
  return (
    <SidebarContext value={base}>
      <Sidebar>
        <SidebarBrand logo={<span>L</span>} title="SAS Suite" subtitle="Admin" />
        <SidebarContent>
          <p>Content</p>
        </SidebarContent>
        <SidebarFooter status="All systems operational" version="v1.4.0">
          <p>Footer</p>
        </SidebarFooter>
      </Sidebar>
    </SidebarContext>
  );
}

describe('Sidebar', () => {
  it('is a labelled complementary landmark: a fixed 248px column with no border', () => {
    render(<Harness />);
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' });
    expect(sidebar).toHaveClass('bg-sidebar', 'text-sidebar-foreground', 'w-62', 'p-row');
    expect(sidebar).not.toHaveClass('border-e');
    expect(sidebar).not.toHaveAttribute('data-collapsed');
  });

  it('shows the brand mark, title and subtitle with no rail toggle', () => {
    render(<Harness />);
    expect(screen.getByText('SAS Suite')).toHaveClass('text-h5');
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('L').parentElement).toHaveClass('size-10');
    expect(document.querySelector('[data-slot="sidebar-brand"]')).toHaveClass('h-10', 'gap-inline');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reserves room for the drawer close button in the brand row', () => {
    render(
      <SidebarContext value={{ ...base, variant: 'drawer', mobileOpen: true }}>
        <SidebarBrand title="SAS Suite" logo={<span>L</span>} />
      </SidebarContext>,
    );
    expect(document.querySelector('[data-slot="sidebar-brand"]')).toHaveClass('pe-10');
  });

  it('exposes defaults to parts used outside a shell', () => {
    function Probe() {
      const { inShell, variant } = useSidebar();
      return <p>{[inShell, variant].join('-')}</p>;
    }
    render(<Probe />);
    expect(screen.getByText('false-desktop')).toBeInTheDocument();
  });

  describe('footer', () => {
    it('shows the status with the version left-to-right', () => {
      render(<Harness />);
      expect(screen.getByText('All systems operational')).toBeInTheDocument();
      expect(screen.getByText('v1.4.0')).toHaveAttribute('dir', 'ltr');
      expect(screen.getByText('Footer')).toBeInTheDocument();
    });

    it('has no top border', () => {
      render(<Harness />);
      const footer = document.querySelector('[data-slot="sidebar-footer"]');
      expect(footer).toBeInTheDocument();
      expect(footer).toHaveClass('pt-row');
      expect(footer?.className).not.toMatch(/border-t|border-b|\bborder\b/);
    });

    it('renders only its children when there is no status', () => {
      render(
        <SidebarFooter>
          <p>Help</p>
        </SidebarFooter>,
      );
      expect(screen.getByText('Help')).toBeInTheDocument();
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
  });

  it('hides the brand text and the status in the rail, and keeps its children', () => {
    render(
      <SidebarContext value={{ ...base, collapsed: true, toggleCollapsed: () => {} }}>
        <Sidebar>
          <SidebarBrand logo={<span>L</span>} title="SAS Suite" />
          <SidebarFooter status="All systems operational">
            <p>Footer</p>
          </SidebarFooter>
        </Sidebar>
      </SidebarContext>,
    );
    expect(screen.getByText('SAS Suite').parentElement).toHaveClass('sr-only');
    expect(screen.getByText('L')).toBeInTheDocument();
    expect(screen.queryByText('All systems operational')).not.toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('localises the landmark label in Arabic', () => {
    renderWithLocale(<Harness />, { locale: 'ar' });
    expect(screen.getByRole('complementary', { name: 'الشريط الجانبي' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    render(<Harness />);
    await expectNoA11yViolations();
  });
});
