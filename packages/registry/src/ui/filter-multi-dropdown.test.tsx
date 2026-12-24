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

  it('searches the options, shows their counts and says when none match', async () => {
    render(
      <FilterMultiDropdown
        label="Stage"
        options={[
          { value: 'review', label: 'Review', count: 4 },
          { value: 'sign', label: 'Sign', count: 2 },
        ]}
        selected={[]}
        placeholder="Any"
        searchable
        labels={{ search: 'Search Stage' }}
        onChange={() => {}}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Stage' }));
    expect(await screen.findByRole('checkbox', { name: /Review\s*4/ })).toBeInTheDocument();
    const search = screen.getByRole('searchbox', { name: 'Search Stage' });
    await userEvent.type(search, 'si');
    expect(screen.queryByRole('checkbox', { name: /Review/ })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Sign/ })).toBeInTheDocument();
    await userEvent.type(search, 'x');
    expect(screen.getByText('No matching options')).toBeInTheDocument();
  });

  it('can show the first pick and the number of others', () => {
    render(
      <FilterMultiDropdown
        label="Tags"
        options={options}
        selected={['b', 'a']}
        placeholder="Any"
        summary="first"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Tags' })).toHaveTextContent('Beta+1');
  });
});
