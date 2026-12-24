import type { ComponentProps, ReactNode } from 'react';
import { CheckIcon, ClockIcon, CloseIcon, MinusIcon } from '@/components/ui/icons';
import { useLabels, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';
import { variants } from '@/lib/variants';

type ApprovalStepStatus = 'done' | 'current' | 'pending' | 'rejected';

const messages: Messages<ApprovalStepStatus> = {
  en: {
    done: 'Approved',
    current: 'Awaiting action',
    pending: 'Pending',
    rejected: 'Rejected',
  },
  ar: {
    done: 'تمت الموافقة',
    current: 'بانتظار الإجراء',
    pending: 'قيد الانتظار',
    rejected: 'مرفوضة',
  },
};

const markerVariants = variants(
  'flex size-6 shrink-0 items-center justify-center rounded-full [&>svg]:size-3.5',
  {
    variants: {
      status: {
        done: 'bg-success-container text-success',
        current: 'bg-warning-container text-warning',
        pending: 'bg-surface-dim text-text-muted',
        rejected: 'bg-danger-container text-danger',
      },
    },
  },
);

const detailVariants = variants('text-caption', {
  variants: {
    status: {
      done: 'text-text-secondary',
      current: 'text-warning',
      pending: 'text-text-muted',
      rejected: 'text-danger',
    },
  },
});

const icons: Record<ApprovalStepStatus, ReactNode> = {
  done: <CheckIcon />,
  current: <ClockIcon />,
  pending: <MinusIcon />,
  rejected: <CloseIcon />,
};

interface ApprovalStepProps extends Omit<ComponentProps<'li'>, 'title'> {
  status: ApprovalStepStatus;
  title: ReactNode;
  detail?: ReactNode;
  showLine?: boolean;
  statusLabel?: string;
  /** Extra lines or actions under the detail. */
  children?: ReactNode;
}

function ApprovalStep({
  status,
  title,
  detail,
  showLine = true,
  statusLabel,
  className,
  children,
  ...props
}: ApprovalStepProps) {
  const labels = useLabels(messages);
  return (
    <li
      data-slot="approval-step"
      data-status={status}
      aria-current={status === 'current' ? 'step' : undefined}
      className={cn('flex min-h-12 gap-3', className)}
      {...props}
    >
      <div className="flex w-6 shrink-0 flex-col items-center gap-1">
        <span aria-hidden="true" className={markerVariants({ status })}>
          {icons[status]}
        </span>
        {showLine ? (
          <span
            aria-hidden="true"
            data-slot="approval-step-line"
            className="bg-stroke-strong w-0.5 flex-1 rounded-full"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col pb-2">
        <span className="sr-only">{statusLabel ?? labels[status]}: </span>
        <p className="text-body text-text-primary">{title}</p>
        {detail ? <p className={detailVariants({ status })}>{detail}</p> : null}
        {children}
      </div>
    </li>
  );
}

export { ApprovalStep };
export type { ApprovalStepProps, ApprovalStepStatus };
