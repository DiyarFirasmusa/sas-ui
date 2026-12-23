import { Button } from '@/components/ui/button';
import { DialogLayout } from '@/components/ui/dialog-layout';
import { InfoIcon } from '@/components/ui/icons';
import type { Example } from '../example-types';

const stops = ['Baghdad', 'Hilla', 'Diwaniyah', 'Samawah', 'Nasiriyah', 'Basra'];

export const examples: Example[] = [
  {
    title: 'Default',
    description: 'Heading, scrolling body and a footer that stays in view.',
    render: () => (
      <DialogLayout
        trigger={<Button variant="outline">Show stops</Button>}
        title="Trip 42"
        description="Baghdad to Basra, Tuesday"
        icon={<InfoIcon />}
        iconTone="info"
        footer={<Button>Print</Button>}
      >
        <ol className="gap-field flex flex-col">
          {stops.map((stop) => (
            <li key={stop}>{stop}</li>
          ))}
        </ol>
      </DialogLayout>
    ),
  },
  {
    title: 'Without a footer',
    description: 'The corner button, Escape and the backdrop close it.',
    render: () => (
      <DialogLayout trigger={<Button variant="outline">Open</Button>} title="Trip 42" size="sm">
        No delays reported.
      </DialogLayout>
    ),
  },
  {
    title: 'Arabic',
    render: () => (
      <DialogLayout
        trigger={<Button variant="outline">عرض المحطات</Button>}
        title="الرحلة ٤٢"
        description="من بغداد إلى البصرة"
        footer={<Button>طباعة</Button>}
      >
        ست محطات، بلا تأخير.
      </DialogLayout>
    ),
  },
];
