import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DetailRowProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode;
  children: ReactNode;
}

function DetailRow({ label, children, className, ...props }: DetailRowProps) {
  return (
    <div
      data-slot="detail-row"
      className={cn('flex items-start gap-row border-b border-stroke py-2.5', className)}
      {...props}
    >
      <dt className="text-body-sm text-text-secondary w-37.5 shrink-0">{label}</dt>
      <dd className="text-body-strong text-text-primary min-w-0 flex-1">{children}</dd>
    </div>
  );
}

export { DetailRow };
export type { DetailRowProps };
