import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from '@/components/ui/icons';
import { controlClasses } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

type SearchSelectLabelKey =
  | 'select'
  | 'search'
  | 'loading'
  | 'noResults'
  | 'typeToSearch'
  | 'required'
  | 'clear';

const messages: Messages<SearchSelectLabelKey> = {
  en: {
    select: 'Select',
    search: 'Search',
    loading: 'Loading...',
    noResults: 'No results',
    typeToSearch: 'Type to search',
    required: 'Required',
    clear: 'Clear selection',
  },
  ar: {
    select: 'اختر',
    search: 'بحث',
    loading: 'جارٍ التحميل...',
    noResults: 'لا توجد نتائج',
    typeToSearch: 'اكتب للبحث',
    required: 'مطلوب',
    clear: 'إلغاء التحديد',
  },
};

interface SearchSelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface SearchSelectProps {
  /** The picked value; `''` for none. */
  value: string;
  onChange: (value: string) => void;
  options: readonly SearchSelectOption[];
  id?: string;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  /** Accessible name of the list, usually the field label. */
  'aria-label'?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Announced through the description, as a button cannot take `aria-required`. */
  required?: boolean;
  /** Shows a clear button while a value is picked; Backspace or Delete clears too. */
  clearable?: boolean;
  triggerIcon?: 'chevron' | 'search';
  className?: string;
  /** Default: shown for server search or more than seven options. */
  searchable?: boolean;
  /** Label of the value when the options no longer (or do not yet) include it. */
  selectedLabel?: string;
  /** With `onQueryChange`, the caller filters: pass the matching `options` back. */
  query?: string;
  onQueryChange?: (query: string) => void;
  onSearchChange?: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
  isLoading?: boolean;
  /** Options revealed per scroll step when the source has no pages of its own. */
  pageSize?: number;
  hasMore?: boolean;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  /** Multi-select: the list stays open and `onChange` reports the clicked value. */
  selectedValues?: readonly string[];
  labels?: Partial<Record<SearchSelectLabelKey, string>>;
}

const DEFAULT_PAGE_SIZE = 20;
const LOAD_MORE_THRESHOLD_PX = 80;
const CLEAR_KEYS = new Set(['Backspace', 'Delete']);
const statusClasses = 'px-inline py-6 text-center text-b2 text-text-secondary';

