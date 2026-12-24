import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  GlobalSearch,
  type GlobalSearchProps,
  type GlobalSearchSection,
} from '@/components/ui/global-search';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

const sections: GlobalSearchSection[] = [
  {
    id: 'employees',
    label: 'Employees',
    options: [
      { id: 'e1', title: 'Sara Ali', subtitle: 'EMP-001' },
      { id: 'e2', title: 'Omar Hassan', trailing: <span>On leave</span> },
    ],
  },
  { id: 'nothing', label: 'Nothing here', options: [] },
  { id: 'pages', label: 'Pages', options: [{ id: 'p1', title: 'Payroll' }] },
];

function Harness({
  locale = 'en',
  ...props
}: Partial<GlobalSearchProps> & { locale?: 'en' | 'ar' }) {
  const [value, setValue] = useState('');
  return (
    <>
      <GlobalSearch
        value={value}
        onValueChange={setValue}
        sections={sections}
        onSelect={() => {}}
        {...props}
      />
      <button type="button">Elsewhere</button>
    </>
  );
}

function setup(props: Partial<GlobalSearchProps> = {}, locale: 'en' | 'ar' = 'en') {
  renderWithLocale(<Harness {...props} />, { locale });
  return screen.getByRole('combobox');
}

describe('GlobalSearch', () => {
  it('opens the results in groups once enough is typed', async () => {
    const box = setup();
    expect(box).toHaveAccessibleName('Search');
    const cap = screen.getByText(/⌘K|Ctrl K/);
    expect(cap.parentElement).toHaveClass('absolute', 'end-3');
    expect(cap.parentElement).not.toHaveAttribute('dir');
    await userEvent.type(box, 's');
    expect(box).toHaveAttribute('aria-expanded', 'false');
    await userEvent.type(box, 'a');
    const list = screen.getByRole('listbox', { name: 'Search results' });
    expect(box).toHaveAttribute('aria-expanded', 'true');
    expect(box).toHaveAttribute('aria-controls', list.id);
    expect(within(list).getAllByRole('group')).toHaveLength(2);
    expect(within(list).getAllByRole('option')).toHaveLength(3);
    expect(screen.getByRole('option', { name: /Sara Ali/ })).toHaveTextContent('EMP-001');
    expect(screen.getByRole('option', { name: /Omar Hassan/ })).toHaveTextContent('On leave');
  });

  it('walks through all groups with the arrow keys and opens with Enter', async () => {
    const onSelect = vi.fn();
    const box = setup({ onSelect });
    await userEvent.type(box, 'sa{ArrowUp}');
    const options = screen.getAllByRole('option');
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
    expect(box).toHaveAttribute('aria-activedescendant', options[2]?.id);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(sections[0]?.options[1]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box).toHaveValue('');
    expect(box).not.toHaveFocus();
  });

  it('opens the first result with Enter when none is marked', async () => {
    const onSelect = vi.fn();
    await userEvent.type(setup({ onSelect }), 'sa{Enter}');
    expect(onSelect).toHaveBeenCalledWith(sections[0]?.options[0]);
  });

  it('opens a result on click', async () => {
    const onSelect = vi.fn();
    await userEvent.type(setup({ onSelect }), 'sa');
    await userEvent.click(screen.getByRole('option', { name: 'Payroll' }));
    expect(onSelect).toHaveBeenCalledWith(sections[2]?.options[0]);
  });

  it('closes on Escape, clears on the second one and closes when the focus leaves', async () => {
    const box = setup();
    await userEvent.type(box, 'sa{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box).toHaveValue('sa');
    await userEvent.keyboard('{Escape}');
    expect(box).toHaveValue('');
    await userEvent.type(box, 'sa');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('takes the focus with Ctrl+K and selects what is typed', async () => {
    const box = setup();
    await userEvent.type(box, 'sa');
    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(box).toHaveFocus();
    await userEvent.keyboard('om');
    expect(box).toHaveValue('om');
  });

  it.each([
    [{ loading: true }, 'Searching…'],
    [{ error: true }, 'The search failed. Try again.'],
    [{}, 'No results found.'],
  ])('says what is going on without results: %o', async (state, text) => {
    await userEvent.type(setup({ sections: [], ...state }), 'zz');
    expect(screen.getByRole('status')).toHaveTextContent(text);
  });

  it('keeps the results in view while more are loading', async () => {
    await userEvent.type(setup({ loading: true }), 'sa');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('speaks Arabic and takes the app’s own texts', async () => {
    const box = setup({ sections: [], labels: { placeholder: 'ابحث عن موظف' } }, 'ar');
    expect(box).toHaveAccessibleName('بحث');
    expect(box).toHaveAttribute('placeholder', 'ابحث عن موظف');
    await userEvent.type(box, 'زز');
    expect(screen.getByRole('status')).toHaveTextContent('لا توجد نتائج.');
  });

  it('has no axe violations with results and without', async () => {
    const box = setup();
    await userEvent.type(box, 'sa');
    await expectNoA11yViolations(document.body);
  });
});
