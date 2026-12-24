import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { filterBarMessages } from '@/components/ui/filter-bar-messages';
import { ChevronDownIcon, SearchIcon } from '@/components/ui/icons';
import { controlClasses, Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { FilterOption } from '@/lib/filter-state';
import { useLabels } from '@/lib/locale';
import { cn } from '@/lib/utils';

interface FilterMultiOptionsProps {
  label: string;
  options: readonly FilterOption[];
  selected: readonly string[];
  onChange: (value: string[]) => void;
  /** A search box above the list. */
  searchable?: boolean;
  labels?: { search?: string; noOptions?: string };
}

/** The checkbox list of a multi-select filter, with an optional search box and the count of each option. */
function FilterMultiOptions({
  label,
  options,
  selected,
  onChange,
  searchable = false,
  labels: overrides,
}: FilterMultiOptionsProps) {
  const labels = useLabels(filterBarMessages, overrides);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const shown = options.filter((option) => option.label.toLowerCase().includes(term));
  return (
    <>
      {searchable ? (
        <div className="relative mb-2">
          <SearchIcon className="text-text-secondary pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            size="sm"
            type="search"
            value={query}
            placeholder={labels.search}
            aria-label={labels.search}
            className="ps-9"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      ) : null}
      <ul className="flex max-h-72 flex-col overflow-y-auto" aria-label={label}>
        {shown.map((option) => (
          <li key={option.value}>
            <label className="text-body hover:bg-hover-row flex h-10 cursor-pointer items-center gap-2 rounded-md px-3">
              <Checkbox
                checked={selected.includes(option.value)}
                onCheckedChange={(checked) =>
                  onChange(
                    checked
                      ? [...selected, option.value]
                      : selected.filter((item) => item !== option.value),
                  )
                }
              />
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              {option.count === undefined ? null : (
                <span className="text-text-muted text-caption tabular-nums">{option.count}</span>
              )}
            </label>
          </li>
        ))}
      </ul>
      {searchable && shown.length === 0 ? (
        <p className="text-body-sm text-text-secondary px-3 py-2">{labels.noOptions}</p>
      ) : null}
    </>
  );
}

interface FilterMultiDropdownProps extends FilterMultiOptionsProps {
  placeholder: string;
  /** What the closed control shows: every pick, or the first one and how many more. */
  summary?: 'all' | 'first';
}

/** A select-like control whose popup is a checkbox list, for a multi-select inside a panel. */
function FilterMultiDropdown({
  placeholder,
  summary = 'all',
  ...options
}: FilterMultiDropdownProps) {
  const names = options.selected
    .map((value) => options.options.find((option) => option.value === value)?.label)
    .filter((name) => name !== undefined);
  const text = summary === 'first' ? (names[0] ?? '') : names.join('، ');
  const more = summary === 'first' ? names.length - 1 : 0;
  return (
    <Popover>
      <PopoverTrigger
        data-slot="filter-multi-dropdown"
        aria-label={options.label}
        className={cn(
          controlClasses,
          'data-[popup-open]:border-primary-highlight cursor-pointer justify-between',
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn('min-w-0 truncate', text === '' && 'text-text-placeholder')}
            dir="auto"
          >
            {text === '' ? placeholder : text}
          </span>
          {more > 0 ? (
            <span className="bg-primary text-primary-foreground text-caption rounded-pill px-1.5">
              +{more}
            </span>
          ) : null}
        </span>
        <ChevronDownIcon className="text-text-secondary size-5 shrink-0" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={options.label}
        className="w-(--anchor-width) rounded-lg p-2"
      >
        <FilterMultiOptions {...options} />
      </PopoverContent>
    </Popover>
  );
}

export { FilterMultiDropdown, FilterMultiOptions };
export type { FilterMultiDropdownProps, FilterMultiOptionsProps };
