import { OrgTreeItem } from '@/components/ui/org-tree-item';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Levels and states',
    render: () => (
      <div className="flex w-78 flex-col gap-2">
        <OrgTreeItem label="قسم الحسابات" count={9} level={0} toggle="open" />
        <OrgTreeItem label="قسم الحسابات" count={9} level={1} toggle="closed" />
        <OrgTreeItem label="قسم الحسابات" count={9} level={2} />
        <OrgTreeItem label="قسم الحسابات" count={9} level={3} toggle="open" selected />
        <OrgTreeItem label="قسم الحسابات" count={9} level={4} selected />
      </div>
    ),
  },
];
