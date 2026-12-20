import { OrgChartNode } from '@/components/ui/org-chart-node';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Head, default and vacant',
    render: () => (
      <div className="flex flex-wrap gap-4">
        <OrgChartNode
          type="head"
          holder="سارة علي الجبوري"
          position="رئيس قسم الحسابات"
          initials="سج"
          count="9 موظفين"
        />
        <OrgChartNode
          holder="سارة علي الجبوري"
          position="رئيس قسم الحسابات"
          initials="سج"
          count="9 موظفين"
        />
        <OrgChartNode type="vacant" position="رئيس قسم الحسابات" count="9 موظفين" />
      </div>
    ),
  },
];
