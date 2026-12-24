import type { ColumnDef } from '@tanstack/react-table';
import { cloneElement, Fragment, type ReactElement, type ReactNode } from 'react';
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
  /** Text colour of a regular action, for one that approves, warns or is the main step. */
  tone?: 'primary' | 'success' | 'warning';
  disabled?: boolean;
  /** Hover text, for example why the action is disabled. */
  title?: string;
  /** Starts a new group in the menu. */
  separatorBefore?: boolean;
}

/** An action that only opens a page: rendered as the given link, so it can open in a new tab. */
interface RowLinkAction extends Omit<RowAction, 'onSelect'> {
  /** An empty link element (`<a href>` or a router link); it gets the label as its content. */
  link: ReactElement<{ children?: ReactNode; className?: string }>;
  onSelect?: () => void;
}

type AnyRowAction = RowAction | RowLinkAction;
type PrimaryKeys = 'id' | 'label' | 'onSelect' | 'disabled' | 'destructive' | 'title';

const actionTone = {
  primary: 'text-primary-text',
  success: 'text-success',
  warning: 'text-warning',
} as const;

interface RowActionsProps {
  /** Only list actions the user may run: a missing action is better than a disabled one. */
  actions: readonly AnyRowAction[];
  /** The row's main action (for example View), shown by name beside the menu instead of inside it. */
  primary?: Pick<RowAction, PrimaryKeys> | Pick<RowLinkAction, PrimaryKeys | 'link'>;
  /** Accessible name of the menu button; name the row ("Actions for Ali"). */
  label?: string;
  /** Runs when the menu opens or closes, for actions that are only read on demand. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * The "…" menu at the end of a row. Renders nothing when there are no actions.
 * Destructive actions are separated and listed last, whatever order they were given in.
 */
function RowActions({ actions, primary, label, onOpenChange, className }: RowActionsProps) {
  const labels = useLabels(messages);
  if (actions.length === 0 && !primary) {
    return null;
  }
  const regular = actions.filter((action) => !action.destructive);
  const destructive = actions.filter((action) => action.destructive);
  const primaryLink = primary && 'link' in primary && !primary.disabled ? primary.link : null;
  const item = (action: AnyRowAction, index: number) => (
    <Fragment key={action.id}>
      {action.separatorBefore && index > 0 ? <DropdownMenuSeparator /> : null}
      <DropdownMenuItem
        destructive={action.destructive}
        disabled={action.disabled}
        title={action.title}
        className={cn(
          'text-b1 min-h-9 rounded-sm px-3 [--menu-icon:1rem]',
          !action.destructive && action.tone && actionTone[action.tone],
        )}
        onClick={action.onSelect}
        render={'link' in action && !action.disabled ? action.link : undefined}
      >
        {action.icon && !action.destructive && !action.tone ? (
          <span className="contents text-(color:--row-menu-icon,currentColor)">{action.icon}</span>
        ) : (
          action.icon
        )}
        {action.label}
      </DropdownMenuItem>
    </Fragment>
  );
  return (
    <div
      data-slot="row-actions-group"
      className={cn('inline-flex items-center gap-tight', className)}
    >
      {primary ? (
        <Button
          variant="ghost"
          size="sm"
          disabled={primary.disabled}
          title={primary.title}
          className={cn(primary.destructive && 'text-danger')}
          onClick={primary.onSelect}
          asChild={primaryLink !== null}
        >
          {primaryLink ? cloneElement(primaryLink, undefined, primary.label) : primary.label}
        </Button>
      ) : null}
      {actions.length > 0 ? (
        <DropdownMenu onOpenChange={onOpenChange}>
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
            className="rounded-control flex min-w-58.5 flex-col gap-0.5 p-1.5 shadow-(--row-menu-shadow) [&>[role=separator]]:mx-(--row-menu-separator-x,-6px) [&>[role=separator]]:my-(--row-menu-separator-y,4px)"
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
  getActions: (row: TData) => readonly AnyRowAction[],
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
export type { ActionsColumnOptions, AnyRowAction, RowAction, RowActionsProps, RowLinkAction };
