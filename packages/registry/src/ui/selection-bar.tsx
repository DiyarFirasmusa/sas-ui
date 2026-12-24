import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { CloseIcon, MinusIcon } from '@/components/ui/icons';
import { fillTemplate, formatCount } from '@/lib/format-message';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'selected' | 'clear'> = {
  en: { selected: '{count} selected', clear: 'Clear selection' },
  ar: { selected: 'العناصر المحددة: {count}', clear: 'إلغاء التحديد' },
};

interface SelectionBarProps extends React.ComponentProps<'div'> {
  count: number;
  /** Replaces "{count} selected". */
  label?: ReactNode;
  /** Actions for the selection as `size="sm"` buttons, the primary one first. */
  children?: ReactNode;
  onClear: () => void;
  clearLabel?: string;
  /** Read the count out when it changes. `false` where the page already does. Default true. */
  announce?: boolean;
}

/** Tinted bar shown in place of a toolbar while something is selected: the count, its actions and "clear". */
function SelectionBar({
  count,
  label,
  children,
  onClear,
  clearLabel,
  announce = true,
  className,
  ...props
}: SelectionBarProps) {
  const labels = useLabels(messages, clearLabel ? { clear: clearLabel } : undefined);
  return (
    <div
      data-slot="selection-bar"
      className={cn(
        'flex min-h-12 flex-wrap items-center gap-field rounded-md bg-primary-light px-inline py-field text-primary-text',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="bg-primary text-primary-foreground inline-flex size-4.5 shrink-0 items-center justify-center rounded-sm"
      >
        <MinusIcon className="size-3.5" />
      </span>
      <span role={announce ? 'status' : undefined} className="text-label tabular-nums">
        {label ?? fillTemplate(labels.selected, { count: formatCount(count) })}
      </span>
      {children}
      <Button type="button" variant="ghost" size="sm" className="ms-auto" onClick={onClear}>
        <CloseIcon />
        {labels.clear}
      </Button>
    </div>
  );
}

export { SelectionBar };
export type { SelectionBarProps };
