import type { ReactNode } from 'react';
import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDownIcon } from '@/components/ui/icons';
import { topbarChip } from '@/components/ui/topbar';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'accountOf'> = {
  en: { accountOf: 'Account menu for {name}' },
  ar: { accountOf: 'قائمة حساب {name}' },
};

interface TopbarAccountProps {
  name: string;
  /** Role (and unit) shown under the name; the name and role hide below `md`. */
  role?: string;
  /** Longer line in the menu header, e.g. "Warehouse manager • Main depot". */
  detail?: string;
  avatarSrc?: string;
  /** Menu entries: `DropdownMenuItem`s and separators. */
  children: ReactNode;
  /** Replaces the button's name; keep the visible name and role in it. */
  label?: string;
  /** Borderless trigger with a round avatar, beside `quiet` icon buttons. */
  quiet?: boolean;
  className?: string;
}

/**
 * The signed-in user in the top bar: a soft chip with the avatar, name and
 * role that opens the account menu (its header repeats the name). Pair it with
 * `ShellAccountItems` from the shell blocks, or pass your own entries.
 */
function TopbarAccount({
  name,
  role,
  detail,
  avatarSrc,
  children,
  label,
  quiet = false,
  className,
}: TopbarAccountProps) {
  const labels = useLabels(messages);
  const [before = '', after = ''] = labels.accountOf.split('{name}');
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="topbar-account"
        aria-label={label}
        className={cn(
          topbarChip(quiet ? 'quiet-account' : 'account'),
          'min-w-0 text-start',
          className,
        )}
      >
        <span aria-hidden="true" className="contents">
          <Avatar
            name={name}
            src={avatarSrc}
            size="sm"
            className={quiet ? 'size-9' : 'rounded-md'}
          />
        </span>
        <span className="sr-only">{before}</span>{' '}
        <span className="flex min-w-0 flex-col leading-tight max-md:sr-only">
          <span
            dir="auto"
            className="text-button-2 truncate [text-align:-webkit-match-parent] supports-[text-align:match-parent]:[text-align:match-parent]"
          >
            {name}
          </span>{' '}
          {role ? (
            <span
              dir="auto"
              className="text-b3 text-text-secondary truncate [text-align:-webkit-match-parent] supports-[text-align:match-parent]:[text-align:match-parent]"
            >
              {role}
            </span>
          ) : null}
        </span>
        {after ? <span className="sr-only">{after}</span> : null}
        <ChevronDownIcon className="text-text-secondary max-md:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-inline py-field flex flex-col gap-1">
            <span
              dir="auto"
              className="text-h4 text-text-primary [text-align:-webkit-match-parent] supports-[text-align:match-parent]:[text-align:match-parent]"
            >
              {name}
            </span>
            {(detail ?? role) ? (
              <span
                dir="auto"
                className="text-b3 text-text-secondary [text-align:-webkit-match-parent] supports-[text-align:match-parent]:[text-align:match-parent]"
              >
                {detail ?? role}
              </span>
            ) : null}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { TopbarAccount };
export type { TopbarAccountProps };
