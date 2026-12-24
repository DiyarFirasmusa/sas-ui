import { Select as SelectPrimitive } from '@base-ui/react/select';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FilterField } from '@/components/ui/filter-bar-fields';
import { filterBarMessages } from '@/components/ui/filter-bar-messages';
import { ChevronDownIcon, CloseIcon, SearchIcon } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SelectContent, SelectEmpty, SelectItem, SelectRoot } from '@/components/ui/select-parts';
import { formatCalendarDate, formatCalendarDateRange } from '@/lib/calendar-systems';
import {
  getFilterChips,
  isDateRange,
  isFilterActive,
  sanitizeFilterValue,
  type FilterDefinition,
} from '@/lib/filter-state';
import { fillTemplate } from '@/lib/format-message';
import { useLabels, useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';

type Labels = Record<keyof (typeof filterBarMessages)['en'], string>;
type FilterBarChipLabels = Partial<Labels>;
type Definition<Type extends FilterDefinition['type']> = Extract<FilterDefinition, { type: Type }>;

interface FilterBarChipProps {
  definition: FilterDefinition;
  value: unknown;
  onChange: (value?: unknown) => void;
  labels?: FilterBarChipLabels;
  defaultOpen?: boolean;
  /** Fetch the options here when they are only needed once the list opens. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const chipBase =
  'inline-flex h-control-input max-w-full items-center rounded-md border text-body-sm transition-colors motion-reduce:transition-none';
const chipIdle = 'border-stroke bg-surface text-text-primary hover:bg-hover-row';
const chipActive = 'border-primary-highlight bg-primary-light text-primary-text';
const chipDisabled = 'pointer-events-none border-stroke bg-disabled-container text-text-inactive';
const triggerClasses =
  'flex h-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md ps-inline pe-2 outline-none focus-visible:ring-2 focus-visible:ring-ring';

interface ChipFrameProps {
  active: boolean;
  disabled?: boolean;
  removeLabel: string;
  onRemove: () => void;
  className?: string;
  children: ReactNode;
}

function ChipFrame({
  active,
  disabled,
  removeLabel,
  onRemove,
  className,
  children,
}: ChipFrameProps) {
  return (
    <span
      data-slot="filter-dropdown-chip"
      data-active={active ? '' : undefined}
      className={cn(chipBase, disabled ? chipDisabled : active ? chipActive : chipIdle, className)}
    >
      {children}
      {active && !disabled ? (
        <button
          type="button"
          aria-label={removeLabel}
          className="hover:bg-surface focus-visible:ring-ring me-2 flex size-6 shrink-0 items-center justify-center rounded-sm outline-none focus-visible:ring-2"
          onClick={onRemove}
        >
          <CloseIcon className="size-3.5" />
        </button>
      ) : null}
    </span>
  );
}

function useChipText(definition: FilterDefinition, value: unknown, labels: Labels) {
  const { locale } = useLocale();
  if (!isFilterActive(definition, value)) {
    return labels.any;
  }
  const clean = sanitizeFilterValue(definition, value);
  if (definition.type === 'date') {
    return formatCalendarDate(String(clean), 'gregory', { locale, dateStyle: 'numeric' });
  }
  if (definition.type === 'date-range') {
    const { from, to } = isDateRange(clean) ? clean : {};
    const preset = definition.presets?.find((item) => item.from === from && item.to === to);
    if (preset) {
      return preset.label;
    }
    if (from && to) {
      return formatCalendarDateRange(from, to, 'gregory', { locale, dateStyle: 'numeric' });
    }
    return fillTemplate(from ? labels.chipFrom : labels.chipUpTo, {
      value: formatCalendarDate(from ?? to ?? '', 'gregory', { locale, dateStyle: 'numeric' }),
    });
  }
  const [first, ...rest] = getFilterChips(
    [definition],
    { [definition.key]: value },
    {
      yes: labels.yes,
      no: labels.no,
      from: labels.chipFrom,
      upTo: labels.chipUpTo,
      between: labels.chipBetween,
    },
  );
  const text = first?.text ?? '';
  return rest.length > 0 ? `${text} (+${rest.length})` : text;
}

type ChipProps<Type extends FilterDefinition['type']> = Omit<
  FilterBarChipProps,
  'definition' | 'labels'
> & { definition: Definition<Type>; labels: Labels };

/** Yes or no: a pill that stays pressed, or a tile with a checkbox. */
function ToggleChip({ definition, value, onChange, className }: ChipProps<'boolean'>) {
  const active = value === true;
  const { label, count, disabled } = definition;
  const content = (
    <>
      {label}
      {count === undefined ? null : (
        <span className="text-caption rounded-pill bg-hover-row text-text-primary px-1.5 tabular-nums">
          {count}
        </span>
      )}
    </>
  );
  const tone = disabled ? chipDisabled : active ? chipActive : chipIdle;
  if (definition.display === 'checkbox') {
    return (
      <label
        data-slot="filter-toggle-chip"
        className={cn(chipBase, tone, 'gap-field cursor-pointer px-3 whitespace-nowrap', className)}
      >
        <Checkbox
          checked={active}
          disabled={disabled}
          onCheckedChange={(checked) => onChange(checked ? true : undefined)}
        />
        {content}
      </label>
    );
  }
  return (
    <button
      type="button"
      data-slot="filter-toggle-chip"
      aria-pressed={active}
      disabled={disabled}
      className={cn(
        chipBase,
        tone,
        'rounded-pill gap-field focus-visible:ring-ring px-3 whitespace-nowrap outline-none focus-visible:ring-2',
        className,
      )}
      onClick={() => onChange(active ? undefined : true)}
    >
      {content}
    </button>
  );
}

/** One choice of a list: a combobox, so arrow keys and typing the first letters work. */
function SelectChip({
  definition,
  value,
  onChange,
  labels,
  defaultOpen,
  onOpenChange,
  className,
}: ChipProps<'select'>) {
  const { label, options, required, disabled, loading } = definition;
  const selected = options.find((option) => option.value === value);
  const active = isFilterActive(definition, value);
  const emptyText = definition.anyLabel ?? labels.any;
  const text = selected?.label ?? (active ? '…' : emptyText);
  return (
    <ChipFrame
      active={active}
      disabled={disabled}
      removeLabel={fillTemplate(labels.removeChip, { label, text })}
      onRemove={() => onChange(undefined)}
      className={className}
    >
      <SelectRoot<string | null>
        value={active || required ? String(value) : null}
        disabled={disabled}
        defaultOpen={defaultOpen}
        onOpenChange={(open) => onOpenChange?.(open)}
        onValueChange={(next) => onChange(next ?? undefined)}
      >
        <SelectPrimitive.Trigger aria-label={label} className={triggerClasses}>
          <span className="text-text-secondary shrink-0">{label}:</span>
          <span className="max-w-40 truncate" dir="auto" title={text}>
            {text}
          </span>
          {active ? null : <ChevronDownIcon className="size-4 shrink-0" />}
        </SelectPrimitive.Trigger>
        <SelectContent alignItemWithTrigger={false} className="min-w-52">
          {required ? null : <SelectItem value={null}>{emptyText}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
          {options.length > 0 ? null : (
            <SelectEmpty>{loading ? labels.loadingOptions : undefined}</SelectEmpty>
          )}
        </SelectContent>
      </SelectRoot>
    </ChipFrame>
  );
}

interface MenuFooterProps {
  labels: Labels;
  onClear: () => void;
  onApply: () => void;
}

function MenuFooter({ labels, onClear, onApply }: MenuFooterProps) {
  return (
    <div className="gap-field pt-field mt-2 flex items-center justify-end">
      <Button size="sm" variant="ghost" type="button" onClick={onClear}>
        {labels.clear}
      </Button>
      <Button size="sm" type="button" onClick={onApply}>
        {labels.apply}
      </Button>
    </div>
  );
}

function MultiSelectMenu({
  definition,
  value,
  onChange,
  labels,
  onClose,
}: ChipProps<'multi-select'> & { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(value);
  const { staged = false } = definition;
  const current = staged ? draft : value;
  const change = staged ? setDraft : onChange;
  const selected: unknown[] = Array.isArray(current) ? current : [];
  return (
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
      <ul className="flex max-h-72 flex-col overflow-y-auto" aria-label={definition.label}>
        {definition.options
          .filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()))
          .map((option) => (
            <li key={option.value}>
              <label className="text-body hover:bg-hover-row flex h-10 cursor-pointer items-center gap-2 rounded-md px-3">
                <Checkbox
                  checked={selected.includes(option.value)}
                  onCheckedChange={(checked) => {
                    const next = checked
                      ? [...selected, option.value]
                      : selected.filter((item) => item !== option.value);
                    change(next.length > 0 ? next : undefined);
                  }}
                />
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {option.count === undefined ? null : (
                  <span className="text-text-muted text-caption tabular-nums">{option.count}</span>
                )}
              </label>
            </li>
          ))}
      </ul>
      {definition.footer || staged ? (
        <MenuFooter
          labels={labels}
          onApply={() => {
            if (staged) {
              onChange(draft);
            }
            onClose();
          }}
          onClear={() => {
            onChange(undefined);
            onClose();
          }}
        />
      ) : null}
    </>
  );
}

const presetClasses =
  'text-body hover:bg-hover-row focus-visible:ring-ring aria-pressed:bg-primary-light aria-pressed:text-primary-text flex h-10 w-full items-center rounded-md px-3 text-start outline-none focus-visible:ring-2';

function FieldMenu({
  definition,
  value,
  onChange,
  labels,
  onClose,
}: Pick<FilterBarChipProps, 'definition' | 'value' | 'onChange'> & {
  labels: Labels;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const [isCustom, setIsCustom] = useState(false);
  const dates = definition.type === 'date-range' ? definition : undefined;
  const { presets = [], staged = false } = dates ?? {};
  const footer = staged || dates?.footer === true;
  const current = staged ? draft : value;
  const range = isDateRange(current) ? current : {};
  const isPreset = presets.some(({ from, to }) => from === range.from && to === range.to);
  const showsCustom = isCustom || (!isPreset && isFilterActive(definition, current));
  const choose = (next?: unknown) => {
    onChange(next);
    onClose();
  };
  return (
    <>
      {presets.length > 0 ? (
        <ul className="border-stroke mb-2 flex flex-col border-b pb-2">
          {presets.map(({ label, from, to }) => (
            <li key={label}>
              <button
                type="button"
                aria-pressed={!showsCustom && from === range.from && to === range.to}
                className={presetClasses}
                onClick={() => {
                  if (staged) {
                    setIsCustom(false);
                    setDraft({ from, to });
                  } else {
                    choose({ from, to });
                  }
                }}
              >
                {label}
              </button>
            </li>
          ))}
          {staged ? (
            <li>
              <button
                type="button"
                aria-pressed={showsCustom}
                className={presetClasses}
                onClick={() => setIsCustom(true)}
              >
                {labels.custom}
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
      <div className="p-inline">
        <FilterField
          definition={definition}
          value={footer ? draft : value}
          labels={labels}
          onChange={(next) => {
            setIsCustom(staged);
            (footer ? setDraft : onChange)(next);
          }}
        />
      </div>
      {footer ? (
        <MenuFooter
          labels={labels}
          onApply={() => choose(sanitizeFilterValue(definition, draft))}
          onClear={() => choose(undefined)}
        />
      ) : null}
    </>
  );
}

/** Everything that needs more than one choice: a menu of checkboxes, text, numbers or dates. */
function MenuChip({
  definition,
  value,
  onChange,
  labels,
  defaultOpen = false,
  onOpenChange,
  className,
}: Omit<FilterBarChipProps, 'labels'> & { labels: Labels }) {
  const [open, setOpen] = useState(defaultOpen);
  const { label, disabled } = definition;
  const active = isFilterActive(definition, value);
  const text = useChipText(definition, value, labels);
  const extra = Array.isArray(value) && active ? value.length - 1 : 0;
  return (
    <ChipFrame
      active={active}
      disabled={disabled}
      removeLabel={fillTemplate(labels.removeChip, { label, text })}
      onRemove={() => onChange(undefined)}
      className={className}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange?.(next);
        }}
      >
        <PopoverTrigger
          aria-label={`${label}: ${text}`}
          disabled={disabled}
          className={triggerClasses}
        >
          <span className="text-text-secondary shrink-0">{label}:</span>
          <span className="max-w-52 truncate" dir="auto">
            {extra > 0 ? text.slice(0, text.lastIndexOf(' (+')) : text}
          </span>
          {extra > 0 ? (
            <span className="bg-primary text-primary-foreground text-caption rounded-pill px-1.5">
              +{extra}
            </span>
          ) : null}
          {active ? null : <ChevronDownIcon className="size-4 shrink-0" />}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={label}
          className={cn(
            'shadow-xlarge rounded-lg p-2',
            definition.type === 'date-range' ? 'w-[min(22rem,calc(100vw-2rem))]' : 'w-70',
          )}
        >
          {definition.type === 'multi-select' ? (
            <MultiSelectMenu
              definition={definition}
              value={value}
              onChange={onChange}
              labels={labels}
              onClose={() => setOpen(false)}
            />
          ) : (
            <FieldMenu
              definition={definition}
              value={value}
              onChange={onChange}
              labels={labels}
              onClose={() => setOpen(false)}
            />
          )}
        </PopoverContent>
      </Popover>
    </ChipFrame>
  );
}

/**
 * One filter of a single-row bar, applied as soon as it changes: a toggle for a
 * boolean, a list for one choice, a menu for everything else. `FilterBar` uses
 * it for `inlineFilters`; use it alone beside your own controls.
 */
function FilterBarChip({ definition, labels: overrides, ...props }: FilterBarChipProps) {
  const labels = useLabels(filterBarMessages, overrides);
  if (definition.type === 'boolean') {
    return <ToggleChip definition={definition} labels={labels} {...props} />;
  }
  if (definition.type === 'select') {
    return <SelectChip definition={definition} labels={labels} {...props} />;
  }
  return <MenuChip definition={definition} labels={labels} {...props} />;
}

export { FilterBarChip };
export type { FilterBarChipLabels, FilterBarChipProps };
