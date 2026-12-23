import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from '@/components/ui/app-shell';
import { AppShellSkeleton, SidebarSkeleton } from '@/components/ui/app-shell-skeleton';
import { SidebarBrand } from '@/components/ui/sidebar';
import { Topbar } from '@/components/ui/topbar';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const GEOMETRY = /^(?:max-md:|md:)?(?:hidden|w-\S+|h-\S+|p-\S+|px-\S+|py-\S+|gap-\S+)$/;

function geometryOf(container: HTMLElement, selector: string): string[] {
  const element = container.querySelector(selector);
  if (!element) {
    throw new Error(`Nothing matches ${selector}`);
  }
  return [...element.classList].filter((name) => GEOMETRY.test(name)).toSorted();
}

function bones(container: HTMLElement, part: string): number {
  return container.querySelectorAll(
    `[data-slot="app-shell-skeleton-${part}"] [data-slot="sidebar-skeleton"]`,
  ).length;
}

describe('AppShellSkeleton', () => {
  it.each([
    ['sidebar', '[data-slot="sidebar"]', ['h-dvh']],
    ['mobile-header', '[data-slot="mobile-header"]', []],
    ['topbar', '[data-slot="topbar"]', []],
    ['main', 'main', []],
  ])('keeps the geometry of the real %s', (part, realSelector, onlyOnReal) => {
    const real = render(
      <AppShell sidebar={<SidebarBrand title="Sales" />} topbar={<Topbar title="Home" />}>
        Page
      </AppShell>,
    );
    const expected = geometryOf(real.container, realSelector).filter(
      (name) => !onlyOnReal.includes(name),
    );
    real.unmount();
    const { container } = render(<AppShellSkeleton />);
    expect(expected.length).toBeGreaterThan(0);
    expect(geometryOf(container, `[data-slot="app-shell-skeleton-${part}"]`)).toEqual(expected);
  });

  it('is a busy status region named in the active language', () => {
    renderWithLocale(<AppShellSkeleton />, { locale: 'ar' });
    expect(screen.getByRole('status', { name: 'جارٍ التحميل' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  });

  it('takes its own label', () => {
    render(<AppShellSkeleton label="Signing you in" />);
    expect(screen.getByRole('status', { name: 'Signing you in' })).toBeInTheDocument();
  });

  it('renders the requested navigation rows after the brand', () => {
    const { container } = render(<AppShellSkeleton navRows={3} />);
    expect(bones(container, 'sidebar')).toBe(2 + 3);
  });

  it('puts the header slot above the navigation and pins the footer slot to the bottom', () => {
    const { container } = render(
      <AppShellSkeleton
        navRows={1}
        sidebarHeader={<SidebarSkeleton data-testid="switcher" />}
        sidebarFooter={<SidebarSkeleton data-testid="user" />}
      />,
    );
    expect(bones(container, 'sidebar')).toBe(2 + 1 + 2);
    const footer = screen.getByTestId('user');
    expect(footer.parentElement).toHaveClass('mt-auto');
    expect(
      screen.getByTestId('switcher').compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it.each([
    [300, '400ms', true],
    [1500, '', false],
  ])('counts appearAfter from the start of the page load (at %s ms)', (now, delay, waits) => {
    const clock = vi.spyOn(performance, 'now').mockReturnValue(now);
    render(<AppShellSkeleton appearAfter={700} />);
    clock.mockRestore();
    const frame = screen.getByRole('status');
    expect(frame.style.transitionDelay).toBe(delay);
    expect(frame.classList.contains('starting:opacity-0')).toBe(waits);
  });

  it('replaces the page placeholder with its children', () => {
    const { container } = render(
      <AppShellSkeleton>
        <p>Preparing the report</p>
      </AppShellSkeleton>,
    );
    const main = container.querySelector('[data-slot="app-shell-skeleton-main"]');
    expect(main).toHaveTextContent('Preparing the report');
    expect(main?.querySelector('[data-slot="skeleton"]')).toBeNull();
  });

  it('stops moving for reduced motion and has no axe violations', async () => {
    const { container } = render(<AppShellSkeleton sidebarFooter={<SidebarSkeleton />} />);
    for (const block of container.querySelectorAll(
      '[data-slot="sidebar-skeleton"], [data-slot="skeleton"]',
    )) {
      expect(block).toHaveClass('motion-reduce:animate-none');
      expect(block).toHaveAttribute('aria-hidden', 'true');
    }
    await expectNoA11yViolations(container);
  });
});
