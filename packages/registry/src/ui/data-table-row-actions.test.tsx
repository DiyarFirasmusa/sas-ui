import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RowActions, actionsColumn, type RowAction } from '@/components/ui/data-table-row-actions';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

function actions(overrides: Partial<Record<string, Partial<RowAction>>> = {}): RowAction[] {
  return [
    {
      id: 'delete',
      label: 'Delete',
      destructive: true,
      onSelect: () => {},
      ...overrides.delete,
    },
    { id: 'edit', label: 'Edit', onSelect: () => {}, ...overrides.edit },
    { id: 'copy', label: 'Duplicate', onSelect: () => {}, ...overrides.copy },
  ];
}

describe('RowActions', () => {
  it('opens a menu named for the row and runs the chosen action', async () => {
    const onEdit = vi.fn();
    render(
      <RowActions label="Actions for Ali" actions={actions({ edit: { onSelect: onEdit } })} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Ali' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('lists destructive actions last, after a separator', async () => {
    render(<RowActions actions={actions()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const items = (await screen.findAllByRole('menuitem')).map((item) => item.textContent);
    expect(items).toEqual(['Edit', 'Duplicate', 'Delete']);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('marks disabled actions', async () => {
    const onEdit = vi.fn();
    render(<RowActions actions={actions({ edit: { disabled: true, onSelect: onEdit } })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const edit = await screen.findByRole('menuitem', { name: 'Edit' });
    expect(edit).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(edit);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('keeps the button text short when the label names the row', () => {
    render(<RowActions label="Actions for Ali" actions={actions()} />);
    expect(screen.getByRole('button', { name: 'Actions for Ali' }).textContent).toBe('Actions');
  });

  it('colours an action by its tone, explains it with a title and starts a group on request', async () => {
    render(
      <RowActions
        actions={[
          {
            id: 'approve',
            label: 'Approve',
            tone: 'success',
            separatorBefore: true,
            onSelect: () => {},
          },
          { id: 'hold', label: 'Hold', tone: 'warning', separatorBefore: true, onSelect: () => {} },
          {
            id: 'pay',
            label: 'Pay',
            tone: 'primary',
            disabled: true,
            title: 'Not approved yet',
            onSelect: () => {},
          },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(await screen.findByRole('menuitem', { name: 'Approve' })).toHaveClass('text-success');
    expect(screen.getByRole('menuitem', { name: 'Hold' })).toHaveClass('text-warning');
    expect(screen.getByRole('menuitem', { name: 'Pay' })).toHaveClass('text-primary-text');
    expect(screen.getByRole('menuitem', { name: 'Pay' })).toHaveAttribute(
      'title',
      'Not approved yet',
    );
    expect(screen.getAllByRole('separator')).toHaveLength(1);
  });

  it('reports when the menu opens and closes', async () => {
    const onOpenChange = vi.fn();
    render(<RowActions actions={actions()} onOpenChange={onOpenChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await screen.findByRole('menu');
    expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(false));
  });

  it('renders nothing without actions', () => {
    const { container } = render(<RowActions actions={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('opens from the keyboard and closes with Escape', async () => {
    render(<RowActions actions={actions()} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus();
  });

  it('is named in Arabic by default', () => {
    renderWithLocale(<RowActions actions={actions()} />, { locale: 'ar' });
    expect(screen.getByRole('button', { name: 'إجراءات' })).toBeInTheDocument();
  });

  it('has no axe violations closed and open', async () => {
    const { container } = render(<RowActions actions={actions()} />);
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await screen.findByRole('menu');
    await expectNoA11yViolations();
  });
});

describe('actionsColumn', () => {
  interface Person {
    name: string;
  }

  it('builds an unsortable, unhideable end-aligned column', () => {
    const column = actionsColumn<Person>(() => actions());
    expect(column.id).toBe('actions');
    expect(column.enableSorting).toBe(false);
    expect(column.enableHiding).toBe(false);
    expect(column.meta).toMatchObject({ align: 'end', cardRole: 'actions' });
  });

  it('pins to the end when asked', () => {
    expect(actionsColumn<Person>(() => [], { sticky: true }).meta).toMatchObject({ sticky: 'end' });
  });
});

describe('RowActions primary action', () => {
  it('shows a destructive primary action in the danger colour', () => {
    render(
      <RowActions
        actions={[]}
        primary={{
          id: 'delete',
          label: 'Delete',
          destructive: true,
          title: 'Remove it',
          onSelect: () => {},
        }}
      />,
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveClass('text-danger');
    expect(button).toHaveAttribute('title', 'Remove it');
    expect(screen.queryByRole('button', { name: 'Actions' })).not.toBeInTheDocument();
  });
});

describe('RowActions links', () => {
  it.each([
    ['en', 'Actions', 'Open statement'],
    ['ar', 'إجراءات', 'فتح الكشف'],
  ] as const)('renders an action as a real link in the menu (%s)', async (locale, menu, label) => {
    renderWithLocale(
      <RowActions
        actions={[{ id: 'open', label, icon: <svg data-testid="i" />, link: <a href="#s" /> }]}
      />,
      { locale },
    );
    await userEvent.click(screen.getByRole('button', { name: menu }));
    const link = await screen.findByRole('menuitem', { name: label });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '#s');
    expect(screen.getByTestId('i').parentElement).toHaveClass('contents');
    await expectNoA11yViolations();
  });

  it('follows a link in the menu from the keyboard', async () => {
    const onFollow = vi.fn();
    render(
      <RowActions
        actions={[{ id: 'open', label: 'Open', link: <a href="#s" onClick={onFollow} /> }]}
      />,
    );
    screen.getByRole('button', { name: 'Actions' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    expect(onFollow).toHaveBeenCalledOnce();
  });

  it('renders the primary action as a link, and a disabled one without its link', async () => {
    const open = { id: 'open', label: 'Open', link: <a href="#s" /> };
    const { rerender } = render(<RowActions primary={open} actions={[]} />);
    expect(screen.getByRole('link', { name: 'Open' })).toHaveAttribute('href', '#s');
    rerender(
      <RowActions
        primary={{ ...open, disabled: true }}
        actions={[{ ...open, label: 'Print', disabled: true }]}
      />,
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const item = await screen.findByRole('menuitem', { name: 'Print' });
    expect(item.tagName).not.toBe('A');
    expect(item).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('RowActions look', () => {
  it('draws the 32px secondary "Actions" button with a chevron that tints while open', () => {
    renderWithLocale(<RowActions actions={actions()} />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(trigger).toHaveClass(
      'h-control-sm',
      'rounded-control',
      'bg-surface',
      'border-stroke-strong',
    );
    expect(trigger.className).toContain('data-[popup-open]:bg-hover-row');
    expect(trigger).toHaveTextContent('Actions');
  });

  it('shows the primary action by name next to the menu and runs it', async () => {
    const onView = vi.fn();
    renderWithLocale(
      <RowActions primary={{ id: 'view', label: 'View', onSelect: onView }} actions={actions()} />,
      { locale: 'ar' },
    );
    await userEvent.click(screen.getByRole('button', { name: 'View' }));
    expect(onView).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'View' })).not.toHaveClass('text-danger');
    expect(screen.getByRole('button', { name: 'إجراءات' })).toBeInTheDocument();
  });
});
