import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FilterBarChip } from '@/components/ui/filter-bar-chip';
import { FilterField } from '@/components/ui/filter-bar-fields';
import { filterBarMessages as messages } from '@/components/ui/filter-bar-messages';
import { CloseIcon, FilterIcon } from '@/components/ui/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SearchInput } from '@/components/ui/search-input';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  applyFilterValues,
  clearFilters,
  countActiveFilters,
  getFilterChips,
  getSearch,
  groupFilters,
  isFilterActive,
  removeChip,
  setSearch,
  type FilterDefinition,
  type FilterValues,
} from '@/lib/filter-state';
import { fillTemplate, formatCount } from '@/lib/format-message';
import { useLabels } from '@/lib/locale';
import { cn } from '@/lib/utils';

type FilterBarLabels = Partial<Record<keyof (typeof messages)['en'], string>>;

interface FilterBarProps {
  /** Metadata for the filters, usually fetched from the backend. */
  filters: readonly FilterDefinition[];
  /** Search text (under `searchKey`) and the active filters, keyed by `FilterDefinition.key`. */
  value: FilterValues;
  onChange: (value: FilterValues) => void;
  /** Where the search text lives in `value`. It is sent as a filter but never counted as one. Default `q`. */
  searchKey?: string;
  searchPlaceholder?: string;
  /** How long typing must pause before `onChange` fires with the new search text. */
  searchDelay?: number;
  /** No search box, for a bar that only filters. */
  hideSearch?: boolean;
  /** The filter metadata is still loading: the Filters button shows a spinner and does not open. */
  loading?: boolean;
  /** The filter metadata failed to load: the panel shows the error with `onRetry`. */
  error?: boolean;
  onRetry?: () => void;
  /**
   * Keys of the filters to show inline as chips in one row (search, chips, the all-filters
   * button, clear all) instead of the chips line below. Selecting in a chip applies at once.
   * A filter set in the all-filters form joins the row for as long as it is active.
   */
  inlineFilters?: readonly string[];
  /** Where the full filter form opens: a `popover` (default) or a 400px `drawer` from the end edge. */
  panel?: 'popover' | 'drawer';
  /** Opens the full filter form on first render, for static examples and screenshots. */
  defaultPanelOpen?: boolean;
  /** Key of an inline chip whose menu starts open, for static examples and screenshots. */
  defaultOpenChip?: string;
  /** Shows "Show {count} results" on the drawer's submit button, for the values `onDraftChange` last gave. */
  resultCount?: number;
  /** Called when the full form opens and on every edit in it, before anything is applied: fetch `resultCount` for it. */
  onDraftChange?: (draft: FilterValues) => void;
  /** Extra controls after the filters button (export, view switch…). */
  actions?: ReactNode;
  labels?: FilterBarLabels;
  className?: string;
}

/**
 * Search box, a "Filters" panel and the chips of what is applied. Edits in the
 * panel are applied together (so a list is not refetched per keystroke);
 * search is debounced. Everything is a plain `value` record that round-trips
 * through the URL with `serializeFilters` / `parseFilters`.
 */
