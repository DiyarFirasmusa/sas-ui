import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDownIcon } from '@/components/ui/icons';
import { controlClasses } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { FilterOption } from '@/lib/filter-state';
import { cn } from '@/lib/utils';

interface FilterMultiDropdownProps {
  label: string;
  options: readonly FilterOption[];
  selected: readonly string[];
  onChange: (value: string[]) => void;
  placeholder: string;
}

/** A select-like control whose popup is a checkbox list, for a multi-select inside a panel. */
function FilterMultiDropdown({
  label,
  options,
  selected,
  onChange,
  placeholder,
}: FilterMultiDropdownProps) {
  const text = selected
    .map((value) => options.find((option) => option.value === value)?.label)
    .filter((name) => name !== undefined)
    .join('، ');
  return (
    <Popover>
      <PopoverTrigger
        data-slot="filter-multi-dropdown"
        aria-label={label}
        className={cn(
          controlClasses,
          'data-[popup-open]:border-primary-highlight cursor-pointer justify-between',
        )}
      >
        <span className={cn('min-w-0 truncate', text === '' && 'text-text-placeholder')} dir="auto">
          {text === '' ? placeholder : text}
        </span>
        <ChevronDownIcon className="text-text-secondary size-5 shrink-0" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={label}
        className="w-(--anchor-width) rounded-lg p-2"
      >
        <ul className="flex max-h-60 flex-col overflow-y-auto" aria-label={label}>
          {options.map((option) => (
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
                {option.label}
              </label>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export { FilterMultiDropdown };
export type { FilterMultiDropdownProps };
