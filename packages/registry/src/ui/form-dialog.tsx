import type { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Alert } from '@/components/ui/alert';
import { Button, type ButtonProps } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTrigger,
  type DialogSize,
} from '@/components/ui/dialog';
import {
  DialogHeading,
  type DialogIconLayout,
  type DialogIconTone,
} from '@/components/ui/dialog-heading';
import { useLabels, type Messages } from '@/lib/locale';

const messages: Messages<'submit' | 'cancel' | DiscardLabelKey> = {
  en: {
    submit: 'Save',
    cancel: 'Cancel',
    discardTitle: 'Discard changes?',
    discardDescription: 'Your unsaved changes will be lost.',
    discard: 'Discard',
    keepEditing: 'Keep editing',
  },
  ar: {
    submit: 'حفظ',
    cancel: 'إلغاء',
    discardTitle: 'تجاهل التغييرات؟',
    discardDescription: 'ستفقد التغييرات غير المحفوظة.',
    discard: 'تجاهل',
    keepEditing: 'متابعة التعديل',
  },
};

type DiscardLabelKey = 'discardTitle' | 'discardDescription' | 'discard' | 'keepEditing';

interface FormDialogProps {
  /** Width step: 420 / 640 / 900 / 1100px. Default `md`. */
  size?: DialogSize;
  open?: DialogPrimitive.Root.Props['open'];
  defaultOpen?: DialogPrimitive.Root.Props['defaultOpen'];
  onOpenChange?: DialogPrimitive.Root.Props['onOpenChange'];
  /** Element that opens the dialog. Omit when controlling `open`. */
  trigger?: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  /** Optional glyph beside or above the title, tinted by `iconTone`. */
  icon?: ReactNode;
  iconTone?: DialogIconTone;
  iconLayout?: DialogIconLayout;
  /** Adds the close button at the top end corner. Default false. */
  showCloseButton?: boolean;
  /** The form fields. */
  children: ReactNode;
  /**
   * Runs on submit (after `preventDefault`), e.g. `form.handleSubmit(save)`.
   * The dialog never closes by itself: close it (set `open` to false) once
   * the save succeeded, so a failed save keeps the user's input.
   */
  onSubmit: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  /** Shows the spinner on the submit button and blocks repeat submits and dismissal. */
  isSubmitting?: boolean;
  /** `false` disables the submit button and ignores Enter, e.g. until the form is valid. Default true. */
  canSubmit?: boolean;
  /** Form-level failure shown above the fields. */
  error?: ReactNode;
  submitLabel?: string;
  /** Look of the submit button, e.g. `destructive` for a rejection. Default `default`. */
  submitVariant?: ButtonProps['variant'];
  cancelLabel?: string;
  /** Extra footer content after the submit and cancel buttons. */
  footerExtra?: ReactNode;
  /** `id` of the `<form>`, for a control outside it. */
  formId?: string;
  /** Ask before closing a dialog whose fields were edited. */
  confirmDiscard?: boolean;
  /**
   * Whether the form has unsaved edits. Defaults to "the user typed or changed
   * a native field"; pass react-hook-form's `formState.isDirty` for custom controls.
   */
  isDirty?: boolean;
  /** Wording of the question `confirmDiscard` asks. */
  discardLabels?: Partial<Record<DiscardLabelKey, string>>;
  className?: string;
}

/** Dialog around a `<form>` with a cancel/submit footer and an optional discard guard. */
function FormDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  icon,
  iconTone,
  iconLayout,
  showCloseButton = false,
  children,
  onSubmit,
  isSubmitting = false,
  canSubmit = true,
  error,
  submitLabel,
  submitVariant,
  cancelLabel,
  footerExtra,
  formId,
  confirmDiscard = false,
  isDirty,
  discardLabels,
  size,
  className,
}: FormDialogProps) {
  const labels = useLabels(messages, {
    ...(submitLabel ? { submit: submitLabel } : {}),
    ...(cancelLabel ? { cancel: cancelLabel } : {}),
    ...discardLabels,
  });
  const [typed, setTyped] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const actions = useRef<DialogPrimitive.Root.Actions | null>(null);
  const dirty = isDirty ?? typed;
  const shouldAsk = confirmDiscard && dirty;

  // Closing from outside (after a successful save) must not leave the next opening "dirty".
  useEffect(() => {
    if (open === false) {
      setTyped(false);
    }
  }, [open]);

  const handleOpenChange: NonNullable<DialogPrimitive.Root.Props['onOpenChange']> = (
    next,
    details,
  ) => {
    if (next) {
      onOpenChange?.(next, details);
      return;
    }
    if (isSubmitting) {
      details.cancel();
      return;
    }
    if (shouldAsk && details.reason !== 'imperative-action') {
      details.cancel();
      setDiscardOpen(true);
      return;
    }
    setTyped(false);
    onOpenChange?.(next, details);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !canSubmit) {
      return;
    }
    void onSubmit(event);
  };

  return (
    <>
      <Dialog
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actions}
      >
        {trigger ? <DialogTrigger render={trigger} /> : null}
        <DialogContent showCloseButton={showCloseButton} size={size} className={className}>
          <form
            id={formId}
            data-slot="form-dialog-form"
            // The fields show the form's own messages; the browser's bubbles
            // would pre-empt them in another language.
            noValidate
            aria-busy={isSubmitting || undefined}
            onSubmit={submit}
            onInput={() => {
              setTyped(true);
            }}
            onChange={() => {
              setTyped(true);
            }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <DialogHeading
              title={title}
              description={description}
              icon={icon}
              iconTone={iconTone}
              iconLayout={iconLayout}
              reserveClose={showCloseButton}
            />
            <DialogBody className="gap-row flex flex-col">
              {error ? <Alert variant="danger" description={error} /> : null}
              {children}
            </DialogBody>
            <DialogFooter>
              <Button
                type="submit"
                variant={submitVariant}
                loading={isSubmitting}
                disabled={!canSubmit}
              >
                {labels.submit}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => {
                  // A real close request, so the discard guard applies to Cancel too.
                  if (shouldAsk) {
                    setDiscardOpen(true);
                  } else {
                    actions.current?.close();
                  }
                }}
              >
                {labels.cancel}
              </Button>
              {footerExtra}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {confirmDiscard ? (
        <ConfirmDialog
          open={discardOpen}
          onOpenChange={setDiscardOpen}
          destructive
          title={labels.discardTitle}
          description={labels.discardDescription}
          confirmLabel={labels.discard}
          cancelLabel={labels.keepEditing}
          onConfirm={() => {
            setTyped(false);
            setDiscardOpen(false);
            actions.current?.close();
          }}
        />
      ) : null}
    </>
  );
}

export { FormDialog };
export type { FormDialogProps };
