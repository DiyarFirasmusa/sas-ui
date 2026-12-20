import { ApprovalStep } from '@/components/ui/approval-step';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Approval chain',
    render: () => (
      <ol className="max-w-xl">
        <ApprovalStep status="done" title="موافقة المدير المباشر" detail="أحمد · قبل ساعة" />
        <ApprovalStep
          status="current"
          title="موافقة الموارد البشرية"
          detail="أنت · بانتظار إجرائك"
        />
        <ApprovalStep
          status="pending"
          title="موافقة المدير العام"
          detail="بانتظار الخطوة السابقة"
        />
        <ApprovalStep status="rejected" title="المالية" detail="مرفوضة" showLine={false} />
      </ol>
    ),
  },
];