function FilterBar({
  filters,
  value,
  onChange,
  searchKey = 'q',
  searchPlaceholder,
  searchDelay = 300,
  hideSearch = false,
  loading = false,
  error = false,
  onRetry,
  inlineFilters,
  panel = 'popover',
  defaultPanelOpen = false,
  defaultOpenChip,
  resultCount,
  onDraftChange,
  actions,
  labels: labelOverrides,
  className,
}: FilterBarProps) {
  const labels = useLabels(messages, labelOverrides);
  const external = getSearch(value, { searchKey });
  const [text, setText] = useState(external);
  const debounced = useDebouncedValue(text, searchDelay);
  const lastPushed = useRef(external);
  const latest = useRef({ value, onChange, onDraftChange });
  latest.current = { value, onChange, onDraftChange };
  const [open, setOpen] = useState(defaultPanelOpen);
  const [openChip, setOpenChip] = useState(defaultOpenChip);
  const [draft, setDraft] = useState<FilterValues>(() => ({ ...value }));
  const triggerRef = useRef<HTMLButtonElement>(null);
  const chipsRef = useRef<HTMLUListElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<number | null>(null);
  const lastChipCount = useRef(0);
  // Push the debounced text up, but only text the user typed: a value that
  // came from outside (clear all, back button) must not be sent back again.
  useEffect(() => {
    if (debounced !== lastPushed.current) {
      lastPushed.current = debounced;
      latest.current.onChange(setSearch(latest.current.value, debounced, { searchKey }));
    }
  }, [debounced, searchKey]);

  // Pull outside changes down into the box without clobbering what is being typed.
  useEffect(() => {
    if (external !== lastPushed.current) {
      lastPushed.current = external;
      setText(external);
    }
  }, [external]);

  useEffect(() => {
    if (open) {
      latest.current.onDraftChange?.(draft);
    }
  }, [open, draft]);

  const activeCount = countActiveFilters(filters, value);
  const chips = getFilterChips(filters, value, {
    yes: labels.yes,
    no: labels.no,
    from: labels.chipFrom,
    upTo: labels.chipUpTo,
    between: labels.chipBetween,
  });
  const groups = groupFilters(filters.filter((definition) => !definition.inlineOnly));

  useEffect(() => {
    if (pendingFocus.current === null) {
      return;
    }
    const buttons = chipsRef.current?.querySelectorAll<HTMLButtonElement>('button[data-chip]');
    const target =
      buttons && buttons.length > 0
        ? buttons[Math.min(pendingFocus.current, buttons.length - 1)]
        : null;
    (target ?? triggerRef.current)?.focus();
    pendingFocus.current = null;
  }, [chips.length]);

  function commitSearch(next: string) {
    lastPushed.current = next;
    setText(next);
    onChange(setSearch(value, next, { searchKey }));
  }

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft({ ...value });
    }
    setOpen(next);
  }

  const hasPanel = filters.length > 0 || loading || error;
  const inline = inlineFilters !== undefined;
  const inlineKeys = new Set(inlineFilters);
  const inlineDefinitions = inline
    ? [
        ...inlineFilters.flatMap((key) => filters.find((item) => item.key === key) ?? []),
        ...filters.filter(
          (item) =>
            !inlineKeys.has(item.key) &&
            (item.key === openChip || isFilterActive(item, value[item.key])),
        ),
      ]
    : [];
  // A chip that leaves the row must not take the keyboard focus with it.
  useEffect(() => {
    if (
      inlineDefinitions.length < lastChipCount.current &&
      document.activeElement === document.body
    ) {
      triggerRef.current?.focus();
    }
    lastChipCount.current = inlineDefinitions.length;
  }, [inlineDefinitions.length]);
  const triggerAriaLabel =
    activeCount > 0
      ? fillTemplate(labels.filtersWithCount, { count: formatCount(activeCount) })
      : undefined;
  const triggerContent = (
    <>
      {loading ? null : <FilterIcon />}
      {inline ? labels.allFilters : labels.filters}
      {activeCount > 0 && !inline ? (
        <Badge tone="solid" className="min-w-5 px-1.5 tabular-nums">
          {formatCount(activeCount)}
        </Badge>
      ) : null}
    </>
  );
  function submitPanel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onChange(applyFilterValues(filters, value, draft));
    setOpen(false);
  }
  const panelBody = error ? (
    <div role="alert" className="gap-field p-row text-b2 text-danger flex flex-col items-start">
      <p>{labels.loadError}</p>
      {onRetry ? (
        <Button size="sm" variant="outline" onClick={onRetry}>
          {labels.retry}
        </Button>
      ) : null}
    </div>
  ) : (
    groups.map((section) => (
      <section
        key={section.group ?? ''}
        aria-label={section.group}
        className={cn('flex flex-col', panel === 'drawer' ? 'gap-4' : 'gap-inline')}
      >
        {section.group ? (
          <h3
            className={
              panel === 'drawer' ? 'text-label text-text-secondary' : 'text-h5 text-text-primary'
            }
          >
            {section.group}
          </h3>
        ) : null}
        <div
          className={cn(
            'grid grid-cols-1',
            panel === 'drawer' ? 'gap-4' : 'gap-inline',
            panel === 'popover' && 'sm:grid-cols-2',
          )}
        >
          {section.filters.map((definition) => (
            <FilterField
              key={definition.key}
              definition={definition}
              value={draft[definition.key]}
              labels={labels}
              onChange={(next) =>
                setDraft((previous) => ({
                  ...previous,
                  [definition.key]: next,
                }))
              }
            />
          ))}
        </div>
      </section>
    ))
  );

  return (
    <div data-slot="filter-bar" className={cn('flex w-full flex-col gap-field', className)}>
      <div className="gap-field flex flex-wrap items-center">
        {hideSearch ? null : (
          <SearchInput
            value={text}
            labels={{ search: labels.search, clear: labels.clearSearch }}
            placeholder={searchPlaceholder}
            className={inline ? 'w-70 max-w-full flex-none' : 'flex-1 sm:max-w-sm'}
            onValueChange={setText}
            onClear={() => commitSearch('')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                commitSearch(text);
              }
            }}
          />
        )}

        {inlineDefinitions.map((definition) => (
          <FilterBarChip
            key={definition.key}
            definition={definition}
            value={value[definition.key]}
            labels={labels}
            defaultOpen={defaultOpenChip === definition.key}
            onOpenChange={(next) => setOpenChip(next ? definition.key : undefined)}
            onChange={(next) =>
              onChange(applyFilterValues(filters, value, { ...value, [definition.key]: next }))
            }
          />
        ))}
        {hasPanel ? (
          panel === 'drawer' ? (
            <Sheet open={open} onOpenChange={handleOpenChange}>
              <SheetTrigger
                ref={triggerRef}
                aria-label={triggerAriaLabel}
                render={<Button variant="outline" loading={loading} />}
              >
                {triggerContent}
              </SheetTrigger>
              <SheetContent
                ref={drawerRef}
                initialFocus={drawerRef}
                className="w-[min(25rem,100vw)] max-w-none sm:max-w-none"
                aria-label={labels.filters}
              >
                {error ? (
                  <>
                    <SheetHeader className="border-stroke py-row border-b">
                      <SheetTitle className="text-heading-sm">{labels.allFilters}</SheetTitle>
                    </SheetHeader>
                    <SheetBody className="py-card flex flex-col gap-4">{panelBody}</SheetBody>
                  </>
                ) : (
                  <form className="flex min-h-0 flex-1 flex-col" onSubmit={submitPanel}>
                    <SheetHeader className="border-stroke py-row border-b">
                      <SheetTitle className="text-heading-sm">{labels.allFilters}</SheetTitle>
                    </SheetHeader>
                    <SheetBody className="py-card flex flex-col gap-4">{panelBody}</SheetBody>
                    <SheetFooter className="border-stroke py-row border-t sm:flex-row-reverse">
                      <Button type="submit" className="flex-1">
                        {resultCount === undefined
                          ? labels.apply
                          : fillTemplate(labels.showResults, { count: formatCount(resultCount) })}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDraft(clearFilters(filters, draft))}
                      >
                        {labels.clearAll}
                      </Button>
                    </SheetFooter>
                  </form>
                )}
              </SheetContent>
            </Sheet>
          ) : (
            <Popover open={open} onOpenChange={handleOpenChange}>
              <PopoverTrigger
                ref={triggerRef}
                aria-label={triggerAriaLabel}
                render={<Button variant="outline" loading={loading} />}
              >
                {triggerContent}
              </PopoverTrigger>
              <PopoverContent
                align="start"
                aria-label={labels.filters}
                className="w-[min(40rem,calc(100vw-2rem))] p-0"
              >
                {error ? (
                  panelBody
                ) : (
                  <form className="flex flex-col" onSubmit={submitPanel}>
                    <div className="gap-row p-row flex max-h-[60vh] flex-col overflow-y-auto">
                      {panelBody}
                    </div>
                    <div className="gap-field border-stroke p-inline flex items-center justify-end border-t">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setDraft(clearFilters(filters, draft))}
                      >
                        {labels.reset}
                      </Button>
                      <Button type="submit">{labels.apply}</Button>
                    </div>
                  </form>
                )}
              </PopoverContent>
            </Popover>
          )
        ) : null}
        {inline && activeCount > 0 ? (
          <Button
            variant="link"
            size="sm"
            className="ms-auto"
            onClick={() => {
              pendingFocus.current = 0;
              onChange(clearFilters(filters, value));
            }}
          >
            {labels.clearAll}
          </Button>
        ) : null}
        {actions}
      </div>

      {chips.length > 0 && !inline ? (
        <div className="gap-field flex flex-wrap items-center">
          <ul
            ref={chipsRef}
            aria-label={labels.activeFilters}
            className="gap-field flex flex-wrap items-center"
          >
            {chips.map((chip, index) => (
              <li key={chip.id}>
                <span
                  data-slot="filter-chip"
                  className="border-primary-highlight bg-primary-light ps-inline text-body-sm text-primary-text inline-flex h-10 items-center gap-1.5 rounded-md border pe-2"
                >
                  <span>{chip.label}:</span>
                  <span className="max-w-48 truncate" dir="auto">
                    {chip.text}
                  </span>
                  <button
                    type="button"
                    data-chip=""
                    aria-label={fillTemplate(labels.removeChip, {
                      label: chip.label,
                      text: chip.text,
                    })}
                    className="hover:bg-surface focus-visible:ring-ring flex size-6 items-center justify-center rounded-sm outline-none focus-visible:ring-2"
                    onClick={() => {
                      pendingFocus.current = index;
                      onChange(removeChip(value, chip));
                    }}
                  >
                    <CloseIcon className="size-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              pendingFocus.current = 0;
              onChange(clearFilters(filters, value));
            }}
          >
            {labels.clearAll}
          </Button>
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {activeCount > 0 ? fillTemplate(labels.announce, { count: formatCount(activeCount) }) : ''}
      </span>
    </div>
  );
}

export { FilterBar };
export type { FilterBarLabels, FilterBarProps };
