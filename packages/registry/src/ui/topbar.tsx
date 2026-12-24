import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TopbarChipKind = 'icon' | 'text' | 'account' | 'quiet' | 'quiet-account';

const CHIP_BASE =
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-field whitespace-nowrap text-button-2 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default';

const CHIP_TONE: Record<TopbarChipKind, string> = {
  icon: 'size-9 rounded-md border border-stroke bg-surface text-text-primary hover:border-primary hover:bg-hover-row hover:text-primary focus-visible:outline-primary',
  text: 'h-9 rounded-md px-2.5 text-text-primary hover:bg-hover-row focus-visible:outline-primary',
  account:
    'h-11 max-w-60 gap-2.5 rounded-md border border-stroke bg-surface-dim px-2 text-text-primary hover:border-primary focus-visible:outline-primary',
  quiet:
    'size-10 rounded-control text-text-secondary hover:bg-hover-row focus-visible:outline-primary-highlight [&>svg]:size-5',
  'quiet-account':
    'h-10 max-w-75 rounded-control px-field -mx-field text-text-primary hover:bg-hover-row focus-visible:outline-primary-highlight',
};

/**
 * Class names of a top bar control: a 36px chip (44px for the account), or the
 * borderless 40px `quiet` look. Use it on any trigger you add.
 */
function topbarChip(kind: TopbarChipKind = 'icon'): string {
  return cn(CHIP_BASE, CHIP_TONE[kind]);
}

interface TopbarProps extends Omit<ComponentProps<'header'>, 'title'> {
  /** Page or product title; truncates rather than wrapping. */
  title?: ReactNode;
  /** Controls at the end: theme, language, notifications, account. */
  actions?: ReactNode;
  /** Content at the start before the title, such as a search field. */
  leading?: ReactNode;
}

/**
 * Sticky top bar: a title with an accent, a leading slot and an actions slot,
 * on a blurred surface; hidden on phones, where the shell's phone header
 * replaces it. The title is not a heading: render your page's own `<h1>` in
 * the content.
 */
function Topbar({ title, actions, leading, className, children, ...props }: TopbarProps) {
  return (
    <header
      data-slot="topbar"
      className={cn(
        'sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between gap-field border-b border-primary/5 bg-surface/92 px-4 text-text-primary backdrop-blur-sm max-md:hidden md:px-7',
        className,
      )}
      {...props}
    >
      {leading}
      {title ? (
        <div className="gap-field flex min-w-0 flex-1 items-center">
          <span
            aria-hidden="true"
            className="rounded-pill from-gold to-primary h-5 w-[3px] shrink-0 bg-linear-to-b"
          />
          <div dir="auto" className="text-h4 min-w-0 truncate">
            {title}
          </div>
        </div>
      ) : (
        <div className="flex-1" />
      )}
      {children}
      {actions ? <div className="gap-field flex shrink-0 items-center">{actions}</div> : null}
    </header>
  );
}

export { Topbar, topbarChip };
export type { TopbarChipKind, TopbarProps };
