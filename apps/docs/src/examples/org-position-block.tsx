import { OrgPositionBlock } from '@/components/ui/org-position-block';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Filled and vacant',
    render: () => (
      <div className="flex flex-wrap gap-4">
        <OrgPositionBlock
          head
          position="رئيس قسم الحسابات"
          jobTitle="المسمى: رئيس قسم"
          holder="سارة علي الجبوري"
          holderSub="EMP-0142 · منذ 2021"
          initials="سج"
          reportsTo="يرفع تقريره إلى: مدير الدائرة الإدارية والمالية"
        />
        <OrgPositionBlock
          status="vacant"
          head
          position="رئيس قسم الحسابات"
          jobTitle="المسمى: رئيس قسم"
          holderSub="بانتظار التعيين"
          reportsTo="يرفع تقريره إلى: مدير الدائرة الإدارية والمالية"
        />
      </div>
    ),
  },
];
