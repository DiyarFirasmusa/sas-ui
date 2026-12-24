import type { MouseEventHandler, ReactNode } from 'react';
import { ArrowDownIcon, ArrowUpIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';
import { variants, type VariantProps } from '@/lib/variants';

const messages: Messages<'increase' | 'decrease' | 'loading'> = {
  en: { increase: 'Increase of', decrease: 'Decrease of', loading: 'Loading' },
  ar: {
    increase: 'زيادة بنسبة',
    decrease: 'انخفاض بنسبة',
    loading: 'جارٍ التحميل',
  },
};

const tileVariants = variants(
  'inline-flex size-10 shrink-0 items-center justify-center rounded-xl [&>svg]:size-5',
  {
    variants: {
      tone: {
        primary: 'bg-primary-light text-primary-text',
        success: 'bg-tag-green-container text-tag-green',
        warning: 'bg-tag-yellow-container text-tag-yellow',
        danger: 'bg-tag-red-container text-tag-red',
        info: 'bg-tag-cyan-container text-tag-cyan',
        purple: 'bg-tag-purple-container text-tag-purple',
      },
    },
    defaultVariants: { tone: 'primary' },
  },
);

type StatTextTone = 'default' | 'muted' | 'success' | 'warning' | 'danger' | 'info' | 'brand';

const TEXT_TONE_CLASS: Record<StatTextTone, string> = {
  default: 'text-text-primary',
  muted: 'text-text-muted',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
  brand: 'text-primary-text',
};

type DeltaTrend = 'up' | 'down' | 'neutral';
type DeltaTone = 'positive' | 'negative' | 'neutral';

const DELTA_TONE_CLASS: Record<DeltaTone, string> = {
  positive: 'text-success',
  negative: 'text-danger',
  neutral: 'text-text-secondary',
};

interface StatDelta {
  /** Display text such as `12%` or `+3`. Signs stay in front in both directions. */
  value: string;
  trend: DeltaTrend;
  /**
   * Whether the change is good news. Defaults to up = positive, down = negative;
   * set it for metrics where down is good (costs, refunds, response time).
   */
  tone?: DeltaTone;
  /** Short context after the delta, e.g. "vs last month". */
  caption?: string;
}

interface StatCardProps
  extends
    Omit<React.HTMLAttributes<HTMLElement>, 'onClick' | 'children'>,
    VariantProps<typeof tileVariants> {
  label: string;
  /** The headline figure. A number keeps its sign in front; a text with a unit follows its language. */
  value?: ReactNode;
  delta?: StatDelta;
  /** Optional glyph shown in a coloured tile at the end edge, or bare at the start of a `metric`. */
  icon?: ReactNode;
  /**
   * `metric` is the compact tile for a row of figures that differ by colour: the
   * label above a smaller figure in `valueTone`, with a bare icon in `iconTone`.
   * `leading` puts the icon tile at the start and a semibold label above a 24px figure.
   */
  variant?: 'default' | 'metric' | 'leading';
  /** Colour of the figure. Default `default`, for a `metric` the amber `warning`. */
  valueTone?: StatTextTone;
  /** Colour of the bare icon of a `metric`. */
  iconTone?: StatTextTone;
  /** A line under the figure: a second number, what it is measured against. */
  caption?: ReactNode;
  captionTone?: StatTextTone;
  /** Replaces the figure and delta with skeletons. */
  loading?: boolean;
  /** Makes the whole card a link. */
  href?: string;
  /** Makes the whole card a button (ignored when `href` is set). */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Shown when there is no value yet. Default an em dash. */
  emptyValue?: ReactNode;
}

function resolveTone(delta: StatDelta): DeltaTone {
  if (delta.tone) {
    return delta.tone;
  }
  if (delta.trend === 'up') {
    return 'positive';
  }
  return delta.trend === 'down' ? 'negative' : 'neutral';
}

function DeltaBadge({ delta }: { delta: StatDelta }) {
  const labels = useLabels(messages);
  const Arrow = delta.trend === 'down' ? ArrowDownIcon : ArrowUpIcon;
  const spoken =
    delta.trend === 'neutral' ? null : delta.trend === 'up' ? labels.increase : labels.decrease;
  return (
    <span className="text-b3 flex flex-wrap items-center gap-1">
      <span
        data-slot="stat-card-delta"
        data-trend={delta.trend}
        data-tone={resolveTone(delta)}
        className={cn(
          'inline-flex items-center gap-0.5 font-medium',
          DELTA_TONE_CLASS[resolveTone(delta)],
        )}
      >
        {delta.trend === 'neutral' ? null : <Arrow className="size-3.5" />}
        {spoken ? <span className="sr-only">{spoken}</span> : null}
        <span dir="auto" className="tabular-nums">
          {delta.value}
        </span>
      </span>
      {delta.caption ? <span className="text-text-muted">{delta.caption}</span> : null}
    </span>
  );
}

// The dashboards' KPI tile: 16px radius, a stroke, 20px padding, no shadow.
const cardClass =
  'block w-full rounded-[var(--radius-kpi,16px)] border border-stroke bg-surface text-start';
// A card with an icon tile measures itself, to drop the tile when it has no room beside the
// figure. The size stands in for the content where the card is as wide as its content (a flex row).
const measuredClass = '@container [contain-intrinsic-inline-size:14rem]';
const interactiveClass =
  'cursor-pointer outline-none transition-colors hover:bg-hover-row focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

/**
 * KPI tile: label, large figure, optional delta and icon. Pass `href` or
 * `onClick` to make the whole tile one interactive element; use `loading`
 * while the figure is being fetched.
 */
function StatCard({
  label,
  value,
  delta,
  icon,
  tone,
  variant = 'default',
  valueTone = variant === 'metric' ? 'warning' : 'default',
  iconTone = 'default',
  caption,
  captionTone = 'muted',
  loading = false,
  href,
  onClick,
  emptyValue = '—',
  className,
  ...props
}: StatCardProps) {
  const labels = useLabels(messages);
  const metric = variant === 'metric';
  const leading = variant === 'leading';
  const shown = value === undefined || value === null || value === '' ? emptyValue : value;
  const plain = typeof shown === 'string' || typeof shown === 'number';
  // A long amount gets a smaller type and may wrap; it is never cut, because in
  // Arabic the cut side is the one with the leading digits.
  const length = plain ? String(shown).length : 0;
  const figureSize =
    length > 18
      ? 'text-h4'
      : length > 12
        ? 'text-h3'
        : metric || leading || length > 8
          ? 'text-h2'
          : 'text-kpi';
  const tileRoom =
    length > 12
      ? '@max-[14rem]:hidden'
      : length > 8
        ? '@max-[12rem]:hidden'
        : length > 4
          ? '@max-[11.5rem]:hidden'
          : '@max-[8rem]:hidden';
  const figureLine = loading ? (
    <Skeleton className={metric || leading ? 'my-0.5 h-7 w-20' : 'my-1 h-8 w-28'} />
  ) : (
    <span
      data-slot="stat-card-value"
      data-tone={valueTone}
      className={cn(
        'flex items-center tabular-nums',
        metric || leading ? 'min-h-8' : 'min-h-10',
        figureSize,
        TEXT_TONE_CLASS[valueTone],
      )}
    >
      <span dir={plain ? 'auto' : undefined} className="min-w-0 break-words">
        {shown}
      </span>
    </span>
  );
  const labelLine = (
    <span
      className={cn(
        'block text-text-secondary',
        metric ? 'text-b3' : leading ? 'text-label' : 'text-b2',
      )}
    >
      {label}
    </span>
  );
  const iconSlot = icon ? (
    <span
      data-slot="stat-card-icon"
      data-tone={metric ? iconTone : tone}
      aria-hidden="true"
      className={
        metric
          ? cn('inline-flex shrink-0 [&>svg]:size-5', TEXT_TONE_CLASS[iconTone])
          : cn(tileVariants({ tone }), leading && 'rounded-lg', tileRoom)
      }
    >
      {icon}
    </span>
  ) : null;

  const body = (
    <span
      className={cn('flex justify-between gap-inline', metric ? 'items-center' : 'items-start')}
    >
      {metric || leading ? iconSlot : null}
      <span className={cn('flex min-w-0 flex-1 flex-col', metric ? 'gap-1.5' : 'gap-field')}>
        {metric || leading ? labelLine : figureLine}
        {metric || leading ? figureLine : labelLine}
        {delta ? (
          loading ? (
            <Skeleton className="my-px h-4 w-20" />
          ) : (
            <DeltaBadge delta={delta} />
          )
        ) : null}
        {caption ? (
          loading ? (
            <Skeleton className="my-px h-4 w-20" />
          ) : (
            <span
              data-tone={captionTone}
              className={cn('block text-b3', TEXT_TONE_CLASS[captionTone])}
            >
              {caption}
            </span>
          )
        ) : null}
        {loading ? <span role="status" aria-label={labels.loading} className="sr-only" /> : null}
      </span>
      {metric || leading ? null : iconSlot}
    </span>
  );

  const cardClasses = cn(
    cardClass,
    metric ? 'px-panel py-row' : 'p-panel',
    icon && !metric ? measuredClass : null,
  );
  const shared = {
    'data-slot': 'stat-card',
    'data-variant': variant,
    'aria-busy': loading || undefined,
    ...props,
  };

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={cn(cardClasses, interactiveClass, className)}
        {...shared}
      >
        {body}
      </a>
    );
  }
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(cardClasses, interactiveClass, className)}
        {...shared}
      >
        {body}
      </button>
    );
  }
  return (
    <div className={cn(cardClasses, className)} {...shared}>
      {body}
    </div>
  );
}

const statGridVariants = variants('grid gap-row', {
  variants: {
    columns: {
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
    },
  },
  defaultVariants: { columns: 4 },
});

/** Responsive grid for `StatCard`s: 1 column on phones, up to `columns` on wide screens. */
function StatGrid({
  className,
  columns,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof statGridVariants>) {
  return (
    <div data-slot="stat-grid" className={statGridVariants({ columns, className })} {...props} />
  );
}

export { StatCard, StatGrid };
export type { StatCardProps, StatDelta, StatTextTone };
