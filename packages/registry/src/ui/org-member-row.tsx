import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'head'> = {
  en: { head: 'Unit head' },
  ar: { head: 'مسؤول الوحدة' },
};

interface OrgMemberRowProps extends React.ComponentProps<'div'> {
  name: React.ReactNode;
  employeeId?: React.ReactNode;
  position?: React.ReactNode;
  jobTitle?: React.ReactNode;
  initials?: string;
  head?: boolean;
  headLabel?: string;
  action?: React.ReactNode;
}

/** Row of a unit's members table: avatar with name and id, position, job title, the unit-head badge and an action. */
function OrgMemberRow({
  name,
  employeeId,
  position,
  jobTitle,
  initials,
  head = false,
  headLabel,
  action,
  className,
  ...props
}: OrgMemberRowProps) {
  const labels = useLabels(messages, headLabel ? { head: headLabel } : undefined);
  return (
    <div
      data-slot="org-member-row"
      className={cn(
        'border-stroke bg-surface flex h-14 items-center gap-3 border-b px-4 py-2.5',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="bg-primary-light text-primary-text text-label flex size-9 shrink-0 items-center justify-center rounded-full"
      >
        {initials}
      </span>
      <div className="flex w-56 min-w-0 shrink-0 flex-col">
        <span dir="auto" className="text-body-strong text-text-primary truncate">
          {name}
        </span>
        {employeeId ? (
          <span dir="auto" className="text-caption text-text-muted truncate">
            {employeeId}
          </span>
        ) : null}
      </div>
      <span dir="auto" className="text-body text-text-primary min-w-0 flex-1 truncate">
        {position}
      </span>
      <span dir="auto" className="text-body text-text-secondary w-40 shrink-0 truncate">
        {jobTitle}
      </span>
      {head ? (
        <span className="text-caption-strong bg-primary-light text-primary-text rounded-pill inline-flex h-6 shrink-0 items-center px-2">
          {labels.head}
        </span>
      ) : null}
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export { OrgMemberRow };
export type { OrgMemberRowProps };
