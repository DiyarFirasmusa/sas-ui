import { ArrowUpIcon } from '@/components/ui/icons';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

type OrgPositionStatus = 'filled' | 'vacant';

const messages: Messages<'head' | 'vacant' | 'unknown'> = {
  en: { head: 'Unit head', vacant: 'Vacant', unknown: '?' },
  ar: { head: 'مسؤول الوحدة', vacant: 'شاغر', unknown: '؟' },
};

interface OrgPositionBlockProps extends React.ComponentProps<'div'> {
  status?: OrgPositionStatus;
  position: React.ReactNode;
  jobTitle?: React.ReactNode;
  holder?: React.ReactNode;
  holderSub?: React.ReactNode;
  initials?: string;
  reportsTo?: React.ReactNode;
  head?: boolean;
  headLabel?: string;
  vacantLabel?: string;
}

/** A position inside an org unit: title and job title, who holds it, and who it reports to. A vacant block has no holder and a dashed border. */
function OrgPositionBlock({
  status = 'filled',
  position,
  jobTitle,
  holder,
  holderSub,
  initials,
  reportsTo,
  head = false,
  headLabel,
  vacantLabel,
  className,
  ...props
}: OrgPositionBlockProps) {
  const labels = useLabels(messages, {
    ...(headLabel ? { head: headLabel } : {}),
    ...(vacantLabel ? { vacant: vacantLabel } : {}),
  });
  const vacant = status === 'vacant';
  return (
    <div
      data-slot="org-position-block"
      data-status={status}
      className={cn(
        'rounded-nav flex w-63 flex-col gap-3 border p-3.5',
        vacant ? 'border-stroke-strong bg-surface-dim border-dashed' : 'border-stroke bg-surface',
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <span dir="auto" className="text-body-strong text-text-primary truncate">
            {position}
          </span>
          {jobTitle ? (
            <span dir="auto" className="text-caption text-text-secondary truncate">
              {jobTitle}
            </span>
          ) : null}
        </div>
        {head ? (
          <span className="text-caption-strong bg-primary-light text-primary-text rounded-pill inline-flex h-6 shrink-0 items-center px-2">
            {labels.head}
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            'text-label flex size-10 shrink-0 items-center justify-center rounded-full',
            vacant
              ? 'border-stroke-strong text-text-muted border border-dashed'
              : 'bg-primary-light text-primary-text',
          )}
        >
          {vacant ? labels.unknown : initials}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span
            dir="auto"
            className={cn(
              'text-body-strong truncate',
              vacant ? 'text-warning' : 'text-text-primary',
            )}
          >
            {vacant ? labels.vacant : holder}
          </span>
          {holderSub ? (
            <span dir="auto" className="text-caption text-text-muted truncate">
              {holderSub}
            </span>
          ) : null}
        </div>
      </div>
      {reportsTo ? (
        <div className="border-stroke text-caption text-text-muted flex items-start gap-1.5 border-t pt-2.5">
          <ArrowUpIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span dir="auto" className="min-w-0 flex-1">
            {reportsTo}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export { OrgPositionBlock };
export type { OrgPositionBlockProps, OrgPositionStatus };
