import type { ReactNode } from 'react';
import { DetailField } from '@/components/ui/detail-field';
import { cn } from '@/lib/utils';

interface InfoGridItem {
  label: string;
  /** Empty values (undefined, null, '') render an em dash. */
  value?: ReactNode;
}

interface InfoGridProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  /** Type of the record, in the brand colour above the title ("Payment request"). */
  kind?: ReactNode;
  /** Name of the record; a string also names the card for screen readers. */
  title: ReactNode;
  /** Number, date and similar, under the title. */
  meta?: ReactNode;
  /** Status badge, opposite the title. */
  status?: ReactNode;
  items: readonly InfoGridItem[];
  /** Longer content under the cells (a description, a document link). */
  children?: ReactNode;
}

/**
 * First card of a record page: what the record is, its title and status, then
 * its fields in two columns (four from `lg`).
 */
function InfoGrid({
  kind,
  title,
  meta,
  status,
  items,
  children,
  className,
  ...props
}: InfoGridProps) {
  return (
    <section
      data-slot="info-grid"
      aria-label={typeof title === 'string' ? title : undefined}
      className={cn(
        'flex flex-col gap-row rounded-lg border border-stroke bg-surface p-panel',
        className,
      )}
      {...props}
    >
      <div className="gap-inline flex flex-wrap items-start justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {kind ? <p className="text-caption-strong text-primary-text">{kind}</p> : null}
          <h2 className="text-heading-sm text-text-primary wrap-anywhere">{title}</h2>
          {meta ? <p className="text-caption text-text-secondary">{meta}</p> : null}
        </div>
        {status}
      </div>
      {items.length > 0 ? (
        <dl className="gap-x-card gap-y-row border-stroke pt-row grid grid-cols-2 border-t lg:grid-cols-4">
          {items.map((item) => (
            <DetailField
              key={item.label}
              label={item.label}
              value={item.value}
              valueClassName="tabular-nums wrap-anywhere"
            />
          ))}
        </dl>
      ) : null}
      {children}
    </section>
  );
}

export { InfoGrid };
export type { InfoGridItem, InfoGridProps };
