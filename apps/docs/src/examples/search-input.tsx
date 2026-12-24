import { useState } from 'react';
import { SearchInput, type SearchInputProps } from '@/components/ui/search-input';
import type { Example } from '../example-types';

function Demo({ initial = '', ...props }: { initial?: string } & Partial<SearchInputProps>) {
  const [value, setValue] = useState(initial);
  return <SearchInput value={value} onValueChange={setValue} className="w-80" {...props} />;
}

export const examples: Example[] = [
  { title: 'Default', render: () => <Demo placeholder="Search by name or number" /> },
  {
    title: 'With text',
    description: 'The clear button keeps the focus in the box.',
    render: () => <Demo initial="Ahmed" />,
  },
  {
    title: 'With a shortcut',
    description: 'Press / anywhere on the page to start typing.',
    render: () => <Demo shortcut="/" />,
  },
  {
    title: 'Read-only',
    description: 'Shows what the list is limited to; it cannot be typed in or cleared.',
    render: () => <Demo initial="Item 00012" readOnly />,
  },
];
