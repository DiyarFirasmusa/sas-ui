import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterBarChip } from '@/components/ui/filter-bar-chip';
import type { FilterDefinition } from '@/lib/filter-state';

const labels = {
  any: 'Any',
  yes: 'Yes',
  no: 'No',
  min: 'Min',
  max: 'Max',
  from: 'From',
  to: 'To',
  removeChip: 'Remove {label}: {text}',
  apply: 'Apply',
  clearAll: 'Clear all',
  search: 'Search',
};

const select: FilterDefinition = {
  key: 'branch',
  type: 'select',
  label: 'Branch',
  options: [
    { value: 'a', label: 'Head office' },
    { value: 'b', label: 'Basra' },
  ],
};

function setup(definition: FilterDefinition, value: unknown, onChange = vi.fn()) {
  render(
    <FilterBarChip
      definition={definition}
      value={value}
      onChange={onChange}
      labels={labels}
      formatRemove={(label, text) => `Remove ${label}: ${text}`}
    />,
  );
  return onChange;
}

describe('FilterBarChip', () => {
  it('toggles a boolean filter as a pressed pill', async () => {
    const onChange = setup({ key: 'mine', type: 'boolean', label: 'Mine' }, undefined);
    const toggle = screen.getByRole('button', { name: 'Mine' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('picks an option from the menu', async () => {
    const onChange = setup(select, undefined);
    await userEvent.click(screen.getByRole('button', { name: 'Branch: Any' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Basra' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('shows the chosen value and clears it', async () => {
    const onChange = setup(select, 'a');
    expect(screen.getByRole('button', { name: 'Branch: Head office' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove Branch: Head office' }));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('searches, counts and applies in a multi-select menu', async () => {
    const onChange = setup(
      {
        key: 'status',
        type: 'multi-select',
        label: 'Status',
        searchable: true,
        footer: true,
        options: [
          { value: 'a', label: 'Draft', count: 24 },
          { value: 'b', label: 'Posted', count: 62 },
        ],
      },
      ['a', 'b'],
    );
    expect(screen.getByText('+1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Status: Draft (+1)' }));
    expect(await screen.findByText('62')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'pos');
    expect(screen.queryByText('Draft', { selector: 'label span' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
