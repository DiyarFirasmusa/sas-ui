import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FilterBar, type FilterBarProps } from '@/components/ui/filter-bar';
import type { FilterDefinition, FilterValues } from '@/lib/filter-state';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const filters: FilterDefinition[] = [
  { key: 'name', type: 'text', label: 'Name', group: 'General' },
  {
    key: 'tags',
    type: 'multi-select',
    label: 'Tags',
    group: 'General',
    options: [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ],
  },
  { key: 'price', type: 'number-range', label: 'Price', group: 'Details' },
  { key: 'created', type: 'date-range', label: 'Created', group: 'Details' },
];

function Harness({
  initial = {},
  onChange,
  ...props
}: {
  initial?: FilterValues;
  onChange?: (value: FilterValues) => void;
} & Partial<FilterBarProps>) {
  const [value, setValue] = useState<FilterValues>(initial);
  return (
    <FilterBar
      filters={filters}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      {...props}
    />
  );
}

async function openPanel() {
  await userEvent.click(screen.getByRole('button', { name: /^Filters/ }));
  return screen.findByRole('dialog', { name: 'Filters' });
}

afterEach(() => {
  vi.useRealTimers();
});

describe('FilterBar single row', () => {
  const inline = ['tags'];

  it('shows the chosen filters as chips and applies a menu choice at once', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} inlineFilters={inline} />);
    expect(screen.getByRole('button', { name: /All filters/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tags: Any' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Alpha' }));
    expect(onChange).toHaveBeenLastCalledWith({ tags: ['a'] });
    expect(screen.getByRole('button', { name: 'Tags: Alpha' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
  });

  it('clears a chip and clears all', async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ tags: ['a', 'b'] }} onChange={onChange} inlineFilters={inline} />);
    expect(screen.getByRole('button', { name: 'Tags: Alpha (+1)' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onChange).toHaveBeenLastCalledWith({});
  });

  it('adds a filter from the form to the row while it is active, and keeps the focus', async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ name: 'Pump' }} onChange={onChange} inlineFilters={inline} />);
    await userEvent.click(screen.getByRole('button', { name: 'Name: Pump' }));
    await userEvent.clear(await screen.findByRole('textbox', { name: 'Name' }));
    expect(onChange).toHaveBeenLastCalledWith({});
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /^Name:/ })).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(screen.getByRole('button', { name: /All filters/ })).toHaveFocus());
  });

  it('works without a search box', () => {
    render(<Harness inlineFilters={inline} hideSearch />);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tags: Any' })).toBeInTheDocument();
  });

  it('keeps the search at 280px and pushes clear all to the far end', () => {
    render(<Harness initial={{ tags: ['a', 'b'] }} inlineFilters={inline} />);
    expect(screen.getByRole('searchbox').parentElement).toHaveClass('w-70', 'flex-none');
    expect(screen.getByRole('button', { name: 'Clear all' })).toHaveClass('ms-auto');
    expect(
      screen.getByRole('button', { name: 'Tags: Alpha (+1)' }).querySelector('svg'),
    ).toBeNull();
  });

  it('opens the full form in a drawer', async () => {
    render(<Harness inlineFilters={inline} panel="drawer" />);
    await userEvent.click(screen.getByRole('button', { name: /All filters/ }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument();
  });

  it('shows the result count on the drawer submit button and hides inline-only filters from it', async () => {
    render(
      <Harness
        inlineFilters={inline}
        panel="drawer"
        resultCount={31}
        filters={[
          ...filters,
          { key: 'branch', type: 'select', label: 'Branch', inlineOnly: true, options: [] },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /All filters/ }));
    const drawer = await screen.findByRole('dialog');
    expect(within(drawer).getByRole('button', { name: 'Show 31 results' })).toBeInTheDocument();
    expect(within(drawer).queryByText('Branch')).not.toBeInTheDocument();
  });
});

