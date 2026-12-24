import { useState } from 'react';
import { FilterBar } from '@/components/ui/filter-bar';
import { FilterBarChip } from '@/components/ui/filter-bar-chip';
import {
  parseFilters,
  serializeFilters,
  type FilterDefinition,
  type FilterValues,
} from '@/lib/filter-state';
import type { Example } from '../example-types';

const filters: FilterDefinition[] = [
  { key: 'reference', type: 'text', label: 'Reference', group: 'General' },
  {
    key: 'status',
    type: 'select',
    label: 'Status',
    group: 'General',
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'sent', label: 'Sent' },
      { value: 'paid', label: 'Paid' },
    ],
  },
  {
    key: 'channel',
    type: 'multi-select',
    label: 'Channel',
    group: 'General',
    options: [
      { value: 'web', label: 'Web' },
      { value: 'agent', label: 'Agent' },
      { value: 'partner', label: 'الشركاء' },
    ],
  },
  { key: 'vip', type: 'boolean', label: 'VIP customer', group: 'General' },
  {
    key: 'amount',
    type: 'number-range',
    label: 'Amount',
    group: 'Amounts and dates',
  },
  {
    key: 'issued',
    type: 'date',
    label: 'Issued on',
    group: 'Amounts and dates',
  },
  {
    key: 'created',
    type: 'date-range',
    label: 'Created',
    group: 'Amounts and dates',
  },
];

function Demo({ initial = {} }: { initial?: FilterValues }) {
  const [value, setValue] = useState<FilterValues>(initial);
  return (
    <div className="gap-row flex flex-col">
      <FilterBar
        filters={filters}
        value={value}
        onChange={setValue}
        searchPlaceholder="Search invoices"
      />
      <p className="text-b3 text-text-muted break-all" dir="ltr">
        ?{serializeFilters(filters, value).toString()}
      </p>
    </div>
  );
}

function FromUrl() {
  const [value, setValue] = useState<FilterValues>(() =>
    parseFilters(
      filters,
      'q=hotel&status=sent&channel=web&channel=agent&amount_min=100&created_from=2025-01-01',
    ),
  );
  return <FilterBar filters={filters} value={value} onChange={setValue} />;
}

function Inline({ panel }: { panel?: 'popover' | 'drawer' }) {
  const [value, setValue] = useState<FilterValues>({ status: 'sent', vip: true });
  return (
    <FilterBar
      filters={filters}
      value={value}
      onChange={setValue}
      inlineFilters={['status', 'channel', 'vip']}
      panel={panel}
      searchPlaceholder="Search invoices"
    />
  );
}

const chips: FilterDefinition[] = [
  {
    key: 'order',
    type: 'select',
    label: 'Sort',
    required: true,
    options: [
      { value: 'newest', label: 'Newest first' },
      { value: 'oldest', label: 'Oldest first' },
    ],
  },
  { key: 'mine', type: 'boolean', label: 'Awaiting my approval', display: 'checkbox', count: 3 },
  {
    key: 'period',
    type: 'date-range',
    label: 'Period',
    picker: true,
    footer: true,
    presets: [
      { label: 'January 2026', from: '2026-01-01', to: '2026-01-31' },
      { label: 'Year 2026', from: '2026-01-01', to: '2026-12-31' },
    ],
  },
  {
    key: 'branch',
    type: 'select',
    label: 'Branch',
    disabled: true,
    options: [],
  },
];

function Chips() {
  const [value, setValue] = useState<FilterValues>({ order: 'newest' });
  return (
    <div className="gap-field flex flex-wrap items-center">
      {chips.map((definition) => (
        <FilterBarChip
          key={definition.key}
          definition={definition}
          value={value[definition.key]}
          onChange={(next) => setValue((current) => ({ ...current, [definition.key]: next }))}
        />
      ))}
    </div>
  );
}

export const examples: Example[] = [
  {
    title: 'Default',
    description:
      'Search is debounced; the filters panel applies together. The URL form below round-trips through parseFilters.',
    wide: true,
    render: () => <Demo />,
  },
  {
    title: 'With active filters',
    description: 'Chips remove one value at a time; "Clear all" keeps the search text.',
    wide: true,
    render: () => <FromUrl />,
  },
  {
    title: 'Single row',
    description:
      'Search, dropdown chips (as tall as the search box, menu 280px wide), a toggle chip, the all-filters button and clear all in one row. Choosing in a chip applies at once.',
    wide: true,
    render: () => <Inline />,
  },
  {
    title: 'Single row with drawer',
    description: 'The all-filters button opens the 400px drawer from the end edge.',
    wide: true,
    render: () => <Inline panel="drawer" />,
  },
  {
    title: 'Chips on their own',
    description:
      'A required choice that cannot be cleared, a checkbox tile with a count, date presets with a draft range, and a disabled filter.',
    wide: true,
    render: () => <Chips />,
  },
  {
    title: 'Metadata loading',
    render: () => <FilterBar filters={[]} value={{}} onChange={() => {}} loading />,
  },
  {
    title: 'Metadata failed',
    render: () => (
      <FilterBar filters={[]} value={{}} onChange={() => {}} error onRetry={() => {}} />
    ),
  },
  {
    title: 'Search only',
    render: () => <FilterBar filters={[]} value={{}} onChange={() => {}} />,
  },
];
