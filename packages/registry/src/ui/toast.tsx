import type { CSSProperties, ReactNode } from 'react';
import { Toaster as Sonner, toast, type ExternalToast, type ToasterProps } from 'sonner';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon,
  LoaderIcon,
  XCircleIcon,
} from '@/components/ui/icons';
import { useLabels, useLocale, type Messages } from '@/lib/locale';
import { cn } from '@/lib/utils';

const messages: Messages<'notifications' | 'close'> = {
  en: { notifications: 'Notifications', close: 'Close notification' },
  ar: { notifications: 'الإشعارات', close: 'إغلاق الإشعار' },
};

type PhysicalPosition = NonNullable<ToasterProps['position']>;

/** Logical placement: `end` is the right edge in LTR and the left edge in RTL. */
type LogicalPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

/** Logical, or physical (`top-left`, `bottom-right`…) when the app must pin a corner in both directions. */
type ToastPosition = LogicalPosition | PhysicalPosition;

function isPhysical(position: ToastPosition): position is PhysicalPosition {
  return /-(?:left|right)$/.test(position) || position.endsWith('-center');
}

/**
 * sonner only knows physical sides, so a logical choice is resolved per
 * direction; a physical one is passed through untouched.
 */
function resolvePosition(position: ToastPosition, direction: 'ltr' | 'rtl'): PhysicalPosition {
  if (isPhysical(position)) {
    return position;
  }
  const vertical = position.startsWith('top') ? 'top' : 'bottom';
  const atEnd = position.endsWith('end');
  const right = direction === 'rtl' ? !atEnd : atEnd;
  return `${vertical}-${right ? 'right' : 'left'}`;
}

type ToasterStyle = CSSProperties & Record<`--${string}`, string>;

/** sonner themes itself through these variables; every one maps to a SAS token. */
const toasterStyle: ToasterStyle = {
  fontFamily: 'var(--font-sans)',
  '--normal-bg': 'var(--surface-elevated)',
  '--normal-text': 'var(--text-primary)',
  '--normal-border': 'var(--stroke)',
  '--success-bg': 'var(--surface-elevated)',
  '--success-text': 'var(--text-primary)',
  '--success-border': 'var(--stroke)',
  '--info-bg': 'var(--surface-elevated)',
  '--info-text': 'var(--text-primary)',
  '--info-border': 'var(--stroke)',
  '--warning-bg': 'var(--surface-elevated)',
  '--warning-text': 'var(--text-primary)',
  '--warning-border': 'var(--stroke)',
  '--error-bg': 'var(--surface-elevated)',
  '--error-text': 'var(--text-primary)',
  '--error-border': 'var(--stroke)',
  '--border-radius': 'var(--radius)',
};

/** `tinted`: each kind in its own soft colour, like an `Alert`, with no border. */
const tintedStyle: ToasterStyle = {
  '--success-bg': 'var(--success-container)',
  '--success-border': 'transparent',
  '--info-bg': 'var(--info-container)',
  '--info-border': 'transparent',
  '--warning-bg': 'var(--warning-container)',
  '--warning-border': 'transparent',
  '--error-bg': 'var(--danger-container)',
  '--error-border': 'transparent',
};

/** The dashboards' toast: surface, 1px stroke, the app radius, the large shadow. */
const toastClassNames = {
  toast:
    'gap-inline rounded-lg border border-stroke bg-surface px-row py-inline text-b1 text-text-primary shadow-large',
  title: 'text-button-1',
  description: 'text-b3 text-text-secondary',
  icon: 'inline-flex shrink-0 items-center justify-center',
};

interface ToasterComponentProps extends Omit<
  ToasterProps,
  'position' | 'dir' | 'icons' | 'theme' | 'containerAriaLabel'
> {
  /**
   * Default `bottom-end`: the bottom-right corner in LTR, bottom-left in RTL.
   * A physical value (`bottom-right`) stays on that corner in both directions.
   */
  position?: ToastPosition;
  /** Tint each kind of toast like an `Alert`, with a 20px icon. Default false. */
  tinted?: boolean;
  /** Accessible name of the notifications region. */
  label?: string;
  /** Accessible name of each toast's close button (only shown with `closeButton`). */
  closeLabel?: string;
}

/**
 * Mount once near the root of the app, then call `notify` from anywhere.
 * Colours come from the active preset's tokens, so dark mode and presets
 * need no extra configuration.
 */
function Toaster({
  position = 'bottom-end',
  label,
  closeLabel,
  tinted = false,
  style,
  toastOptions,
  ...props
}: ToasterComponentProps) {
  const { direction } = useLocale();
  const labels = useLabels(messages, {
    ...(label ? { notifications: label } : {}),
    ...(closeLabel ? { close: closeLabel } : {}),
  });
  const glyph = tinted ? 'size-5' : 'size-4';
  return (
    <Sonner
      richColors={tinted}
      dir={direction}
      position={resolvePosition(position, direction)}
      containerAriaLabel={labels.notifications}
      toastOptions={{
        closeButtonAriaLabel: labels.close,
        ...toastOptions,
        classNames: {
          ...toastClassNames,
          ...toastOptions?.classNames,
          toast: cn(toastClassNames.toast, toastOptions?.classNames?.toast),
        },
      }}
      icons={{
        success: <CheckCircleIcon className={cn('text-success', glyph)} />,
        info: <InfoIcon className={cn('text-info', glyph)} />,
        warning: <AlertTriangleIcon className={cn('text-warning', glyph)} />,
        error: <XCircleIcon className={cn('text-danger', glyph)} />,
        loading: (
          <LoaderIcon
            className={cn('text-text-muted animate-spin motion-reduce:animate-none', glyph)}
          />
        ),
      }}
      style={{ ...toasterStyle, ...(tinted ? tintedStyle : null), ...style }}
      {...props}
    />
  );
}

interface NotifyPromiseMessages<Data> {
  loading: ReactNode;
  success: ReactNode | ((data: Data) => ReactNode);
  error: ReactNode | ((error: unknown) => ReactNode);
}

/** Typed entry points to the toaster. Each returns the toast id (usable with `dismiss`). */
const notify = {
  success: (message: ReactNode, options?: ExternalToast) => toast.success(message, options),
  error: (message: ReactNode, options?: ExternalToast) => toast.error(message, options),
  warning: (message: ReactNode, options?: ExternalToast) => toast.warning(message, options),
  info: (message: ReactNode, options?: ExternalToast) => toast.info(message, options),
  /**
   * Shows a loading toast that turns into success or error when the promise
   * settles. Returns the same promise, so callers can still await or catch it.
   */
  promise: <Data,>(
    promise: Promise<Data>,
    outcome: NotifyPromiseMessages<Data>,
    options?: Omit<ExternalToast, 'description'>,
  ): Promise<Data> => {
    toast.promise(promise, { ...options, ...outcome });
    return promise;
  },
  dismiss: (id?: number | string) => toast.dismiss(id),
};

export { notify, resolvePosition, Toaster };
export type { NotifyPromiseMessages, ToastPosition, ToasterComponentProps };
