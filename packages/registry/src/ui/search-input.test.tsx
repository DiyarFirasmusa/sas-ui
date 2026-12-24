import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchInput, type SearchInputProps } from '@/components/ui/search-input';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

function Harness({ initial = '', ...props }: { initial?: string } & Partial<SearchInputProps>) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <SearchInput value={value} onValueChange={setValue} {...props} />
      <input aria-label="Other" />
    </>
  );
}

describe('SearchInput', () => {
  it('types, clears and keeps the focus in the box', async () => {
    render(<Harness />);
    const box = screen.getByRole('searchbox', { name: 'Search' });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await userEvent.type(box, 'ali');
    expect(box).toHaveValue('ali');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(box).toHaveValue('');
    expect(box).toHaveFocus();
  });

  it('lets the parent decide what clearing does', async () => {
    const onClear = vi.fn();
    render(<Harness initial="ali" onClear={onClear} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onClear).toHaveBeenCalledOnce();
    expect(screen.getByRole('searchbox')).toHaveValue('ali');
  });

  it('places the shortcut cap by the direction of the page, not of the cap', () => {
    render(<Harness shortcut="/" />);
    const cap = screen.getByText('/');
    expect(cap).toHaveAttribute('dir', 'ltr');
    expect(cap).not.toHaveClass('absolute');
    expect(cap.parentElement).toHaveClass('absolute', 'end-3');
    expect(cap.parentElement).not.toHaveAttribute('dir');
  });

  it('takes the focus with its shortcut, but not while typing elsewhere', async () => {
    render(<Harness shortcut="/" />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Other' }), 'a/b');
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveValue('a/b');
    (document.activeElement as HTMLElement).blur();
    await userEvent.keyboard('/');
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('only shows its text when read-only', async () => {
    render(<Harness initial="Item 12" readOnly shortcut="/" />);
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveAttribute('readonly');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await userEvent.keyboard('/');
    expect(screen.getByRole('textbox', { name: 'Search' })).not.toHaveFocus();
  });

  it('is Arabic in an Arabic page and accessible', async () => {
    const { container } = renderWithLocale(<Harness initial="علي" />, { locale: 'ar' });
    expect(screen.getByRole('searchbox', { name: 'بحث' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'مسح البحث' })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
