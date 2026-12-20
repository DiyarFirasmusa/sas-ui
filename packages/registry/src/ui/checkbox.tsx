import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { CheckIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/** Checkbox with an indeterminate state. Pair with `Field` or a `<label>` for a name. */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-stroke-strong bg-surface outline-none',
        'transition-[border-color,box-shadow,background-color] duration-150 motion-reduce:transition-none',
        'after:absolute after:-inset-x-3 after:-inset-y-2',
        'focus-visible:border-primary-highlight focus-visible:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--primary-highlight)]',
        'data-[checked]:border-primary data-[checked]:bg-primary data-[checked]:text-primary-foreground',
        'data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-[indeterminate]:text-primary-foreground',
        'data-[disabled]:cursor-not-allowed data-[disabled]:border-stroke data-[disabled]:bg-disabled-container',
        'data-[disabled]:data-[checked]:border-stroke-strong data-[disabled]:data-[checked]:bg-stroke-strong data-[disabled]:data-[indeterminate]:border-stroke-strong data-[disabled]:data-[indeterminate]:bg-stroke-strong',
        'data-[invalid]:border-danger data-[invalid]:ring-3 data-[invalid]:ring-danger/20 data-[invalid]:data-[checked]:border-primary data-[invalid]:data-[indeterminate]:border-primary',
        'aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20 aria-invalid:aria-checked:border-primary',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <span className="h-0.5 w-2.5 rounded-full bg-current" />
            ) : (
              <CheckIcon strokeWidth={4.1} />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