/** A button that opens a searchable list: single or multi, client or server search, paged. */
function SearchSelect({
  value,
  onChange,
  options,
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
  'aria-label': ariaLabel,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  disabled,
  invalid,
  required,
  clearable = false,
  triggerIcon = 'chevron',
  className,
  searchable,
  selectedLabel,
  query: controlledQuery,
  onQueryChange,
  onSearchChange,
  onOpenChange,
  isLoading,
  pageSize = DEFAULT_PAGE_SIZE,
  hasMore,
  onLoadMore,
  isLoadingMore,
  selectedValues,
  labels: labelOverrides,
}: SearchSelectProps) {
  const labels = useLabels(messages, labelOverrides);
  const requiredId = useId();
  const describedBy =
    [ariaDescribedBy, required ? requiredId : null].filter(Boolean).join(' ') || undefined;
  const [open, setOpen] = useState(false);
  const [internalQuery, setInternalQuery] = useState('');
  const [picked, setPicked] = useState<SearchSelectOption | null>(null);
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isControlled = onQueryChange !== undefined;
  const query = isControlled ? (controlledQuery ?? '') : internalQuery;

  const updateQuery = (next: string) => {
    setVisibleCount(pageSize);
    if (isControlled) {
      onQueryChange?.(next);
    } else {
      setInternalQuery(next);
    }
    onSearchChange?.(next);
  };

  const isMultiple = selectedValues !== undefined;
  const showSearch = searchable ?? (isControlled || options.length > 7);
  const selected =
    options.find((option) => option.value === value) ??
    (picked !== null && picked.value === value ? picked : undefined);
  const triggerLabel =
    isMultiple && value && selectedLabel
      ? selectedLabel
      : (selected?.label ?? (value ? selectedLabel : undefined));
  const filtered =
    !isControlled && showSearch && query
      ? options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()))
      : options;
  const serverPaged = onLoadMore !== undefined;
  const shown = serverPaged ? filtered : filtered.slice(0, visibleCount);
  const canLoadMore = serverPaged ? hasMore === true : filtered.length > visibleCount;
  const canClear = clearable && !disabled && value !== '';

  const loadMore = () => {
    if (isLoadingMore) {
      return;
    }
    if (serverPaged) {
      onLoadMore();
    } else {
      setVisibleCount((count) => count + pageSize);
    }
  };

  useEffect(() => {
    const list = listRef.current;
    if (
      open &&
      canLoadMore &&
      !isLoadingMore &&
      list !== null &&
      list.scrollHeight > 0 &&
      list.scrollHeight <= list.clientHeight
    ) {
      if (serverPaged) {
        onLoadMore();
      } else {
        setVisibleCount((count) => count + pageSize);
      }
    }
  }, [open, canLoadMore, isLoadingMore, shown.length, serverPaged, onLoadMore, pageSize]);

  const clear = () => {
    setPicked(null);
    onChange('');
  };

  const trigger = (
    <PopoverTrigger
      ref={triggerRef}
      id={id}
      type="button"
      data-slot="search-select"
      data-placeholder={triggerLabel ? undefined : ''}
      disabled={disabled}
      data-disabled={disabled ? '' : undefined}
      aria-describedby={describedBy}
      aria-labelledby={ariaLabelledBy}
      aria-invalid={invalid || undefined}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        if (canClear && CLEAR_KEYS.has(event.key)) {
          event.preventDefault();
          clear();
        }
      }}
      className={cn(
        controlClasses,
        'cursor-pointer justify-between',
        clearable ? 'w-full' : className,
      )}
    >
      <span
        className={cn(
          'min-w-0 flex-1 truncate text-start',
          !triggerLabel && 'text-text-placeholder',
        )}
        title={triggerLabel}
      >
        {triggerLabel ?? placeholder ?? labels.select}
      </span>
      {canClear ? <span aria-hidden className="w-7 shrink-0" /> : null}
      {triggerIcon === 'search' ? (
        <SearchIcon className="text-text-secondary size-5 shrink-0" />
      ) : (
        <ChevronDownIcon className="text-text-secondary size-5 shrink-0" />
      )}
    </PopoverTrigger>
  );

  return (
    <Popover
      modal={false}
      open={open}
      onOpenChange={(next: boolean) => {
        setOpen(next);
        if (next) {
          setVisibleCount(pageSize);
        }
        onOpenChange?.(next);
        if (!next && !isControlled && internalQuery !== '') {
          updateQuery('');
        }
      }}
    >
      {clearable ? (
        <div data-slot="search-select-clearable" className={cn('relative w-full', className)}>
          {trigger}
          {canClear ? (
            <button
              type="button"
              aria-label={labels.clear}
              title={labels.clear}
              className="text-text-secondary hover:bg-hover-row hover:text-text-primary focus-visible:bg-hover-row absolute end-10 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md outline-none [&_svg]:size-4"
              onClick={() => {
                clear();
                triggerRef.current?.focus();
              }}
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
      ) : (
        trigger
      )}
      {required ? (
        <span id={requiredId} hidden>
          {labels.required}
        </span>
      ) : null}

      <PopoverContent
        positionMethod="fixed"
        sideOffset={4}
        align="start"
        positionerClassName="w-(--anchor-width)"
        className="flex w-full min-w-48 flex-col p-0"
      >
        {showSearch ? (
          <div className="gap-field border-stroke px-inline flex items-center border-b py-2">
            <SearchIcon className="text-text-secondary size-5 shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder={searchPlaceholder ?? labels.search}
              aria-label={searchPlaceholder ?? labels.search}
              className="text-body text-text-primary placeholder:text-text-placeholder h-7 min-w-0 flex-1 bg-transparent outline-none"
            />
          </div>
        ) : null}
        <div
          ref={listRef}
          data-slot="search-select-list"
          className="max-h-64 overflow-y-auto p-1"
          onScroll={(event) => {
            const list = event.currentTarget;
            if (
              canLoadMore &&
              list.scrollHeight - list.scrollTop - list.clientHeight < LOAD_MORE_THRESHOLD_PX
            ) {
              loadMore();
            }
          }}
        >
          {isLoading ? (
            <p role="status" className={statusClasses}>
              {labels.loading}
            </p>
          ) : filtered.length === 0 ? (
            <p role="status" className={statusClasses}>
              {emptyMessage ??
                (isControlled && query.trim() === '' ? labels.typeToSearch : labels.noResults)}
            </p>
          ) : (
            <div
              role="listbox"
              aria-label={ariaLabel}
              aria-multiselectable={isMultiple || undefined}
            >
              {shown.map((option) => {
                const isSelected = isMultiple
                  ? selectedValues.includes(option.value)
                  : option.value === value;
                return (
                  <button
                    key={option.value || '__empty'}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    title={
                      option.description ? `${option.label} · ${option.description}` : option.label
                    }
                    onClick={() => {
                      onChange(option.value);
                      if (isMultiple) {
                        return;
                      }
                      setPicked(option);
                      setOpen(false);
                      onOpenChange?.(false);
                      updateQuery('');
                    }}
                    className={cn(
                      'flex min-h-10 w-full items-center gap-field rounded-md px-inline py-2 text-start text-b2 text-text-primary outline-none hover:bg-hover-row focus-visible:bg-hover-row disabled:pointer-events-none disabled:opacity-60',
                      isSelected && 'bg-primary-light hover:bg-primary-light',
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{option.label}</span>
                      {option.description ? (
                        <span className="text-caption text-text-secondary block truncate">
                          {option.description}
                        </span>
                      ) : null}
                    </span>
                    {isSelected ? <CheckIcon aria-hidden className="size-4 shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
          )}
          {isLoadingMore ? (
            <p role="status" className={statusClasses}>
              {labels.loading}
            </p>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { SearchSelect };
export type { SearchSelectProps, SearchSelectOption };
