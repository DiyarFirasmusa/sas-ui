import { UsersIcon } from '@/components/ui/icons';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

type OrgChartNodeType = 'head' | 'default' | 'vacant';

const messages: Messages<'vacant' | 'unknown'> = {
  en: { vacant: 'Vacant', unknown: '?' },
  ar: { vacant: 'شاغر', unknown: '؟' },
};

interface OrgChartNodeProps extends React.ComponentProps<'div'> {
  type?: OrgChartNodeType;
  holder?: React.ReactNode;
  position: React.ReactNode;
  initials?: string;
  count?: React.ReactNode;
  vacantLabel?: string;
}

/** Position card of the generated org chart: 208px wide, avatar, holder, position and headcount. The head has a 2px primary border; a vacant seat is dashed. */
function OrgChartNode({
  type = 'default',
  holder,
  position,
  initials,
  count,
  vacantLabel,
  className,
  ...props
}: OrgChartNodeProps) {
  const labels = useLabels(messages, vacantLabel ? { vacant: vacantLabel } : undefined);
  const vacant = type === 'vacant';
  return (
    <div
      data-slot="org-chart-node"
      data-type={type}
      className={cn(
        'rounded-nav bg-surface flex w-52 flex-col items-center gap-1.5 px-3 pt-3.5 pb-3 text-center',
        type === 'head' && 'border-primary border-2',
        type === 'default' && 'border-stroke border',
        vacant && 'border-stroke-strong bg-surface-dim border border-dashed',
        className,
      )}
      {...props}
    >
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
      <span
        dir="auto"
        className={cn(
          'text-body-strong max-w-full truncate',
          vacant ? 'text-warning' : 'text-text-primary',
        )}
      >
        {vacant ? labels.vacant : holder}
      </span>
      <span dir="auto" className="text-caption text-text-secondary max-w-full truncate">
        {position}
      </span>
      {count !== undefined ? (
        <span className="text-caption-strong bg-surface-dim text-primary-text inline-flex items-center gap-1 rounded-full px-2 py-0.5">
          <UsersIcon className="size-3.5" />
          {count}
        </span>
      ) : null}
    </div>
  );
}

export { OrgChartNode };
export type { OrgChartNodeProps, OrgChartNodeType };
