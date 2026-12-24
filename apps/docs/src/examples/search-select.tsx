import { useState } from 'react';
import { SearchSelect } from '@/components/ui/search-select';
import type { Example } from '../example-types';

const units = [
  { value: 'legal', label: 'Legal' },
  { value: 'finance', label: 'Finance' },
  { value: 'archive', label: 'Archive' },
];

function Demo() {
  const [value, setValue] = useState('');
  return (
    <SearchSelect
      aria-label="Unit"
      options={units}
      value={value}
      onChange={setValue}
      searchable
      clearable
    />
  );
}

export const examples: Example[] = [
  {
    title: 'Searchable, clearable',
    description: 'A button trigger with the search inside the list.',
    render: () => <Demo />,
  },
];
