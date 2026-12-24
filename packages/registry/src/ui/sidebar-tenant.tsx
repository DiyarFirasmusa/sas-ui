import type { ComponentProps } from 'react';
import { useSidebar } from '@/components/ui/sidebar';
import { SidebarInfoCard } from '@/components/ui/sidebar-info-card';

interface SidebarTenantProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** What the block is: "Workspace", "Current entity". */
  label: string;
  /** The workspace, warehouse or tenant the user is in. */
  name: string;
  /** Extra detail after the label, e.g. a city. */
  detail?: string;
}

/** The workspace the user is in, under the brand, as the sidebar's info card; hidden in the icon rail. */
function SidebarTenant({ label, name, detail, className, ...props }: SidebarTenantProps) {
  const { collapsed = false } = useSidebar();
  if (collapsed) {
    return null;
  }
  return (
    <SidebarInfoCard
      className={className}
      title={name}
      subtitle={[label, detail].filter(Boolean).join(' · ')}
      {...props}
    />
  );
}

export { SidebarTenant };
export type { SidebarTenantProps };
