import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { createContext, useContext, type ReactNode } from 'react';
import { useLocale, type Direction } from '@/lib/locale';
import { cn } from '@/lib/utils';
import { variants, type VariantProps } from '@/lib/variants';

const tabsListVariants = variants(
  // The list scrolls sideways on narrow screens instead of wrapping or clipping.
  'flex max-w-full items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:overflow-x-visible',
  {
    variants: {
      variant: {
        underline:
          'gap-1 border-b border-stroke data-[orientation=vertical]:gap-0 data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e',
        // The dashboards' track: a pill on the surface with a 1px stroke.
        pill: 'w-full gap-field rounded-pill border border-stroke bg-surface p-1 data-[orientation=vertical]:w-fit data-[orientation=vertical]:rounded-lg',
      },
    },
    defaultVariants: { variant: 'pill' },
  },
);

const tabsTriggerVariants = variants(
  [
    'relative inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap text-text-secondary select-none sm:min-h-9',
    'transition-colors motion-reduce:transition-none',
    'hover:text-text-primary data-[active]:text-text-primary',
    'focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--surface),inset_0_0_0_4px_var(--primary-highlight)]',
    'data-[disabled]:pointer-events-none data-[disabled]:text-text-inactive',
    "[--icon-size:var(--tab-icon,1rem)] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--tab-icon,1rem)",
  ],
  {
    variants: {
      variant: {
        // The indicator is a bottom border on the active tab itself, so it
        // follows the tab in both directions and while the list scrolls.
        underline:
          'text-body min-h-11 rounded-t-item -mb-px border-b-2 border-transparent px-3 hover:bg-hover-row data-[active]:text-body-strong data-[active]:border-primary data-[active]:bg-transparent data-[active]:text-primary-text sm:min-h-11 data-[disabled]:hover:bg-transparent data-[orientation=vertical]:mb-0 data-[orientation=vertical]:-me-px data-[orientation=vertical]:justify-start data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e-2 data-[orientation=vertical]:px-inline',
        pill: 'text-button-1 h-11 flex-[1_0_auto] rounded-pill px-[18px] text-button-2 data-[active]:bg-primary-light data-[active]:text-primary-text sm:h-10',
      },
    },
    defaultVariants: { variant: 'pill' },
  },
);

type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>['variant']>;

const TabsVariantContext = createContext<TabsVariant>('pill');

interface TabsProps extends Omit<TabsPrimitive.Root.Props, 'dir'> {
  variant?: TabsVariant;
  /** Text direction; defaults to the locale's. Arrow keys follow it. */
  dir?: Direction;
}

/**
 * Tabs with roving focus: Left/Right (mirrored in RTL) move between tabs,
 * Home/End jump to the ends. The list scrolls horizontally when it overflows.
 */
function Tabs({ className, variant = 'pill', dir, ...props }: TabsProps) {
  // Base UI reads direction from its own context, not <html dir>; without
  // this the arrow keys would not mirror in Arabic.
  const locale = useLocale();
  const direction = dir ?? locale.direction;
  return (
    <DirectionProvider direction={direction}>
      <TabsVariantContext value={variant}>
        <TabsPrimitive.Root
          data-slot="tabs"
          dir={direction}
          className={cn('flex flex-col gap-row data-[orientation=vertical]:flex-row', className)}
          {...props}
        />
      </TabsVariantContext>
    </DirectionProvider>
  );
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  const variant = useContext(TabsVariantContext);
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

type TabsTriggerProps = TabsPrimitive.Tab.Props & {
  /** Optional count pill after the label. */
  count?: ReactNode;
  /** `active` tints the count of the current tab only and keeps the others grey. Default `brand`. */
  countTone?: 'brand' | 'active';
};

function TabsTrigger({
  className,
  children,
  count,
  countTone = 'brand',
  ...props
}: TabsTriggerProps) {
  const variant = useContext(TabsVariantContext);
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn('group/tab', tabsTriggerVariants({ variant }), className)}
      {...props}
    >
      {children}
      {count === undefined || count === null ? null : (
        <span
          data-slot="tabs-count"
          className={cn(
            'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-pill px-1.5 text-caption-strong tabular-nums',
            countTone === 'active'
              ? 'bg-tag-neutral-container text-tag-neutral group-data-[active]/tab:bg-primary-light group-data-[active]/tab:text-primary-text'
              : 'bg-primary-light text-primary-text group-data-[active]/tab:bg-surface',
          )}
        >
          {count}
        </span>
      )}
    </TabsPrimitive.Tab>
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        'flex-1 rounded-md outline-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-highlight',
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants, tabsTriggerVariants };
export type { TabsProps, TabsTriggerProps, TabsVariant };
