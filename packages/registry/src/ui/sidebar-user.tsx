import type { ReactNode } from 'react';
import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronsUpDownIcon } from '@/components/ui/icons';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

interface SidebarUserProps {
  name: string;
  /** Role or e-mail under the name. */
  subtitle?: string;
  avatarSrc?: string;
  /** Menu entries: `DropdownMenuItem`s, separators, sub-menus. */
  children: ReactNode;
  /** Render only in the phone drawer: the account stays in the topbar on desktop. */
  drawerOnly?: boolean;
  /** Plain footer: a white round avatar with no initials and no chevron. */
  plain?: boolean;
  className?: string;
}

/**
 * The signed-in user as a block at the bottom of the sidebar: avatar, name and
 * role on a ghost row that opens the account menu upwards.
 */
function SidebarUser({
  name,
  subtitle,
  avatarSrc,
  children,
  drawerOnly = false,
  plain = false,
  className,
}: SidebarUserProps) {
  const { variant } = useSidebar();
  if (drawerOnly && variant !== 'drawer') {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="sidebar-user"
        className={cn(
          'flex w-full min-w-0 items-center gap-3 rounded-control px-2 py-2 text-start text-sidebar-foreground transition-colors outline-none',
          'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sidebar-ring',
          className,
        )}
      >
        <Avatar
          name={name}
          src={avatarSrc}
          size="sm"
          className={plain ? 'size-9 *:bg-white! *:text-transparent!' : 'rounded-md'}
        />
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span dir="auto" className="text-h5 truncate [text-align:match-parent]">
            {name}
          </span>
          {subtitle ? (
            <span
              dir="auto"
              className="text-b3 text-sidebar-foreground/70 truncate [text-align:match-parent]"
            >
              {subtitle}
            </span>
          ) : null}
        </span>
        {plain ? null : <ChevronsUpDownIcon className="text-sidebar-foreground/50" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="min-w-60">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { SidebarUser };
export type { SidebarUserProps };
