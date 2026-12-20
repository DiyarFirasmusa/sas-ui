import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApprovalItem } from '@/components/ui/approval-item';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('ApprovalItem', () => {
  it('selects the request and marks the selected one', async () => {
    const onSelect = vi.fn();
    render(
      <ApprovalItem
        title="Annual leave"
        requester="Sara"
        summary="5 days"
        time="2h ago"
        initials="SA"
        selected
        onSelect={onSelect}
      />,
    );
    const button = screen.getByRole('button', { name: /Annual leave/ });
    expect(button).toHaveAttribute('aria-current', 'true');
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('shows a bulk checkbox only when asked', async () => {
    const onCheckedChange = vi.fn();
    render(
      <ApprovalItem
        title="T"
        requester="R"
        initials="TR"
        checkboxLabel="Select T"
        onCheckedChange={onCheckedChange}
      />,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select T' }));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('renders Arabic content in RTL without violations', async () => {
    const { container } = renderWithLocale(
      <ApprovalItem
        title="طلب إجازة اعتيادية"
        requester="سارة علي الجبوري · قسم المالية"
        summary="5 أيام"
        time="منذ ساعتين"
        initials="سع"
        sla={<span>متأخر يوم</span>}
        checkboxLabel="تحديد"
        onCheckedChange={() => {}}
      />,
      { locale: 'ar' },
    );
    expect(screen.getByText('طلب إجازة اعتيادية')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
