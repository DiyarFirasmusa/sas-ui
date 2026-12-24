import { useEffect, useRef } from 'react';
import { CloseIcon, SearchIcon } from '@/components/ui/icons';
import { Input, type InputProps } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'search' | 'clear'> = {
  en: { search: 'Search', clear: 'Clear search' },
  ar: { search: 'بحث', clear: 'مسح البحث' },
};

interface SearchInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'onChange'
> {
  value: string;
  onValueChange?: (value: string) => void;
  /** Runs instead of `onValueChange('')` when the clear button is pressed. */
  onClear?: () => void;
  labels?: Partial<Record<'search' | 'clear', string>>;
  /** One key that moves the focus here from anywhere on the page, shown at the end of the empty box. */
  shortcut?: string;
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

/**
 * Search box: the icon at the start, a clear button once there is text. With
 * `readOnly` it only shows a fixed context, so it has neither the button nor
 * the shortcut.
 */
function SearchInput({
  value,
  onValueChange,
  onClear,
  labels: labelOverrides,
  shortcut,
  readOnly,
  disabled,
  placeholder,
  className,
  ...props
}: SearchInputProps) {
  const labels = useLabels(messages, labelOverrides);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const editable = !readOnly && !disabled;

  useEffect(() => {
    if (!shortcut || !editable) {
      return;
    }
    const focusOnShortcut = (event: KeyboardEvent) => {
      if (
        event.key === shortcut &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTyping(event.target)
      ) {
        event.preventDefault();
        wrapperRef.current?.querySelector('input')?.focus();
      }
    };
    document.addEventListener('keydown', focusOnShortcut);
    return () => document.removeEventListener('keydown', focusOnShortcut);
  }, [shortcut, editable]);

  return (
    <div ref={wrapperRef} data-slot="search-input" className={cn('relative min-w-48', className)}>
      <SearchIcon className="text-text-muted pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
      <Input
        type={readOnly ? 'text' : 'search'}
        aria-label={labels.search}
        placeholder={placeholder ?? labels.search}
        value={value}
        readOnly={readOnly}
        disabled={disabled}
        className="ps-9 pe-9 [&::-webkit-search-cancel-button]:hidden"
        onChange={(event) => onValueChange?.(event.target.value)}
        {...props}
      />
      {editable && value !== '' ? (
        <button
          type="button"
          aria-label={labels.clear}
          className="text-text-muted hover:bg-hover-row focus-visible:ring-ring absolute end-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm outline-none focus-visible:ring-2"
          onClick={() => {
            (onClear ?? (() => onValueChange?.('')))();
            wrapperRef.current?.querySelector('input')?.focus();
          }}
        >
          <CloseIcon />
        </button>
      ) : null}
      {editable && value === '' && shortcut ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 md:flex"
        >
          <Kbd>{shortcut}</Kbd>
        </span>
      ) : null}
    </div>
  );
}

export { SearchInput };
export type { SearchInputProps };
