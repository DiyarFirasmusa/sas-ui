import { UserIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

interface OrgJobTitleCardProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  occupied: number;
  capacity: number;
  occupancyLabel: string;
  badge?: React.ReactNode;
}

/** Card of the roles tab: job title, grade and code, and an occupancy bar whose fill is the occupied share of the seats. */
function OrgJobTitleCard({
  title,
  description,
  occupied,
  capacity,
  occupancyLabel,
  badge,
  className,
  ...props
}: OrgJobTitleCardProps) {
  const share = capacity > 0 ? Math.min(100, Math.max(0, (occupied / capacity) * 100)) : 0;
  return (
    <div
      data-slot="org-job-title-card"
      className={cn(
        'border-stroke bg-surface flex w-87 flex-col gap-3 rounded-lg border px-4 py-3.5',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="bg-surface-dim text-text-secondary rounded-control flex size-10 shrink-0 items-center justify-center"
        >
          <UserIcon className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span dir="auto" className="text-title text-text-primary truncate">
            {title}
          </span>
          {description ? (
            <span dir="auto" className="text-caption text-text-muted truncate">
              {description}
            </span>
          ) : null}
        </div>
        {badge ? (
          <span className="text-caption-strong bg-success-container text-success inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5">
            <span aria-hidden="true" className="bg-success size-1.5 rounded-full" />
            {badge}
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-2.5">
        <div
          role="progressbar"
          aria-label={occupancyLabel}
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-valuenow={occupied}
          className="bg-surface-dim h-2 flex-1 overflow-hidden rounded-full"
        >
          <div className="bg-success h-full rounded-full" style={{ inlineSize: `${share}%` }} />
        </div>
        <span className="text-caption-strong text-success shrink-0">{occupancyLabel}</span>
      </div>
    </div>
  );
}

export { OrgJobTitleCard };
export type { OrgJobTitleCardProps };
