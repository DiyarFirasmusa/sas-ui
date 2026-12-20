import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FilterField, type FilterFieldLabels } from '@/components/ui/filter-bar-fields';
import { ChevronDownIcon, CloseIcon, SearchIcon } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { isFilterActive, type FilterDefinition } from '@/lib/filter-state';
import { cn } from '@/lib/utils';

interface FilterBarChipLabels extends FilterFieldLabels {
  removeChip: string;
  apply: string;
  clearAll: string;
  search: string;
}

interface FilterBarChipProps {
  definition: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  labels: FilterBarChipLabels;
  formatRemove: (label: string, text: string) => string;
  defaultOpen?: boolean;
}

const chipBase =
  'inline-flex h-10 items-center border text-body-sm outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring';
const chipIdle = 'border-stroke bg-surface text-text-primary hover:bg-hover-row';
const chipActive = 'border-primary-highlight bg-primary-light text-primary-text';

function summary(definition: FilterDefinition, value: unknown, labels: FilterBarChipLabels) {
  if (!isFilterActive(definition, value)) {
    return labels.any;
  }
  if (definition.type === 'select') {
    return definition.options.find((option) => option.value === value)?.label ?? String(value);
  }
  if (definition.type === 'multi-select' && Array.isArray(value)) {
    const first = definition.options.find((option) => option.value === value[0])?.label;
    return value.length > 1
      ? `${first ?? String(value[0])} (+${value.length - 1})`
      : (first ?? String(value[0]));
  }
  return '';
}

/** One inline filter of the single-row bar: a toggle pill for a boolean, a menu chip for everything else. */
function FilterBarChip({
  definition,
  value,
  onChange,
  labels,
  formatRemove,
  defaultOpen = false,
}: FilterBarChipProps) {
  const active = isFilterActive(definition, value);

  if (definition.type === 'boolean') {
    return (
      <button
        type="button"
        data-slot="filter-toggle-chip"
        aria-pressed={active}
        className={cn(chipBase, 'rounded-pill px-3', active ? chipActive : chipIdle)}
        onClick={() => onChange(active ? undefined : true)}
      >
        {definition.label}
      </button>
    );
  }

  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const text = summary(definition, value, labels);
  const selected = Array.isArray(value) ? value : [];
  const extra = selected.length > 1 ? selected.length - 1 : 0;

  return (
    <span
      data-slot="filter-dropdown-chip"
      data-active={active ? '' : undefined}
      className={cn(chipBase, 'rounded-md', active ? chipActive : chipIdle, 'p-0')}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setQuery('');
        }}
      >
        <PopoverTrigger
          aria-label={`${definition.label}: ${text}`}
          className="focus-visible:ring-ring ps-inline flex h-full items-center gap-1.5 rounded-md pe-2 outline-none focus-visible:ring-2"
        >
          <span className="text-text-secondary">{definition.label}:</span>
          <span className="max-w-40 truncate" dir="auto">
            {extra > 0 && definition.type === 'multi-select'
              ? (definition.options.find((option) => option.value === selected[0])?.label ??
                String(selected[0]))
              : text}
          </span>
          {extra > 0 ? (
            <span className="bg-primary text-primary-foreground text-caption rounded-pill px-1.5">
              +{extra}
            </span>
          ) : null}
          {active ? null : <ChevronDownIcon className="size-4" />}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={definition.label}
          className="shadow-xlarge w-70 rounded-lg p-2"
        >
          {definition.type === 'select' ? (
            <ul className="flex flex-col" role="listbox" aria-label={definition.label}>
              {definition.options.map((option) => (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={value === option.value}
                    className={cn(
                      'text-body flex h-10 w-full items-center rounded-md px-3 text-start outline-none',
                      'hover:bg-hover-row focus-visible:ring-ring focus-visible:ring-2',
                      value === option.value && 'bg-primary-light text-primary-text',
                    )}
                    onClick={() => onChange(value === option.value ? undefined : option.value)}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : definition.type === 'multi-select' ? (
            <>
              {definition.searchable ? (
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
              <ul className="flex flex-col" aria-label={definition.label}>
                {definition.options
                  .filter((option) =>
                    option.label.toLowerCase().includes(query.trim().toLowerCase()),
                  )
                  .map((option) => (
                    <li key={option.value}>
                      <label className="text-body hover:bg-hover-row flex h-10 cursor-pointer items-center gap-2 rounded-md px-3">
                        <Checkbox
                          checked={selected.includes(option.value)}
                          onCheckedChange={(checked) => {
                            const next = checked
                              ? [...selected, option.value]
                              : selected.filter((item) => item !== option.value);
                            onChange(next.length > 0 ? next : undefined);
                          }}
                        />
                        <span className="min-w-0 flex-1 truncate">{option.label}</span>
                        {option.count === undefined ? null : (
                          <span className="text-text-muted text-caption tabular-nums">
                            {option.count}
                          </span>
                        )}
                      </label>
                    </li>
                  ))}
              </ul>
              {definition.footer ? (
                <div className="gap-field pt-field mt-2 flex items-center justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      onChange(undefined);
                      setOpen(false);
                    }}
                  >
                    {labels.clearAll}
                  </Button>
                  <Button size="sm" type="button" onClick={() => setOpen(false)}>
                    {labels.apply}
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="p-inline">
              <FilterField
                definition={definition}
                value={value}
                labels={labels}
                onChange={onChange}
              />
            </div>
          )}
        </PopoverContent>
      </Popover>
      {active ? (
        <button
          type="button"
          aria-label={formatRemove(definition.label, text)}
          className="hover:bg-surface focus-visible:ring-ring me-2 flex size-6 items-center justify-center rounded-sm outline-none focus-visible:ring-2"
          onClick={() => onChange(undefined)}
        >
          <CloseIcon className="size-3.5" />
        </button>
      ) : null}
    </span>
  );
}

export { FilterBarChip };
export type { FilterBarChipLabels, FilterBarChipProps };
