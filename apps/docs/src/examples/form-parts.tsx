import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form-parts';
import { Input } from '@/components/ui/input';
import type { Example } from '../example-types';

function NameForm() {
  const form = useForm({ defaultValues: { name: '' } });
  return (
    <Form {...form}>
      <form className="gap-row grid" noValidate onSubmit={form.handleSubmit(() => undefined)}>
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Enter a name' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Shown on the document.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save</Button>
      </form>
    </Form>
  );
}

export const examples: Example[] = [
  {
    title: 'A field built from its parts',
    description:
      'Label, control, hint and message are wired together: the label names the control, and the hint and error describe it. Pass `formatError` to translate message keys.',
    render: () => <NameForm />,
  },
];
