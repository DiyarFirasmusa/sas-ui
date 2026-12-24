import { Input as InputPrimitive } from '@base-ui/react/input';
import { useState, type ChangeEvent } from 'react';
import { cn } from '@/lib/utils';

export const controlClasses = [
  'flex h-control-input w-full min-w-0 items-center gap-field rounded-md border px-inline',
  '[--field-border:var(--stroke-strong)] border-(color:--field-border) hover:[--field-border:var(--field-hover-border,var(--stroke-strong))]',
  'bg-surface text-body text-text-primary',
  'transition-[border-color,box-shadow] duration-150 ease-[ease] motion-reduce:transition-none',
  'placeholder:text-text-placeholder',
  'autofill:[-webkit-text-fill-color:var(--text-primary)] autofill:[caret-color:var(--text-primary)] autofill:[transition:background-color_9999s_ease-out_0s]',
  'outline-none focus-within:border-primary-highlight focus-within:shadow-[var(--surface)_0_0_0_var(--field-focus-gap,2px),var(--primary-highlight)_0_0_0_calc(var(--field-focus-gap,2px)+2px)]',
  'aria-invalid:border-danger aria-invalid:focus-within:border-danger aria-invalid:focus-within:shadow-[var(--surface)_0_0_0_var(--field-focus-gap,2px),var(--danger)_0_0_0_calc(var(--field-focus-gap,2px)+2px)]',
  'data-[invalid]:border-danger data-[invalid]:focus-within:border-danger data-[invalid]:focus-within:shadow-[var(--surface)_0_0_0_var(--field-focus-gap,2px),var(--danger)_0_0_0_calc(var(--field-focus-gap,2px)+2px)]',
  'disabled:cursor-not-allowed disabled:border-stroke disabled:bg-disabled-container disabled:text-text-inactive',
  'data-[disabled]:cursor-not-allowed data-[disabled]:border-stroke data-[disabled]:bg-disabled-container data-[disabled]:text-text-inactive',
].join(' ');

/** Opt-in control heights: `default` is the 44px input height, `sm` 38px, `lg` the large button height. */
export const controlSizeClasses = {
  default: '',
  sm: 'h-[38px]',
  lg: 'h-control-lg',
} as const;

/**
 * One row of a dropdown list (select, combobox, multi-select), from the
 * dashboards' `.select-item`: 40px minimum, 13px text, 8px radius, hover and
 * keyboard highlight on `hover-row`, the selected row on `primary-light`, and
 * room at the end edge for the check mark (position it with `end-2`).
 */
export const optionClasses = [
  'relative flex min-h-10 w-full cursor-default items-center gap-field rounded-md py-2 ps-2 pe-8 text-start text-b2 text-text-primary outline-none select-none',
  'hover:bg-hover-row focus-visible:bg-hover-row data-[highlighted]:bg-hover-row',
  'data-[selected]:bg-primary-light data-[selected]:hover:bg-primary-light data-[selected]:data-[highlighted]:bg-primary-light',
  'data-[disabled]:pointer-events-none data-[disabled]:text-text-muted data-[disabled]:opacity-60',
].join(' ');

type ControlSize = keyof typeof controlSizeClasses;

type InputProps = Omit<React.ComponentProps<'input'>, 'dir' | 'size'> & {
  /** `sm` is 2px shorter than the preset's input height, `lg` is as tall as a large button. */
  size?: ControlSize;
  /**
   * Switch to `dir="auto"` once the field has a value so the typed language
   * decides (default). Pass `false` to keep the UI direction at all times.
   */
  autoDirection?: boolean;
  /**
   * `text` follows what the user types (Arabic right-to-left, English
   * left-to-right). `latin` is for emails, codes, phone numbers and URLs: the
   * value is always left-to-right while the placeholder keeps the UI direction.
   */
  kind?: 'text' | 'latin';
  /** Forces a direction, winning over `kind` and the automatic one. */
  dir?: string;
};

/**
 * Text input. An empty free-text field uses the UI direction (browsers would
 * otherwise left-align an Arabic placeholder); once it has a value it switches
 * to `dir="auto"` so the typed language decides.
 */
function Input({
  className,
  kind = 'text',
  size = 'default',
  autoDirection = true,
  dir,
  type = 'text',
  value,
  defaultValue,
  onChange,
  ...props
}: InputProps) {
  const [typedValue, setTypedValue] = useState(String(defaultValue ?? ''));
  const current = value === undefined ? typedValue : String(value);
  const isLatin = kind === 'latin' || type === 'email' || type === 'url' || type === 'tel';

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setTypedValue(event.target.value);
    onChange?.(event);
  }

  const direction = isLatin ? 'ltr' : current === '' || !autoDirection ? undefined : 'auto';

  return (
    <InputPrimitive
      data-slot="input"
      data-size={size}
      type={type}
      dir={dir ?? direction}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      className={cn(
        controlClasses,
        controlSizeClasses[size],
        'file:me-inline file:border-0 file:bg-transparent file:text-b2 file:font-medium',
        isLatin && 'rtl:placeholder-shown:[direction:rtl] rtl:placeholder-shown:text-end',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
