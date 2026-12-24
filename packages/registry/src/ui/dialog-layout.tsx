import type { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { useRef, type ReactElement, type ReactNode } from 'react';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTrigger,
  type DialogSize,
} from '@/components/ui/dialog';
import { DialogHeading, type DialogHeadingProps } from '@/components/ui/dialog-heading';

interface DialogLayoutProps extends Omit<DialogHeadingProps, 'reserveClose' | 'className'> {
  open?: DialogPrimitive.Root.Props['open'];
  defaultOpen?: DialogPrimitive.Root.Props['defaultOpen'];
  onOpenChange?: DialogPrimitive.Root.Props['onOpenChange'];
  /** Element that opens the dialog. Omit when controlling `open`. */
  trigger?: ReactElement;
  /** Width step: 440 / 560 / 720 / 1100px. Default `md`. */
  size?: DialogSize;
  /** Buttons under the body. They stay in view while the body scrolls. */
  footer?: ReactNode;
  /** Show the corner close button. Default true. */
  showCloseButton?: boolean;
  /**
   * For long dialogs that are read first: focus the dialog instead of its first
   * field, so it opens at the top and not scrolled down to that field.
   */
  openAtTop?: boolean;
  className?: string;
  children: ReactNode;
}

/** Dialog with a heading, a scrolling body and an optional footer, for content that is not one form. */
function DialogLayout({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  icon,
  iconTone,
  iconLayout,
  size,
  footer,
  showCloseButton = true,
  openAtTop = false,
  className,
  children,
}: DialogLayoutProps) {
  const popup = useRef<HTMLDivElement | null>(null);
  return (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        ref={popup}
        size={size}
        showCloseButton={showCloseButton}
        initialFocus={openAtTop ? popup : undefined}
        className={className}
      >
        <DialogHeading
          title={title}
          description={description}
          icon={icon}
          iconTone={iconTone}
          iconLayout={iconLayout}
          reserveClose={showCloseButton}
        />
        <DialogBody>{children}</DialogBody>
        {footer ? <DialogFooter>{footer}</DialogFooter> : null}
      </DialogContent>
    </Dialog>
  );
}

export { DialogLayout };
export type { DialogLayoutProps };
