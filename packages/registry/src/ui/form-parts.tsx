import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Slot } from '@/lib/slot';
import { cn } from '@/lib/utils';

/**
 * Composable react-hook-form fields: `Form` (the provider), `FormField` (a
 * `Controller`), and the `FormItem` / `FormLabel` / `FormControl` /
 * `FormDescription` / `FormMessage` parts that wire ids and ARIA between them.
 * Reach for it when a field needs its own layout; for the common
 * label-over-control shape use `form` / `form-fields`. It looks like `Field`.
 */
const Form = FormProvider;

const FormFieldContext = createContext<string | null>(null);

interface FormItemState {
  id: string;
  hasDescription: boolean;
  setHasDescription: (mounted: boolean) => void;
}

const FormItemContext = createContext<FormItemState>({
  id: '',
  hasDescription: false,
  setHasDescription: () => {},
});

function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return (
    <FormFieldContext.Provider value={props.name}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
}

function useFormField() {
  const name = useContext(FormFieldContext);
  const item = useContext(FormItemContext);
  if (name === null) {
    throw new Error('useFormField should be used within <FormField>');
  }
  const { getFieldState } = useFormContext();
  const formState = useFormState({ name });
  return {
    id: item.id,
    name,
    formItemId: `${item.id}-form-item`,
    formDescriptionId: `${item.id}-form-item-description`,
    formMessageId: `${item.id}-form-item-message`,
    ...getFieldState(name, formState),
  };
}

function FormItem({ className, ...props }: ComponentProps<'div'>) {
  const id = useId();
  const [hasDescription, setHasDescription] = useState(false);
  return (
    <FormItemContext.Provider value={{ id, hasDescription, setHasDescription }}>
      <div data-slot="form-item" className={cn('flex flex-col gap-field', className)} {...props} />
    </FormItemContext.Provider>
  );
}

function FormLabel({ className, ...props }: ComponentProps<typeof Label>) {
  const { error, formItemId } = useFormField();
  return (
    <Label
      data-slot="form-label"
      data-error={!!error}
      className={cn('data-[error=true]:text-danger', className)}
      htmlFor={formItemId}
      {...props}
    />
  );
}

/** Puts the id and ARIA state of the field on its single child, the control. */
function FormControl(props: HTMLAttributes<HTMLElement> & { children?: ReactNode }) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField();
  const { hasDescription } = useContext(FormItemContext);
  const describedBy = [hasDescription ? formDescriptionId : null, error ? formMessageId : null]
    .filter(Boolean)
    .join(' ');
  return (
    <Slot
      data-slot="form-control"
      id={formItemId}
      aria-describedby={describedBy || undefined}
      aria-invalid={!!error}
      {...props}
    />
  );
}

function FormDescription({ className, ...props }: ComponentProps<'p'>) {
  const { formDescriptionId } = useFormField();
  const { setHasDescription } = useContext(FormItemContext);
  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);
  return (
    <p
      data-slot="form-description"
      id={formDescriptionId}
      className={cn('text-caption text-text-secondary', className)}
      {...props}
    />
  );
}

type FormMessageProps = ComponentProps<'p'> & {
  /** Turns the field's error message (often a translation key) into what is shown. */
  formatError?: (message: string) => ReactNode;
};

/** The field's error, or its children while the field is valid. Renders nothing when both are empty. */
function FormMessage({ className, children, formatError, ...props }: FormMessageProps) {
  const { error, formMessageId } = useFormField();
  let body: ReactNode = children;
  if (error) {
    const raw = String(error.message ?? '');
    body = raw ? (formatError ? formatError(raw) : raw) : null;
  }
  if (!body) {
    return null;
  }
  return (
    <p
      data-slot="form-message"
      id={formMessageId}
      className={cn('text-caption text-danger', className)}
      {...props}
    >
      {body}
    </p>
  );
}

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
};
export type { FormMessageProps };