describe('FilterBar search', () => {
  it('debounces typing into one onChange', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onChange = vi.fn();
    render(<Harness onChange={onChange} searchDelay={300} />);
    const box = screen.getByRole('searchbox', { name: 'Search' });
    await userEvent.type(box, 'hotel', {
      advanceTimers: vi.advanceTimersByTime,
    });
    expect(onChange).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith({ q: 'hotel' });
  });

  it('submits immediately on Enter', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} searchDelay={5000} />);
    await userEvent.type(screen.getByRole('searchbox'), 'abc{Enter}');
    expect(onChange).toHaveBeenCalledWith({ q: 'abc' });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('clears the search with the clear button', async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ q: 'hotel', name: 'Ali' }} onChange={onChange} />);
    expect(screen.getByRole('searchbox')).toHaveValue('hotel');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onChange).toHaveBeenCalledWith({ name: 'Ali' });
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('follows the value when it changes from outside', async () => {
    const { rerender } = render(
      <FilterBar filters={filters} value={{ q: 'one' }} onChange={() => {}} />,
    );
    rerender(<FilterBar filters={filters} value={{ q: 'two' }} onChange={() => {}} />);
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveValue('two'));
  });

  it('uses a custom search key and placeholder', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} searchKey="search" searchPlaceholder="Find trips" />);
    expect(screen.getByPlaceholderText('Find trips')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'x{Enter}');
    expect(onChange).toHaveBeenCalledWith({ search: 'x' });
  });

  it('does not count the search as a filter', () => {
    render(<Harness initial={{ q: 'hotel' }} />);
    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
  });
});

describe('FilterBar panel', () => {
  it('opens a labelled dialog with filters grouped by section', async () => {
    render(<Harness />);
    const panel = await openPanel();
    expect(within(panel).getByRole('heading', { name: 'General' })).toBeInTheDocument();
    expect(within(panel).getByRole('heading', { name: 'Details' })).toBeInTheDocument();
    expect(within(panel).getByLabelText('Name')).toBeInTheDocument();
    expect(within(panel).getByRole('group', { name: 'Tags' })).toBeInTheDocument();
    expect(within(panel).getByRole('group', { name: 'Created' })).toBeInTheDocument();
  });

  it('applies the edited filters together and closes', async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ q: 'x' }} onChange={onChange} />);
    const panel = await openPanel();
    await userEvent.type(within(panel).getByLabelText('Name'), 'Ali');
    await userEvent.click(within(panel).getByRole('checkbox', { name: 'Beta' }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(within(panel).getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith({ q: 'x', name: 'Ali', tags: ['b'] });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('applies with Enter from a text field', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const panel = await openPanel();
    await userEvent.type(within(panel).getByLabelText('Name'), 'Ali{Enter}');
    expect(onChange).toHaveBeenCalledWith({ name: 'Ali' });
  });

  it('discards edits when closed with Escape', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const panel = await openPanel();
    await userEvent.type(within(panel).getByLabelText('Name'), 'Ali');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus();
    const again = await openPanel();
    expect(within(again).getByLabelText('Name')).toHaveValue('');
  });

  it('starts from the applied values and resets the draft', async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ name: 'Ali', tags: ['a'] }} onChange={onChange} />);
    const panel = await openPanel();
    expect(within(panel).getByLabelText('Name')).toHaveValue('Ali');
    expect(within(panel).getByRole('checkbox', { name: 'Alpha' })).toBeChecked();
    await userEvent.click(within(panel).getByRole('button', { name: 'Reset' }));
    expect(within(panel).getByLabelText('Name')).toHaveValue('');
    await userEvent.click(within(panel).getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({});
  });

  it('accepts range values and drops invalid ones', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const panel = await openPanel();
    const price = within(within(panel).getByRole('group', { name: 'Price' }));
    await userEvent.type(price.getByLabelText('Min'), '10');
    await userEvent.click(within(panel).getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({ price: { min: 10 } });
  });

  it('hides the Filters button when there are no filters', () => {
    render(<Harness filters={[]} />);
    expect(screen.queryByRole('button', { name: /Filters/ })).not.toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });
});

