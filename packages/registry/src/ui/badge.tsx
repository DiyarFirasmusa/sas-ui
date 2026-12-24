import { cn } from '@/lib/utils';
import { variants, type VariantProps } from '@/lib/variants';

/**
 * `tone` picks one of the preset's tag hues: text and container come from the
 * same pair, which the contrast tests keep at WCAG AA in every preset. The
 * shape is the dashboards' badge: a 24px pill (22px for `size="sm"`), 12px
 * semibold text, a tinted container.
 */
const badgeVariants = variants(
  'inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-tag-neutral-container text-text-secondary',
        info: 'bg-info-container text-info',
        success: 'bg-success-container text-success',
        warning: 'bg-warning-container text-warning',
        danger: 'bg-danger-container text-danger',
        brand: 'bg-primary-light text-primary-text',
        green: 'bg-tag-green-container text-tag-green',
        red: 'bg-tag-red-container text-tag-red',
        yellow: 'bg-tag-yellow-container text-tag-yellow',
        orange: 'bg-tag-orange-container text-tag-orange',
        cyan: 'bg-tag-cyan-container text-tag-cyan',
        purple: 'bg-tag-purple-container text-tag-purple',
        blue: 'bg-tag-blue-container text-tag-blue',
        primary: 'bg-primary-light text-primary-text',
        solid: 'bg-primary text-primary-foreground',
      },
      size: {
        default: 'h-6 gap-1.5 px-2 text-caption-strong [&>svg]:size-3.5',
        sm: 'h-[22px] gap-1 px-field text-[11px]/none font-semibold [&>svg]:size-3',
      },
      shape: {
        pill: 'rounded-pill',
        tag: 'rounded-item',
      },
      outline: {
        true: 'border border-current bg-transparent',
        false: '',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'default', shape: 'pill', outline: false },
  },
);

interface BadgeOwnProps {
  /**
   * Status style: a 6px dot in the tone colour before the label, inside the tinted
   * container.
   */
  dot?: boolean;
}

type BadgeProps = React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & BadgeOwnProps;

function Badge({
  className,
  tone,
  size,
  shape,
  outline,
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-dot={dot ? '' : undefined}
      className={cn(badgeVariants({ tone, size, shape, outline }), className)}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          data-slot="badge-dot"
          className="rounded-pill size-1.5 shrink-0 bg-current"
        />
      ) : null}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
