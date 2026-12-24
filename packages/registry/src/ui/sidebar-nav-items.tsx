import { Collapsible } from '@base-ui/react/collapsible';
import { isValidElement, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDownIcon } from '@/components/ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { flattenNavItems, formatBadge, totalBadge, type NavItem } from '@/lib/nav-utils';
import { cn } from '@/lib/utils';

/** Props for the anchor a nav link renders; hand them to your router's `Link`. */
type NavLinkProps = ComponentProps<'a'> & { href: string };

type RenderNavLink = (props: NavLinkProps, item: NavItem) => ReactNode;

/** What every row of the navigation needs to know; built once by `SidebarNav`. */
interface NavContext {
  activeId: string | null;
  exactActive: boolean;
  expanded: readonly string[];
  /** The sidebar is an icon rail. */
  collapsed?: boolean;
  renderLink: RenderNavLink;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
  onNavigate: (item: NavItem) => void;
  toggleLabel: string;
}

const FOCUS_RING =
  'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sidebar-ring';
const HOVER = 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground';

const ROW = `flex min-w-0 items-center border border-transparent transition-colors ${FOCUS_RING}`;
/** Row: 40px, flat, the current page takes the selected pill. */
const FLAT_ROW = `${ROW} h-10 gap-3 rounded-md px-3 text-start`;
const FLAT_IDLE = `text-h5 [font-weight:var(--nav-item-weight,600)]! text-(color:--nav-item,var(--sidebar-foreground)) ${HOVER}`;
const FLAT_ACTIVE = 'text-h5 bg-sidebar-selected text-sidebar-selected-foreground';
const DISABLED = 'pointer-events-none opacity-50';

function rowClasses(active: boolean): string {
  return cn(FLAT_ROW, active ? FLAT_ACTIVE : FLAT_IDLE);
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) {
    return null;
  }
  return (
    <span
      data-slot="sidebar-badge"
      className="rounded-pill text-label inline-flex min-w-5 shrink-0 items-center justify-center bg-(--nav-badge,var(--primary)) px-1.5 text-(color:--nav-badge-foreground,var(--primary-foreground)) tabular-nums in-aria-[current]:bg-(--nav-badge-active,var(--nav-badge,var(--primary))) in-aria-[current]:text-(color:--nav-badge-active-foreground,var(--nav-badge-foreground,var(--primary-foreground)))"
    >
      {formatBadge(count)}
    </span>
  );
}

function RowContent({ item, count, depth }: { item: NavItem; count: number; depth: number }) {
  return (
    <>
      {item.icon && depth === 0 ? (
        <span className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-5">
          {item.icon}
        </span>
      ) : null}
      <span dir="auto" className="min-w-0 flex-1 truncate">
        {item.label}
      </span>
      <CountBadge count={count} />
    </>
  );
}

function ItemLink({ item, depth, context }: { item: NavItem; depth: number; context: NavContext }) {
  const active = context.activeId === item.id;
  const className = cn(rowClasses(active), item.disabled && DISABLED);
  if (item.href === undefined || item.disabled) {
    return (
      <span aria-disabled={item.disabled || undefined} className={className}>
        <RowContent item={item} count={item.badge ?? 0} depth={depth} />
      </span>
    );
  }
  return context.renderLink(
    {
      href: item.href,
      className,
      'aria-current': active ? (context.exactActive ? 'page' : 'location') : undefined,
      onClick: () => {
        context.onNavigate(item);
      },
      children: (
        <>
          <RowContent item={item} count={item.badge ?? 0} depth={depth} />
        </>
      ),
    },
    item,
  );
}

