import { DetailRow } from '@/components/ui/detail-row';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Request details',
    render: () => (
      <dl className="max-w-xl">
        <DetailRow label="نوع الإجازة">اعتيادية — مدفوعة</DetailRow>
        <DetailRow label="المدة">5 أيام</DetailRow>
        <DetailRow label="Leave type">Annual — paid</DetailRow>
      </dl>
    ),
  },
];
