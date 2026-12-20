import { ChevronDownIcon, ChevronRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

type OrgTreeToggle = 'open' | 'closed' | 'leaf';

interface OrgTreeItemProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  label: React.ReactNode;
  count?: React.ReactNode;
  level?: number;
  toggle?: OrgTreeToggle;
  selected?: boolean;
}

const LEVEL_DOT = ['bg-primary', 'bg-info', 'bg-success', 'bg-warning', 'bg-text-muted'] as const;

/** Row of the org structure tree: chevron, a dot coloured by level, the unit name and its headcount. Indent is 12px plus 16px per level. */
function OrgTreeItem({
  label,
  count,
  level = 0,
  toggle = 'leaf',
  selected = false,
  className,
  style,
  ...props
}: OrgTreeItemProps) {
  const dot = LEVEL_DOT[Math.min(Math.max(level, 0), LEVEL_DOT.length - 1)];
  return (
    <button
      type="button"
      data-slot="org-tree-item"
      data-selected={selected || undefined}
      aria-expanded={toggle === 'leaf' ? undefined : toggle === 'open'}
      aria-current={selected ? 'true' : undefined}
      style={{
        paddingInlineStart: `${10 + 16 * Math.max(level, 0)}px`,
        ...style,
      }}
      className={cn(
        'flex min-h-9 w-full cursor-pointer items-center gap-1.5 rounded-item pe-3 text-start transition-colors outline-none',
        'hover:bg-hover-row focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-inset',
        selected
          ? 'text-body-strong text-primary-text bg-primary-light hover:bg-primary-light'
          : 'text-body text-text-primary',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
        {toggle === 'open' ? <ChevronDownIcon /> : null}
        {toggle === 'closed' ? <ChevronRightIcon /> : null}
      </span>
      <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', dot)} />
      <span dir="auto" className="min-w-0 flex-1 truncate">
        {label}
      </span>
      {count !== undefined ? (
        <span
          className={cn(
            'text-caption shrink-0 tabular-nums',
            selected ? 'text-primary-text' : 'text-text-muted',
          )}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

export { OrgTreeItem };
export type { OrgTreeItemProps, OrgTreeToggle };
