import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  GlobalSearch,
  type GlobalSearchProps,
  type GlobalSearchSection,
} from '@/components/ui/global-search';
import { FileIcon, UsersIcon } from '@/components/ui/icons';
import type { Example } from '../example-types';

const sections: GlobalSearchSection[] = [
  {
    id: 'employees',
    label: 'Employees',
    icon: <UsersIcon />,
    options: [
      { id: 'e1', title: 'Sara Ali', subtitle: 'EMP-001' },
      { id: 'e2', title: 'Omar Hassan', subtitle: 'EMP-014', trailing: <Badge>On leave</Badge> },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: <FileIcon />,
    options: [{ id: 'd1', title: 'Leave request', subtitle: '2026/0008' }],
  },
];

function Demo(props: Partial<GlobalSearchProps>) {
  const [value, setValue] = useState('');
  const query = value.trim().toLowerCase();
  return (
    <div className="flex min-h-80 w-full max-w-xl items-start">
      <GlobalSearch
        value={value}
        onValueChange={setValue}
        sections={sections.map((section) => ({
          id: section.id,
          label: section.label,
          icon: section.icon,
          options: section.options.filter((option) =>
            `${option.title} ${option.subtitle}`.toLowerCase().includes(query),
          ),
        }))}
        onSelect={() => {}}
        {...props}
      />
    </div>
  );
}

export const examples: Example[] = [
  {
    title: 'Results in groups',
    description:
      'Type two letters, such as "sa" or "le". Ctrl+K or ⌘K brings you here from anywhere.',
    render: () => <Demo />,
  },
  {
    title: 'Searching',
    description: 'Type two letters to see the text shown until the first results arrive.',
    render: () => <Demo sections={[]} loading />,
  },
  {
    title: 'Failed search',
    description: 'Type two letters to see the error.',
    render: () => <Demo sections={[]} error />,
  },
];
