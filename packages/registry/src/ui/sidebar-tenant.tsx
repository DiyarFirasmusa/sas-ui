import type { ComponentProps, ReactNode } from 'react';
import { BuildingIcon } from '@/components/ui/icons';
import { useSidebar } from '@/components/ui/sidebar';
import { SidebarRailTooltip } from '@/components/ui/sidebar-rail-tooltip';
import { cn } from '@/lib/utils';

interface SidebarTenantProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** What the block is: "Workspace", "Current entity". */
  label: string;
  /** The workspace, warehouse or tenant the user is in. */
  name: string;
  /** Glyph for the rail tile. Defaults to a building. */
  icon?: ReactNode;
}

/**
 * The workspace the user is in, under the brand: a tinted card with a small label over the name, and a single icon tile with a
 * tooltip in the rail.
 */
function SidebarTenant({ label, name, icon, className, ...props }: SidebarTenantProps) {
  const { collapsed } = useSidebar();

  if (collapsed) {
    const text = `${label}: ${name}`;
    return (
      <div data-slot="sidebar-tenant" className={cn('flex justify-center', className)} {...props}>
        <SidebarRailTooltip
          label={text}
          render={
            <span
              role="img"
              aria-label={text}
              className="border-sidebar-border bg-sidebar-accent inline-flex rounded-xl border p-[3px]"
            />
          }
        >
          <span className="bg-sidebar-accent text-sidebar-accent-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-lg [&>svg]:size-5">
            {icon ?? <BuildingIcon />}
          </span>
        </SidebarRailTooltip>
      </div>
    );
  }

  return (
    <div
      data-slot="sidebar-tenant"
      className={cn('flex flex-col gap-1 rounded-xl bg-sidebar-accent p-3', className)}
      {...props}
    >
      <p className="text-b3 text-sidebar-foreground/70">{label}</p>
      <p dir="auto" className="text-label line-clamp-2 wrap-break-word">
        {name}
      </p>
    </div>
  );
}

export { SidebarTenant };
export type { SidebarTenantProps };