describe('FilterBar chips', () => {
  const initial: FilterValues = {
    q: 'hotel',
    name: 'Ali',
    tags: ['a', 'b'],
    price: { min: 5, max: 9 },
    created: { from: '2024-01-01' },
  };

  it('shows a count badge and one chip per value', () => {
    render(<Harness initial={initial} />);
    expect(screen.getByRole('button', { name: 'Filters (4)' })).toBeInTheDocument();
    const chips = within(screen.getByRole('list', { name: 'Active filters' })).getAllByRole(
      'listitem',
    );
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'Name:Ali',
      'Tags:Alpha',
      'Tags:Beta',
      'Price:5 – 9',
      'Created:From 2024-01-01',
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('4 filters applied');
  });

  it('removes one chip and keeps the others', async () => {
    const onChange = vi.fn();
    render(<Harness initial={initial} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove filter Tags: Alpha' }));
    expect(onChange).toHaveBeenLastCalledWith({ ...initial, tags: ['b'] });
    expect(
      screen.queryByRole('button', { name: 'Remove filter Tags: Alpha' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filters (4)' })).toBeInTheDocument();
  });

  it('moves focus to a remaining chip after removing one', async () => {
    render(<Harness initial={initial} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove filter Name: Ali' }));
    expect(screen.getByRole('button', { name: 'Remove filter Tags: Alpha' })).toHaveFocus();
  });

  it('clears all filters but keeps the search', async () => {
    const onChange = vi.fn();
    render(<Harness initial={initial} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onChange).toHaveBeenCalledWith({ q: 'hotel' });
    expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus();
    expect(screen.getByRole('searchbox')).toHaveValue('hotel');
  });

  it('is operable from the keyboard', async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ name: 'Ali' }} onChange={onChange} />);
    screen.getByRole('button', { name: 'Remove filter Name: Ali' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith({});
  });
});

describe('FilterBar states', () => {
  it('shows a busy button while the metadata loads and does not open', async () => {
    render(<Harness loading />);
    const button = screen.getByRole('button', { name: 'Filters' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the error with a retry in the panel', async () => {
    const onRetry = vi.fn();
    render(<Harness filters={[]} error onRetry={onRetry} />);
    const panel = await openPanel();
    expect(within(panel).getByRole('alert')).toHaveTextContent('Could not load the filters.');
    await userEvent.click(within(panel).getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('FilterBar locale and accessibility', () => {
  it('localises everything to Arabic and keeps Latin digits in the badge', async () => {
    renderWithLocale(<Harness initial={{ name: 'علي', tags: ['a'] }} />, {
      locale: 'ar',
    });
    expect(screen.getByRole('searchbox', { name: 'بحث' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'التصفية (2)' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'عوامل التصفية المفعّلة' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'مسح الكل' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('تم تطبيق 2 من عوامل التصفية');
    await userEvent.click(screen.getByRole('button', { name: /^التصفية/ }));
    const panel = await screen.findByRole('dialog', { name: 'التصفية' });
    expect(within(panel).getByRole('button', { name: 'تطبيق' })).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'مسح الكل' })).toBeInTheDocument();
  });

  it('accepts label overrides', () => {
    render(<Harness labels={{ filters: 'Refine', search: 'Find' }} />);
    expect(screen.getByRole('button', { name: 'Refine' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Find' })).toBeInTheDocument();
  });

  it('has no axe violations with chips', async () => {
    const { container } = render(<Harness initial={{ name: 'Ali', tags: ['a'], q: 'x' }} />);
    await expectNoA11yViolations(container);
  });

  it('has no axe violations with the panel open', async () => {
    render(<Harness initial={{ name: 'Ali' }} />);
    await openPanel();
    await expectNoA11yViolations();
  });

  it('has no axe violations while loading', async () => {
    const { container } = render(<Harness loading />);
    await expectNoA11yViolations(container);
  });
});

describe('FilterBar drawer', () => {
  it.each([
    ['en', 'Filters (1)', 'Clear all', 'Show 31 results', 'Name'],
    ['ar', 'التصفية (1)', 'مسح الكل', 'عرض 31 نتيجة', 'Name'],
  ] as const)(
    'reports edits before applying them, clears and submits (%s)',
    async (locale, open, clear, submit, field) => {
      const onChange = vi.fn();
      const onDraftChange = vi.fn();
      renderWithLocale(
        <Harness
          inlineFilters={[]}
          panel="drawer"
          resultCount={31}
          initial={{ name: 'x' }}
          onChange={onChange}
          onDraftChange={onDraftChange}
        />,
        { locale },
      );
      expect(onDraftChange).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole('button', { name: open }));
      const drawer = await screen.findByRole('dialog');
      expect(drawer).toHaveClass('w-[min(25rem,100vw)]');
      expect(drawer).toHaveAttribute('data-side', 'end');
      expect(onDraftChange).toHaveBeenLastCalledWith({ name: 'x' });
      await userEvent.type(within(drawer).getByRole('textbox', { name: field }), 'y');
      expect(onDraftChange).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'xy' }));
      await userEvent.click(within(drawer).getByRole('button', { name: clear }));
      expect(within(drawer).getByRole('textbox', { name: field })).toHaveValue('');
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.click(within(drawer).getByRole('button', { name: submit }));
      expect(onChange).toHaveBeenCalledOnce();
    },
  );
});