function ItemGroup({
  item,
  depth,
  context,
}: {
  item: NavItem;
  depth: number;
  context: NavContext;
}) {
  const open = context.expanded.includes(item.id);
  const count = open ? (item.badge ?? 0) : totalBadge(item);
  const chevron = (
    <ChevronDownIcon
      className={cn(
        'shrink-0 text-sidebar-foreground/70 transition-transform duration-200 ease-out motion-reduce:transition-none',
        open && 'rotate-180',
      )}
    />
  );

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={() => {
        context.onToggle(item.id);
      }}
      className="flex flex-col gap-1"
    >
      {item.href !== undefined && !item.disabled ? (
        <div className="flex items-center rounded-md">
          <div className="min-w-0 flex-1">
            <ItemLink item={{ ...item, badge: count }} depth={depth} context={context} />
          </div>
          <Collapsible.Trigger
            aria-label={`${context.toggleLabel} ${item.label}`}
            className={cn(
              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors',
              HOVER,
              FOCUS_RING,
            )}
          >
            {chevron}
          </Collapsible.Trigger>
        </div>
      ) : (
        <Collapsible.Trigger
          disabled={item.disabled}
          className={cn(rowClasses(false), 'w-full', item.disabled && DISABLED)}
        >
          <RowContent item={item} count={count} depth={depth} />
          {chevron}
        </Collapsible.Trigger>
      )}
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none">
        <ul className="border-sidebar-border ms-[22px] flex flex-col gap-1 border-s">
          {(item.children ?? []).map((child) => (
            <NavNode key={child.id} item={child} depth={depth + 1} context={context} />
          ))}
        </ul>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

const RAIL_ROW = 'relative w-10 justify-center gap-0 px-0';

/** The icon of a rail row, with a dot when something waits behind it. */
function RailIcon({ item }: { item: NavItem }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-5"
      >
        {item.icon ?? item.label.slice(0, 1)}
      </span>
      {totalBadge(item) > 0 ? (
        <span
          aria-hidden="true"
          data-slot="sidebar-rail-dot"
          className="bg-sidebar-ring absolute end-1.5 top-1.5 size-2 rounded-full"
        />
      ) : null}
    </>
  );
}

/** The name a rail row announces: its label, and the count when there is one. */
function railName(item: NavItem): string {
  const count = totalBadge(item);
  return count > 0 ? `${item.label} (${formatBadge(count)})` : item.label;
}

function RailLink({ item, context }: { item: NavItem; context: NavContext }) {
  const active = context.activeId === item.id;
  const className = cn(rowClasses(active), RAIL_ROW, item.disabled && DISABLED);
  const row =
    item.href === undefined || item.disabled ? (
      <span
        role="img"
        aria-label={railName(item)}
        aria-disabled={item.disabled || undefined}
        className={className}
      >
        <RailIcon item={item} />
      </span>
    ) : (
      context.renderLink(
        {
          href: item.href,
          className,
          'aria-label': railName(item),
          'aria-current': active ? (context.exactActive ? 'page' : 'location') : undefined,
          onClick: () => {
            context.onNavigate(item);
          },
          children: <RailIcon item={item} />,
        },
        item,
      )
    );
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>{row}</TooltipTrigger>
      <TooltipContent side="inline-end">{item.label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The router's link for a menu entry. It carries its own content, because a
 * render element's children win over the menu item's. A disabled entry is no link.
 */
function menuLink(entry: NavItem, context: NavContext): ReactElement | undefined {
  if (entry.disabled) {
    return undefined;
  }
  const active = entry.id === context.activeId;
  const link = context.renderLink(
    {
      href: entry.href ?? '',
      'aria-current': active ? (context.exactActive ? 'page' : 'location') : undefined,
      onClick: () => {
        context.onNavigate(entry);
      },
      children: <RowContent item={entry} count={entry.badge ?? 0} depth={1} />,
    },
    entry,
  );
  return isValidElement(link) ? link : undefined;
}

function RailMenu({ item, context }: { item: NavItem; context: NavContext }) {
  const children = item.children ?? [];
  const links = [
    ...(item.href === undefined ? [] : [{ ...item, children: undefined }]),
    ...flattenNavItems(children),
  ].filter((entry) => entry.href !== undefined);
  const active = links.some((entry) => entry.id === context.activeId);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={railName(item)}
        title={item.label}
        disabled={item.disabled}
        className={cn(rowClasses(active), RAIL_ROW, item.disabled && DISABLED)}
      >
        <RailIcon item={item} />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="inline-end" align="start" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
          {links.map((entry) => (
            <DropdownMenuItem
              key={entry.id}
              disabled={entry.disabled}
              className={cn(entry.id === context.activeId && 'bg-primary-light')}
              render={menuLink(entry, context)}
            >
              {entry.disabled ? (
                <RowContent item={entry} count={entry.badge ?? 0} depth={1} />
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NavNode({ item, depth, context }: { item: NavItem; depth: number; context: NavContext }) {
  if (context.collapsed) {
    return (
      <li>
        {item.children && item.children.length > 0 ? (
          <RailMenu item={item} context={context} />
        ) : (
          <RailLink item={item} context={context} />
        )}
      </li>
    );
  }
  return (
    <li>
      {item.children && item.children.length > 0 ? (
        <ItemGroup item={item} depth={depth} context={context} />
      ) : (
        <ItemLink item={item} depth={depth} context={context} />
      )}
    </li>
  );
}

export { CountBadge, ItemLink, NavNode };
export type { NavContext, NavLinkProps, RenderNavLink };
