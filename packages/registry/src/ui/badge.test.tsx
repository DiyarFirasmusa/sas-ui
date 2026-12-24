import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from '@/components/ui/badge';
import { expectNoA11yViolations } from '@/test/a11y';

describe('Badge', () => {
  it('defaults to the neutral tag pair', () => {
    render(<Badge>Draft</Badge>);
    expect(screen.getByText('Draft')).toHaveClass(
      'bg-tag-neutral-container',
      'text-text-secondary',
    );
  });

  it.each(['green', 'red', 'yellow', 'orange', 'cyan', 'purple', 'blue'] as const)(
    'maps the %s tone to its tag pair',
    (tone) => {
      render(<Badge tone={tone}>x</Badge>);
      expect(screen.getByText('x')).toHaveClass(`bg-tag-${tone}-container`, `text-tag-${tone}`);
    },
  );

  it.each(['info', 'success', 'warning', 'danger'] as const)(
    'maps the %s status tone to its container pair',
    (tone) => {
      render(<Badge tone={tone}>x</Badge>);
      expect(screen.getByText('x')).toHaveClass(`bg-${tone}-container`, `text-${tone}`);
    },
  );

  it('maps the brand tone to the primary tint', () => {
    render(<Badge tone="brand">x</Badge>);
    expect(screen.getByText('x')).toHaveClass('bg-primary-light', 'text-primary-text');
  });

  it('supports an outline treatment and class overrides', () => {
    render(
      <Badge tone="green" outline className="px-4">
        Paid
      </Badge>,
    );
    expect(screen.getByText('Paid')).toHaveClass('border', 'px-4');
  });

  it('is a 24px pill by default and 22px at size sm', () => {
    const { rerender } = render(<Badge>Draft</Badge>);
    expect(screen.getByText('Draft')).toHaveClass('h-6', 'rounded-pill', 'px-2');
    rerender(<Badge size="sm">Draft</Badge>);
    expect(screen.getByText('Draft')).toHaveClass('h-[22px]', 'px-field');
  });

  it('has square corners as a tag', () => {
    render(<Badge shape="tag">Version 2</Badge>);
    expect(screen.getByText('Version 2')).toHaveClass('rounded-item');
    expect(screen.getByText('Version 2')).not.toHaveClass('rounded-pill');
  });

  it('draws a status dot inside the container with the dot prop', () => {
    const { container } = render(
      <Badge tone="green" dot>
        Active
      </Badge>,
    );
    const badge = screen.getByText('Active');
    expect(badge).toHaveClass('bg-tag-green-container', 'text-tag-green');
    const dot = container.querySelector('[data-slot="badge-dot"]');
    expect(dot).toHaveAttribute('aria-hidden', 'true');
    expect(dot).toHaveClass('bg-current');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Badge tone="red">Overdue</Badge>);
    await expectNoA11yViolations(container);
  });
});
