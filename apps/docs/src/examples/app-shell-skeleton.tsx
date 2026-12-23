import { AppShellSkeleton, SidebarSkeleton } from '@/components/ui/app-shell-skeleton';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Default',
    description: 'The frame of `AppShell` while the session loads.',
    render: () => (
      <div className="border-stroke h-[32rem] w-full overflow-hidden rounded-lg border">
        <AppShellSkeleton className="h-full" />
      </div>
    ),
  },
  {
    title: 'With sidebar blocks',
    description:
      'Add a block for everything the real sidebar shows above or below its navigation, so the rows line up.',
    render: () => (
      <div className="border-stroke h-[32rem] w-full overflow-hidden rounded-lg border">
        <AppShellSkeleton
          className="h-full"
          navRows={5}
          sidebarHeader={<SidebarSkeleton className="h-16 w-full rounded-xl" />}
          sidebarFooter={<SidebarSkeleton className="h-13 w-full" />}
        />
      </div>
    ),
  },
];
