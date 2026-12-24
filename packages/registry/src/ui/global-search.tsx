import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { SearchIcon } from '@/components/ui/icons';
import { Input, optionClasses } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'search' | 'placeholder' | 'results' | 'loading' | 'empty' | 'error'> = {
  en: {
    search: 'Search',
    placeholder: 'Search…',
    results: 'Search results',
    loading: 'Searching…',
    empty: 'No results found.',
    error: 'The search failed. Try again.',
  },
  ar: {
    search: 'بحث',
    placeholder: 'ابحث…',
    results: 'نتائج البحث',
    loading: 'جارٍ البحث…',
    empty: 'لا توجد نتائج.',
    error: 'تعذّر البحث. حاول مرة أخرى.',
  },
};

interface GlobalSearchOption {
  id: string;
  title: string;
  /** Second line, such as a code or a department. */
  subtitle?: string | null;
  /** Small icon in front of the title. */
  icon?: ReactNode;
  /** Content at the end of the row, such as a status badge. */
  trailing?: ReactNode;
}

interface GlobalSearchSection<TOption extends GlobalSearchOption = GlobalSearchOption> {
  id: string;
  label: string;
  icon?: ReactNode;
  options: readonly TOption[];
}

interface GlobalSearchProps<TOption extends GlobalSearchOption = GlobalSearchOption> {
  value: string;
  onValueChange: (value: string) => void;
  /** Results in groups, in the order the arrow keys follow. The app searches; nothing is filtered here. */
  sections: readonly GlobalSearchSection<TOption>[];
  /** Opens a result. The list is closed and the box is cleared right after. */
  onSelect: (option: TOption) => void;
  /** Says "Searching…" while there is no result yet. */
  loading?: boolean;
  /** Says that the search failed when there is no result. */
  error?: boolean;
  /** Characters needed before the list opens. */
  minLength?: number;
  labels?: Partial<Record<keyof (typeof messages)['en'], string>>;
  className?: string;
}

const isApple = () => /mac|iphone|ipad|ipod/i.test(globalThis.navigator?.platform ?? '');
const never = () => () => {};

/**
 * Search box of the top bar with the results of the whole system under it, in
 * groups. ⌘K / Ctrl+K moves the focus here, the arrow keys walk through the
 * results, Enter opens one (the first when none is marked), Escape closes the
 * list and then clears the box.
 */
function GlobalSearch<TOption extends GlobalSearchOption = GlobalSearchOption>({
  value,
  onValueChange,
  sections,
  onSelect,
  loading = false,
  error = false,
  minLength = 2,
  labels: overrides,
  className,
}: GlobalSearchProps<TOption>) {
  const labels = useLabels(messages, overrides);
  const listboxId = useId();
  const apple = useSyncExternalStore(never, isApple, () => false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState(-1);

  const options = sections.flatMap((section) => section.options);
  const expanded = open && value.trim().length >= minLength;
  const activeIndex = marked < options.length ? marked : -1;
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  useEffect(() => {
    const focusOnShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener('keydown', focusOnShortcut);
    return () => document.removeEventListener('keydown', focusOnShortcut);
  }, []);

  useEffect(() => {
    listRef.current?.querySelector('[data-highlighted]')?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex]);

  const close = () => {
    setOpen(false);
    setMarked(-1);
  };

  const select = (option: TOption) => {
    close();
    onSelect(option);
    onValueChange('');
    inputRef.current?.blur();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (options.length > 0) {
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const from = activeIndex === -1 && step === -1 ? 0 : activeIndex;
        setMarked((from + step + options.length) % options.length);
      }
    } else if (event.key === 'Enter') {
      const option = options[Math.max(activeIndex, 0)];
      if (expanded && option) {
        event.preventDefault();
        select(option);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (expanded) {
        close();
      } else {
        onValueChange('');
      }
    }
  };

  return (
    <div data-slot="global-search" className={cn('relative min-w-0 flex-1', className)}>
      <SearchIcon className="text-text-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
      <Input
        ref={inputRef}
        role="combobox"
        aria-label={labels.search}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded && options.length > 0 ? listboxId : undefined}
        aria-activedescendant={expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={labels.placeholder}
        value={value}
        onChange={(event) => {
          onValueChange(event.target.value);
          setOpen(true);
          setMarked(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={close}
        onKeyDown={onKeyDown}
        className="bg-background text-b2 border-transparent ps-10 pe-16"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 flex -translate-y-1/2"
      >
        <Kbd>{apple ? '⌘K' : 'Ctrl K'}</Kbd>
      </span>
      {expanded ? (
        <div
          data-slot="global-search-popup"
          className="border-stroke bg-popover text-popover-foreground shadow-large absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-lg border"
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.length > 0 ? (
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={labels.results}
              className="max-h-72 overflow-y-auto p-1"
            >
              {sections.map((section) =>
                section.options.length > 0 ? (
                  <div key={section.id} role="group" aria-labelledby={`${listboxId}-${section.id}`}>
                    <div
                      id={`${listboxId}-${section.id}`}
                      className="gap-field text-b3 text-text-secondary flex items-center px-2 pt-2 pb-1 font-medium [&_svg]:size-4 [&_svg]:shrink-0"
                    >
                      {section.icon}
                      {section.label}
                    </div>
                    {section.options.map((option) => {
                      const index = options.indexOf(option);
                      const active = index === activeIndex;
                      return (
                        <div
                          key={option.id}
                          id={optionId(index)}
                          role="option"
                          aria-selected={active}
                          data-highlighted={active || undefined}
                          onMouseMove={() => setMarked(index)}
                          onClick={() => select(option)}
                          className={cn(
                            optionClasses,
                            'cursor-pointer pe-2 data-[highlighted]:bg-primary-light [&_svg]:size-4 [&_svg]:shrink-0',
                          )}
                        >
                          {option.icon ? (
                            <span aria-hidden="true" className="text-text-secondary">
                              {option.icon}
                            </span>
                          ) : null}
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span dir="auto" className="truncate">
                              {option.title}
                            </span>
                            {option.subtitle ? (
                              <span dir="auto" className="text-b3 text-text-secondary truncate">
                                {option.subtitle}
                              </span>
                            ) : null}
                          </span>
                          {option.trailing}
                        </div>
                      );
                    })}
                  </div>
                ) : null,
              )}
            </div>
          ) : (
            <p
              role="status"
              className={cn(
                'px-inline text-b2 text-text-secondary py-6 text-center',
                error && !loading && 'text-danger',
              )}
            >
              {loading ? labels.loading : error ? labels.error : labels.empty}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}

export { GlobalSearch };
export type { GlobalSearchOption, GlobalSearchProps, GlobalSearchSection };
