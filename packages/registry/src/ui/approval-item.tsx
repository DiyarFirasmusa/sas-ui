import type { ComponentProps, ReactNode } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

interface ApprovalItemProps extends Omit<ComponentProps<'div'>, 'title' | 'onSelect'> {
  title: ReactNode;
  requester: ReactNode;
  summary?: ReactNode;
  time?: ReactNode;
  initials: string;
  selected?: boolean;
  onSelect?: () => void;
  sla?: ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  checkboxLabel?: string;
}

function ApprovalItem({
  title,
  requester,
  summary,
  time,
  initials,
  selected = false,
  onSelect,
  sla,
  checked,
  onCheckedChange,
  checkboxLabel,
  className,
  ...props
}: ApprovalItemProps) {
  return (
    <div
      data-slot="approval-item"
      data-state={selected ? 'selected' : undefined}
      className={cn(
        'flex items-start gap-3 border-b border-s-[3px] border-stroke border-s-transparent bg-surface px-row py-3.5 transition-colors motion-reduce:transition-none',
        'hover:bg-hover-row data-[state=selected]:border-s-[3px] data-[state=selected]:border-s-primary data-[state=selected]:bg-primary-light',
        className,
      )}
      {...props}
    >
      {onCheckedChange ? (
        <Checkbox
          aria-label={checkboxLabel}
          checked={checked ?? false}
          onCheckedChange={onCheckedChange}
          className="mt-2"
        />
      ) : null}
      <button
        type="button"
        aria-current={selected ? 'true' : undefined}
        onClick={onSelect}
        className="focus-visible:outline-primary-highlight flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span
          aria-hidden="true"
          className="bg-primary-light text-caption-strong text-primary-text flex size-9 shrink-0 items-center justify-center rounded-full"
        >
          {initials}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-body-strong text-text-primary">{title}</span>
          <span className="text-caption text-text-secondary">{requester}</span>
          {summary ? <span className="text-label text-text-primary">{summary}</span> : null}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          {time ? <span className="text-caption text-text-muted">{time}</span> : null}
          {sla}
        </span>
      </button>
    </div>
  );
}

export { ApprovalItem };
export type { ApprovalItemProps };
