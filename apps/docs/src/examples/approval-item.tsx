import { useState } from 'react';
import { ApprovalItem } from '@/components/ui/approval-item';
import { Badge } from '@/components/ui/badge';
import type { Example } from '../example-types';

function Inbox() {
  const [selected, setSelected] = useState(1);
  const [checked, setChecked] = useState<number[]>([]);
  return (
    <div className="border-stroke max-w-md overflow-hidden rounded-lg border">
      {[0, 1].map((id) => (
        <ApprovalItem
          key={id}
          title="طلب إجازة اعتيادية"
          requester="سارة علي الجبوري · قسم المالية"
          summary="5 أيام · 20–24 كانون الأول 2026"
          time="منذ ساعتين"
          initials="سع"
          selected={selected === id}
          onSelect={() => setSelected(id)}
          checked={checked.includes(id)}
          onCheckedChange={(next) =>
            setChecked((previous) => (next ? [...previous, id] : previous.filter((x) => x !== id)))
          }
          checkboxLabel="تحديد الطلب"
          sla={
            <Badge tone="danger" dot>
              متأخر يوم
            </Badge>
          }
        />
      ))}
    </div>
  );
}

export const examples: Example[] = [{ title: 'Inbox', render: () => <Inbox /> }];
