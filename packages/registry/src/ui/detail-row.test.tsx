import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DetailRow } from '@/components/ui/detail-row';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('DetailRow', () => {
  it('pairs the label with its value', () => {
    render(
      <dl>
        <DetailRow label="Leave type">Annual</DetailRow>
      </dl>,
    );
    expect(screen.getByText('Leave type').tagName).toBe('DT');
    expect(screen.getByText('Annual').tagName).toBe('DD');
  });

  it('uses logical, token-based classes', () => {
    render(
      <dl>
        <DetailRow label="A">B</DetailRow>
      </dl>,
    );
    expect(screen.getByText('A').parentElement).toHaveClass('border-stroke', 'py-2.5', 'gap-row');
  });

  it('renders Arabic text in RTL without violations', async () => {
    const { container } = renderWithLocale(
      <dl>
        <DetailRow label="نوع الإجازة">اعتيادية — مدفوعة</DetailRow>
      </dl>,
      { locale: 'ar' },
    );
    expect(screen.getByText('نوع الإجازة')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
