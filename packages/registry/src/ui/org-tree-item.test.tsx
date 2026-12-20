import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OrgTreeItem } from '@/components/ui/org-tree-item';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('OrgTreeItem', () => {
  it('indents by 10px plus 16px per level', () => {
    renderWithLocale(<OrgTreeItem label="Accounts" level={2} />);
    expect(screen.getByRole('button')).toHaveStyle({
      paddingInlineStart: '42px',
    });
  });

  it('exposes expansion and selection and handles clicks', async () => {
    const onClick = vi.fn();
    renderWithLocale(
      <OrgTreeItem label="Accounts" count={9} toggle="open" selected onClick={onClick} />,
    );
    const row = screen.getByRole('button', { name: /Accounts/ });
    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(row).toHaveAttribute('aria-current', 'true');
    expect(row).toHaveClass('bg-primary-light');
    await userEvent.click(row);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('has no expansion state on a leaf', () => {
    renderWithLocale(<OrgTreeItem label="Accounts" />);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-expanded');
  });

  it('renders Arabic with no a11y violations', async () => {
    const { container } = renderWithLocale(
      <OrgTreeItem label="قسم الحسابات" count={9} toggle="closed" />,
      {
        locale: 'ar',
      },
    );
    expect(screen.getByRole('button', { name: /قسم الحسابات/ })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
