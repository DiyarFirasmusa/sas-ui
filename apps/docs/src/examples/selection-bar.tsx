import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SelectionBar } from '@/components/ui/selection-bar';
import type { Example } from '../example-types';

function Demo() {
  const [count, setCount] = useState(3);
  if (count === 0) {
    return <Button onClick={() => setCount(3)}>Select 3 rows</Button>;
  }
  return (
    <SelectionBar className="w-full" count={count} onClear={() => setCount(0)}>
      <Button size="sm">Approve</Button>
      <Button size="sm" variant="outline">
        Export
      </Button>
    </SelectionBar>
  );
}

export const examples: Example[] = [
  {
    title: 'Selected rows',
    description: 'In a `DataTable`, pass `selectionBar` to show it in place of the title.',
    wide: true,
    render: () => <Demo />,
  },
  {
    title: 'Own label',
    wide: true,
    render: () => (
      <SelectionBar className="w-full" count={2} label="2 invoices, 480.00" onClear={() => {}} />
    ),
  },
];
