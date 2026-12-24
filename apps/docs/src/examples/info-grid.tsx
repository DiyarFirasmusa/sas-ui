import { Badge } from '@/components/ui/badge';
import { InfoGrid } from '@/components/ui/info-grid';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Record header',
    description: 'Empty values render an em dash; longer content goes under the cells.',
    wide: true,
    render: () => (
      <InfoGrid
        className="w-full"
        kind="Payment request"
        title="Office supplies"
        meta="PR-2026-0142 · 12 March 2026"
        status={<Badge tone="success">Approved</Badge>}
        items={[
          { label: 'Applicant', value: 'Layla Hassan' },
          { label: 'Department', value: 'Procurement' },
          { label: 'Amount', value: '1,250.00' },
          { label: 'Due date' },
        ]}
      >
        <p className="text-body-sm text-text-secondary">Paper and toner for the second quarter.</p>
      </InfoGrid>
    ),
  },
  {
    title: 'Arabic',
    wide: true,
    render: () => (
      <InfoGrid
        className="w-full"
        kind="طلب صرف"
        title="لوازم مكتبية"
        meta="12 آذار 2026"
        items={[
          { label: 'مقدم الطلب', value: 'ليلى حسن' },
          { label: 'القسم', value: 'المشتريات' },
          { label: 'المبلغ', value: '1,250.00' },
          { label: 'تاريخ الاستحقاق' },
        ]}
      />
    ),
  },
];
