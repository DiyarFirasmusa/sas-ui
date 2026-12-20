import type { ColumnDef } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDownIcon } from '@/components/ui/icons';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'actions'> = {
  en: { actions: 'Actions' },
  ar: { actions: 'إجراءات' },
};

interface RowAction {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  /** Styles the action as destructive (delete, revoke…) and groups it last. */
  destructive?: boolean;
  disabled?: boolean;
}

interface RowActionsProps {
  /** Only list actions the user may run: a missing action is better than a disabled one. */
  actions: readonly RowAction[];
  /** The row's main action (for example View), shown by name beside the menu instead of inside it. */
  primary?: Pick<RowAction, 'id' | 'label' | 'onSelect' | 'disabled'>;
  /** Accessible name of the menu button; name the row ("Actions for Ali"). */
  label?: string;
  className?: string;
}

/**
 * The "…" menu at the end of a row. Renders nothing when there are no actions.
 * Destructive actions are separated and listed last, whatever order they were given in.
 */
function RowActions({ actions, primary, label, className }: RowActionsProps) {
  const labels = useLabels(messages, label ? { actions: label } : undefined);
  if (actions.length === 0 && !primary) {
    return null;
  }
  const regular = actions.filter((action) => !action.destructive);
  const destructive = actions.filter((action) => action.destructive);
  const item = (action: RowAction) => (
    <DropdownMenuItem
      key={action.id}
      destructive={action.destructive}
      disabled={action.disabled}
      className="text-b1 min-h-9 px-3"
      onClick={action.onSelect}
    >
      {action.icon}
      {action.label}
    </DropdownMenuItem>
  );
  return (
    <div
      data-slot="row-actions-group"
      className={cn('inline-flex items-center gap-tight', className)}
    >
      {primary ? (
        <Button variant="ghost" size="sm" disabled={primary.disabled} onClick={primary.onSelect}>
          {primary.label}
        </Button>
      ) : null}
      {actions.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={label}
            data-slot="row-actions"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'data-[popup-open]:bg-hover-row max-sm:min-h-11',
            )}
          >
            {labels.actions}
            <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="rounded-control flex min-w-58.5 flex-col gap-0.5 p-1.5 [&>[role=separator]]:-mx-1.5"
          >
            {regular.map(item)}
            {regular.length > 0 && destructive.length > 0 ? <DropdownMenuSeparator /> : null}
            {destructive.map(item)}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}

function ActionsHeader() {
  const labels = useLabels(messages);
  return <span className="sr-only">{labels.actions}</span>;
}

interface ActionsColumnOptions<TData> {
  /** Names the menu per row, for example `(row) => `Actions for ${row.name}``. */
  getLabel?: (row: TData) => string;
  /** Pin the column to the end edge while the table scrolls sideways. */
  sticky?: boolean;
}

/**
 * Column helper: an actions column driven by `getActions(row)`. It cannot be
 * sorted or hidden and, in the mobile card layout, sits in the card corner.
 */
function actionsColumn<TData>(
  getActions: (row: TData) => readonly RowAction[],
  { getLabel, sticky = false }: ActionsColumnOptions<TData> = {},
): ColumnDef<TData> {
  return {
    id: 'actions',
    header: () => <ActionsHeader />,
    cell: ({ row }) => (
      <RowActions actions={getActions(row.original)} label={getLabel?.(row.original)} />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: {
      align: 'end',
      cardRole: 'actions',
      sticky: sticky ? 'end' : undefined,
    },
  };
}

export { RowActions, actionsColumn };
export type { ActionsColumnOptions, RowAction, RowActionsProps };
