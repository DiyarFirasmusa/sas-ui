import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoGrid } from '@/components/ui/info-grid';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('InfoGrid', () => {
  it.each([
    ['en', 'Payment request', 'Office supplies', 'Amount', 'Note'],
    ['ar', 'طلب صرف', 'لوازم مكتبية', 'المبلغ', 'ملاحظة'],
  ] as const)(
    'shows the record, its status and its fields (%s)',
    async (locale, kind, title, amount, note) => {
      renderWithLocale(
        <InfoGrid
          kind={kind}
          title={title}
          meta="PR-2026-0142"
          status={<span>Approved</span>}
          items={[
            { label: amount, value: '1,250' },
            { label: note, value: '' },
          ]}
        >
          <p>More</p>
        </InfoGrid>,
        { locale },
      );
      const card = screen.getByRole('region', { name: title });
      expect(within(card).getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
      for (const text of [kind, 'PR-2026-0142', 'Approved', 'More']) {
        expect(within(card).getByText(text)).toBeInTheDocument();
      }
      const [first, second] = within(card).getAllByRole('definition');
      expect(first).toHaveTextContent('1,250');
      expect(second).toHaveTextContent('—');
      expect(card.querySelector('dl')).toHaveClass('grid-cols-2', 'lg:grid-cols-4');
      await expectNoA11yViolations();
    },
  );

  it('leaves out the cells when there are none and has no name for a custom title', () => {
    renderWithLocale(<InfoGrid title={<bdi>PR-1</bdi>} items={[]} />);
    expect(document.querySelector('dl')).toBeNull();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });
});
