import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterMultiDropdown } from '@/components/ui/filter-multi-dropdown';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('FilterMultiDropdown', () => {
  it('shows the placeholder while nothing is chosen', () => {
    render(
      <FilterMultiDropdown
        label="Tags"
        options={options}
        selected={[]}
        placeholder="Any"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Tags' })).toHaveTextContent('Any');
  });

  it('lists the picks in the order they were chosen', () => {
    render(
      <FilterMultiDropdown
        label="Tags"
        options={options}
        selected={['b', 'a']}
        placeholder="Any"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Tags' })).toHaveTextContent('Beta، Alpha');
  });

  it('adds and removes options from the checkbox list', async () => {
    const onChange = vi.fn();
    render(
      <FilterMultiDropdown
        label="Tags"
        options={options}
        selected={['a']}
        placeholder="Any"
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tags' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith(['a', 'b']);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});
