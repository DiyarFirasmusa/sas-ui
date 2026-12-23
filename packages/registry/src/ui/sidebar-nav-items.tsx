import { Collapsible } from '@base-ui/react/collapsible';
import type { ComponentProps, ReactNode } from 'react';
import { ChevronDownIcon } from '@/components/ui/icons';
import { formatBadge, totalBadge, type NavItem } from '@/lib/nav-utils';
import { cn } from '@/lib/utils';

/** Props for the anchor a nav link renders; hand them to your router's `Link`. */
type NavLinkProps = ComponentProps<'a'> & { href: string };

type RenderNavLink = (props: NavLinkProps, item: NavItem) => ReactNode;

/** What every row of the navigation needs to know; built once by `SidebarNav`. */
interface NavContext {
  activeId: string | null;
  exactActive: boolean;
  expanded: readonly string[];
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
const FLAT_IDLE = `text-h5 text-sidebar-foreground ${HOVER}`;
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
      className="rounded-pill bg-primary text-label text-primary-foreground inline-flex min-w-5 shrink-0 items-center justify-center px-1.5 tabular-nums"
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

function NavNode({ item, depth, context }: { item: NavItem; depth: number; context: NavContext }) {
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
