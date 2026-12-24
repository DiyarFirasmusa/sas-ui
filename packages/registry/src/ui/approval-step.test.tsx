import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ApprovalStep } from '@/components/ui/approval-step';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('ApprovalStep', () => {
  it('names the status for screen readers and marks the current step', () => {
    render(
      <ol>
        <ApprovalStep status="current" title="Manager" detail="You" />
      </ol>,
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveAttribute('aria-current', 'step');
    expect(item).toHaveTextContent('Awaiting action: Manager');
  });

  it('hides the connector on the last step', () => {
    const { container } = render(
      <ol>
        <ApprovalStep status="done" title="A" />
        <ApprovalStep status="pending" title="B" showLine={false} />
      </ol>,
    );
    expect(container.querySelectorAll('[data-slot="approval-step-line"]')).toHaveLength(1);
  });

  it('draws a minus icon in the pending marker and a check in the done marker', () => {
    const { container } = render(
      <ol>
        <ApprovalStep status="pending" title="B" />
        <ApprovalStep status="done" title="A" />
      </ol>,
    );
    const pending = container.querySelector('[data-status="pending"] svg');
    expect(pending?.querySelector('path')).toHaveAttribute('d', 'M5 12h14');
    const done = container.querySelector('[data-status="done"] svg');
    expect(done?.querySelector('path')).not.toHaveAttribute('d', 'M5 12h14');
  });

  it.each([
    ['en', 'Notes'],
    ['ar', 'الملاحظات'],
  ] as const)('shows its children under the detail (%s)', async (locale, text) => {
    const { container } = renderWithLocale(
      <ol>
        <ApprovalStep status="done" title="A" detail="B">
          <button type="button">{text}</button>
        </ApprovalStep>
      </ol>,
      { locale },
    );
    const button = screen.getByRole('button', { name: text });
    expect(screen.getByText('B').nextElementSibling).toBe(button);
    await expectNoA11yViolations(container);
  });

  it('renders each status in Arabic without violations', async () => {
    const { container } = renderWithLocale(
      <ol>
        <ApprovalStep status="done" title="موافقة المدير" />
        <ApprovalStep status="rejected" title="المالية" detail="مرفوضة" />
        <ApprovalStep status="pending" title="الإدارة" showLine={false} />
      </ol>,
      { locale: 'ar' },
    );
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('تمت الموافقة');
    await expectNoA11yViolations(container);
  });
});
