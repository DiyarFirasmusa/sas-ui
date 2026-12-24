import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectionBar } from '@/components/ui/selection-bar';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('SelectionBar', () => {
  it.each([
    ['en', '1,200 selected', 'Clear selection'],
    ['ar', 'العناصر المحددة: 1,200', 'إلغاء التحديد'],
  ] as const)('announces the count and clears it (%s)', async (locale, text, clear) => {
    const onClear = vi.fn();
    renderWithLocale(
      <SelectionBar count={1200} onClear={onClear}>
        <button type="button">Approve</button>
      </SelectionBar>,
      { locale },
    );
    expect(screen.getByRole('status')).toHaveTextContent(text);
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    await expectNoA11yViolations();
    await userEvent.click(screen.getByRole('button', { name: clear }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('takes its own texts and can stay silent', () => {
    renderWithLocale(
      <SelectionBar
        count={2}
        label="2 invoices"
        clearLabel="Deselect"
        announce={false}
        onClear={() => {}}
      />,
    );
    expect(screen.getByText('2 invoices')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Deselect' })).toBeInTheDocument();
  });
});
