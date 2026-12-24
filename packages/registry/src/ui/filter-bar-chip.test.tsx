import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterBarChip } from '@/components/ui/filter-bar-chip';
import type { FilterDefinition } from '@/lib/filter-state';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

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
  render(<FilterBarChip definition={definition} value={value} onChange={onChange} />);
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

  it('shows a boolean as a checkbox tile with a count', async () => {
    const onChange = setup(
      { key: 'mine', type: 'boolean', label: 'Mine', display: 'checkbox', count: 3 },
      true,
    );
    expect(screen.getByText('3')).toBeInTheDocument();
    const checkbox = screen.getByRole('checkbox', { name: /Mine/ });
    expect(checkbox).toBeChecked();
    await userEvent.click(checkbox);
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('picks an option and closes the list', async () => {
    const onChange = setup(select, undefined);
    const chip = screen.getByRole('combobox', { name: 'Branch' });
    expect(chip).toHaveTextContent('Branch:Any');
    await userEvent.click(chip);
    await userEvent.click(await screen.findByRole('option', { name: 'Basra' }));
    expect(onChange).toHaveBeenCalledWith('b');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  });

  it('shows the chosen value and clears it with the button or the first option', async () => {
    const onChange = setup({ ...select, anyLabel: 'All branches' }, 'a');
    const chip = screen.getByRole('combobox', { name: 'Branch' });
    expect(chip).toHaveTextContent('Head office');
    await userEvent.click(
      screen.getByRole('button', { name: 'Remove filter Branch: Head office' }),
    );
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    onChange.mockClear();
    await userEvent.click(chip);
    await userEvent.click(await screen.findByRole('option', { name: 'All branches' }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('shows no raw value while its option is unknown', () => {
    setup(select, 'f3b1');
    const chip = screen.getByRole('combobox', { name: 'Branch' });
    expect(chip).toHaveTextContent('Branch:…');
    expect(screen.queryByText('f3b1')).not.toBeInTheDocument();
  });

  it('tells the parent when the list opens and shows that options are loading', async () => {
    const onOpenChange = vi.fn();
    const chip = (options: { value: string; label: string }[]) => (
      <FilterBarChip
        definition={{ ...select, options, loading: options.length === 0 }}
        value={undefined}
        onChange={() => {}}
        onOpenChange={onOpenChange}
      />
    );
    const { rerender } = render(chip([]));
    await userEvent.click(screen.getByRole('combobox', { name: 'Branch' }));
    expect(await screen.findByText('Loading…')).toBeInTheDocument();
    await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(true));
    rerender(chip([{ value: 'a', label: 'Head office' }]));
    expect(await screen.findByRole('option', { name: 'Head office' })).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('never clears a required choice', async () => {
    setup({ ...select, required: true }, 'a');
    expect(screen.getAllByRole('combobox')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /Remove filter/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: 'Branch' }));
    expect(await screen.findAllByRole('option')).toHaveLength(2);
  });

  it('cannot be changed while disabled', () => {
    setup({ ...select, disabled: true }, 'a');
    expect(screen.getByRole('combobox', { name: 'Branch' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /Remove filter/ })).not.toBeInTheDocument();
  });

  it('keeps a date range as a draft until it is applied', async () => {
    const onChange = setup(
      { key: 'date', type: 'date-range', label: 'Date', footer: true },
      { from: '2026-01-05', to: '2026-01-31' },
    );
    await userEvent.click(screen.getByRole('button', { name: /^Date:/ }));
    fireEvent.change(await screen.findByLabelText('From'), { target: { value: '2026-01-10' } });
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenLastCalledWith({ from: '2026-01-10', to: '2026-01-31' });
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Apply' })).not.toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /^Date:/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('offers date presets and names the one that is applied', async () => {
    const range: FilterDefinition = {
      key: 'date',
      type: 'date-range',
      picker: true,
      label: 'Date',
      presets: [{ label: 'January', from: '2026-01-01', to: '2026-01-31' }],
    };
    const onChange = setup(range, undefined);
    await userEvent.click(screen.getByRole('button', { name: 'Date: Any' }));
    await userEvent.click(await screen.findByRole('button', { name: 'January' }));
    expect(onChange).toHaveBeenCalledWith({ from: '2026-01-01', to: '2026-01-31' });
    cleanup();
    setup(range, { from: '2026-01-01', to: '2026-01-31' });
    expect(screen.getByRole('button', { name: 'Date: January' })).toBeInTheDocument();
    cleanup();
    setup(range, { from: '2026-01-05' });
    expect(screen.getByRole('button', { name: /^Date: From .*2026/ })).toBeInTheDocument();
  });

  it('keeps a date in order inside Arabic text', () => {
    renderWithLocale(
      <FilterBarChip
        definition={{ key: 'date', type: 'date-range', label: 'التاريخ' }}
        value={{ from: '2026-01-05' }}
        onChange={() => {}}
      />,
      { locale: 'ar' },
    );
    expect(screen.getByText(/^من \u2068[^\u2069]*2026\u2069$/)).toBeInTheDocument();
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
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('stages the ticks of a multi-select until Apply', async () => {
    const definition: FilterDefinition = {
      key: 'status',
      type: 'multi-select',
      label: 'Status',
      staged: true,
      options: [
        { value: 'a', label: 'Draft' },
        { value: 'b', label: 'Posted' },
      ],
    };
    const onChange = setup(definition, ['a']);
    const chip = screen.getByRole('button', { name: 'Status: Draft' });
    await userEvent.click(chip);
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Posted' }));
    expect(screen.getByRole('checkbox', { name: 'Posted' })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('checkbox')).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(chip);
    expect(await screen.findByRole('checkbox', { name: 'Posted' })).not.toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Posted' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['a', 'b']);
  });

  it.each([
    ['en', 'Custom period', 'Apply'],
    ['ar', 'فترة مخصّصة', 'تطبيق'],
  ] as const)('stages a date preset until Apply (%s)', async (locale, custom, apply) => {
    const onChange = vi.fn();
    renderWithLocale(
      <FilterBarChip
        definition={{
          key: 'date',
          type: 'date-range',
          label: 'D',
          staged: true,
          startLabel: 'Start',
          presets: [{ label: 'January', from: '2026-01-01', to: '2026-01-31' }],
        }}
        value={undefined}
        onChange={onChange}
      />,
      { locale },
    );
    await userEvent.click(screen.getByRole('button', { name: /^D:/ }));
    const january = await screen.findByRole('button', { name: 'January' });
    await userEvent.click(january);
    expect(january).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Start')).toHaveValue('2026-01-01');
    fireEvent.change(screen.getByLabelText('Start'), { target: { value: '2026-01-05' } });
    expect(january).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: custom })).toHaveAttribute('aria-pressed', 'true');
    expect(onChange).not.toHaveBeenCalled();
    await expectNoA11yViolations();
    await userEvent.click(screen.getByRole('button', { name: apply }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ from: '2026-01-05', to: '2026-01-31' });
  });
});
