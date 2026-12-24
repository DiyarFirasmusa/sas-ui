import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { FilterMultiDropdown } from '@/components/ui/filter-multi-dropdown';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { FilterDefinition } from '@/lib/filter-state';

interface FilterFieldLabels {
  any: string;
  yes: string;
  no: string;
  min: string;
  max: string;
  from: string;
  to: string;
}

interface FilterFieldProps {
  definition: FilterDefinition;
  /** The draft value as the user has edited it so far; any shape, it is checked here. */
  value: unknown;
  onChange: (value: unknown) => void;
  labels: FilterFieldLabels;
}

const labelClasses = 'text-label text-text-secondary';

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function asRange(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : {};
}

function rangeText(value: unknown): string {
  return typeof value === 'number' || typeof value === 'string' ? String(value) : '';
}

/** Two native inputs under one group label, used for number and date ranges. */
function RangeField({
  definition,
  value,
  onChange,
  type,
  startKey,
  endKey,
  startLabel,
  endLabel,
  picker = false,
}: {
  picker?: boolean;
  definition: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  type: 'number' | 'date';
  startKey: 'min' | 'from';
  endKey: 'max' | 'to';
  startLabel: string;
  endLabel: string;
}) {
  const range = asRange(value);
  const update = (key: string, next: string) => {
    onChange({ ...range, [key]: next });
  };
  const limits =
    definition.type === 'number-range' ? { min: definition.min, max: definition.max } : {};
  return (
    <fieldset data-slot="filter-range" className="gap-field flex min-w-0 flex-col">
      <legend className={picker ? 'sr-only' : labelClasses}>{definition.label}</legend>
      <div className="gap-field grid grid-cols-2">
        {[
          { key: startKey, label: startLabel },
          { key: endKey, label: endLabel },
        ].map((side) => (
          <Field key={side.key} label={side.label}>
            {picker ? (
              <DatePicker
                captionLayout="dropdowns"
                dateStyle="numeric"
                value={rangeText(range[side.key]) || null}
                onValueChange={(next) => update(side.key, next ?? '')}
              />
            ) : (
              <Input
                kind="latin"
                type={type}
                inputMode={type === 'number' ? 'decimal' : undefined}
                {...limits}
                value={rangeText(range[side.key])}
                onChange={(event) => update(side.key, event.target.value)}
              />
            )}
          </Field>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * One control for one filter definition. Dates and numbers are native inputs
 * (always left-to-right, Latin digits for the value) so the bar works without
 * a calendar component; swap them for your own date picker if you have one.
 */
function FilterField({ definition, value, onChange, labels }: FilterFieldProps) {
  switch (definition.type) {
    case 'text':
      return (
        <Field label={definition.label}>
          <Input
            value={asString(value)}
            placeholder={definition.placeholder}
            inputMode={definition.inputMode}
            onChange={(event) => onChange(event.target.value)}
          />
        </Field>
      );
    case 'select':
    case 'boolean': {
      if (definition.type === 'boolean' && definition.display === 'checkbox') {
        return (
          <label className="gap-field text-body flex min-h-5 cursor-pointer items-center">
            <Checkbox
              checked={value === true}
              onCheckedChange={(checked) => onChange(checked ? true : undefined)}
            />
            {definition.label}
          </label>
        );
      }
      const options =
        definition.type === 'select'
          ? [{ value: '', label: labels.any }, ...definition.options]
          : [
              { value: '', label: labels.any },
              { value: 'true', label: labels.yes },
              { value: 'false', label: labels.no },
            ];
      const current =
        definition.type === 'boolean' && typeof value === 'boolean'
          ? String(value)
          : asString(value);
      return (
        <div className="gap-field flex min-w-0 flex-col">
          <span aria-hidden="true" className={labelClasses}>
            {definition.label}
          </span>
          <Select
            aria-label={definition.label}
            value={current}
            options={options}
            onValueChange={(next) => {
              if (definition.type === 'boolean') {
                onChange(next === 'true' ? true : next === 'false' ? false : undefined);
              } else {
                onChange(next ?? '');
              }
            }}
          />
        </div>
      );
    }
    case 'multi-select': {
      const selected = asStringList(value);
      if (definition.display === 'dropdown') {
        return (
          <div className="gap-field flex min-w-0 flex-col">
            <span aria-hidden="true" className={labelClasses}>
              {definition.label}
            </span>
            <FilterMultiDropdown
              label={definition.label}
              options={definition.options}
              selected={selected}
              searchable={definition.searchable}
              placeholder={labels.any}
              onChange={(next) => onChange(next)}
            />
          </div>
        );
      }
      return (
        <fieldset data-slot="filter-multi-select" className="gap-field flex min-w-0 flex-col">
          <legend className={labelClasses}>{definition.label}</legend>
          <div className="flex max-h-40 flex-col overflow-y-auto">
            {definition.options.map((option) => (
              <label
                key={option.value}
                className="gap-field px-field text-b1 hover:bg-hover-row flex min-h-11 cursor-pointer items-center rounded-md sm:min-h-9"
              >
                <input
                  type="checkbox"
                  className="accent-primary size-4 shrink-0 cursor-pointer"
                  checked={selected.includes(option.value)}
                  onChange={(event) =>
                    onChange(
                      event.target.checked
                        ? [...selected, option.value]
                        : selected.filter((item) => item !== option.value),
                    )
                  }
                />
                <span className="min-w-0 truncate">{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    case 'date':
      if (definition.picker) {
        return (
          <Field label={definition.label}>
            <DatePicker
              captionLayout="dropdowns"
              dateStyle="numeric"
              value={asString(value) || null}
              onValueChange={(next) => onChange(next ?? '')}
            />
          </Field>
        );
      }
      return (
        <Field label={definition.label}>
          <Input
            kind="latin"
            type="date"
            value={asString(value)}
            onChange={(event) => onChange(event.target.value)}
          />
        </Field>
      );
    case 'number-range':
      return (
        <RangeField
          definition={definition}
          value={value}
          onChange={onChange}
          type="number"
          startKey="min"
          endKey="max"
          startLabel={labels.min}
          endLabel={labels.max}
        />
      );
    case 'date-range':
      return (
        <RangeField
          definition={definition}
          value={value}
          onChange={onChange}
          type="date"
          startKey="from"
          endKey="to"
          picker={definition.picker}
          startLabel={definition.startLabel ?? labels.from}
          endLabel={definition.endLabel ?? labels.to}
        />
      );
  }
}

export { FilterField };
export type { FilterFieldLabels, FilterFieldProps };
