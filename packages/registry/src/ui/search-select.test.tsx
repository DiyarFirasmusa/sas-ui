import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchSelect } from '@/components/ui/search-select';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const options = Array.from({ length: 9 }, (_, index) => ({
  value: `u${index + 1}`,
  label: `Unit ${index + 1}`,
}));

function Harness({ clearable }: { clearable?: boolean }) {
  const [value, setValue] = useState('');
  return (
    <>
      <label htmlFor="unit">Unit</label>
      <SearchSelect
        id="unit"
        aria-label="Units"
        options={options}
        value={value}
        onChange={setValue}
        clearable={clearable}
      />
    </>
  );
}

describe('SearchSelect', () => {
  it('filters as you type and picks an option', async () => {
    const user = userEvent.setup();
    renderWithLocale(<Harness />);
    await user.click(screen.getByLabelText('Unit'));
    await user.type(await screen.findByRole('textbox', { name: 'Search' }), '7');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.click(screen.getByRole('option', { name: 'Unit 7' }));
    expect(screen.getByLabelText('Unit')).toHaveTextContent('Unit 7');
  });

  it('clears from the button and from the keyboard', async () => {
    const user = userEvent.setup();
    renderWithLocale(<Harness clearable />);
    const trigger = screen.getByLabelText('Unit');
    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: 'Unit 2' }));
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(trigger).toHaveTextContent('Select');
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: 'Unit 3' }));
    trigger.focus();
    await user.keyboard('{Delete}');
    expect(trigger).toHaveTextContent('Select');
  });

  it('keeps the list open for several picks and speaks Arabic', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithLocale(
      <SearchSelect options={options} value="" onChange={onChange} selectedValues={['u1']} />,
      { locale: 'ar' },
    );
    await user.click(screen.getByRole('button', { name: 'اختر' }));
    await user.click(await screen.findByRole('option', { name: 'Unit 2' }));
    expect(onChange).toHaveBeenCalledWith('u2');
    expect(screen.getByRole('textbox', { name: 'بحث' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Unit 1' })).toHaveAttribute('aria-selected', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithLocale(<Harness />);
    await expectNoA11yViolations(container);
  });
});
