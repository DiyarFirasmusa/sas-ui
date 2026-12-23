import { act, render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form-parts';
import { expectNoA11yViolations } from '@/test/a11y';

function Sample({ onReady }: { onReady?: (fail: () => void) => void }) {
  const form = useForm({ defaultValues: { code: '' } });
  onReady?.(() => form.setError('code', { message: 'errors.required' }));
  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="code"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Code</FormLabel>
            <FormControl>
              <input {...field} />
            </FormControl>
            <FormDescription>Six digits</FormDescription>
            <FormMessage formatError={(key) => `translated ${key}`} />
          </FormItem>
        )}
      />
    </Form>
  );
}

describe('form parts', () => {
  it('names and describes the control', async () => {
    const { container } = render(<Sample />);
    const input = screen.getByRole('textbox', { name: 'Code' });
    expect(input).toHaveAccessibleDescription('Six digits');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    await expectNoA11yViolations(container);
  });

  it('shows the formatted error and marks the control invalid', () => {
    let fail = () => {};
    render(<Sample onReady={(next) => (fail = next)} />);
    act(() => fail());
    const input = screen.getByRole('textbox', { name: 'Code' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Six digits translated errors.required');
  });
});
