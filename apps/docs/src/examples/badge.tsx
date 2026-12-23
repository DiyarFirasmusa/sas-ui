import { Badge } from '@/components/ui/badge';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Tones',
    description:
      'Each tone is a tag-hue text/container pair from the active preset, checked for AA contrast.',
    render: () => (
      <>
        {(
          [
            'neutral',
            'info',
            'success',
            'warning',
            'danger',
            'brand',
            'green',
            'red',
            'yellow',
            'orange',
            'cyan',
            'purple',
            'blue',
            'primary',
            'solid',
          ] as const
        ).map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone}
          </Badge>
        ))}
      </>
    ),
  },
  {
    title: 'Sizes',
    description: 'A 24px pill by default; `sm` is the 22px badge used inside table rows.',
    render: () => (
      <>
        <Badge tone="blue">Default</Badge>
        <Badge tone="blue" size="sm">
          Small
        </Badge>
      </>
    ),
  },
  {
    title: 'Shapes',
    description: 'A pill for a status; `shape="tag"` has square corners, for a version or a code.',
    render: () => (
      <>
        <Badge tone="blue">Published</Badge>
        <Badge tone="neutral" shape="tag">
          v2.1
        </Badge>
      </>
    ),
  },
  {
    title: 'Status dot',
    description: 'A 6px dot in the tone colour before the label, inside the tinted container.',
    render: () => (
      <>
        <Badge tone="success" dot>
          Active
        </Badge>
        <Badge tone="warning" dot>
          Pending
        </Badge>
        <Badge tone="danger" dot>
          Rejected
        </Badge>
        <Badge tone="neutral" dot>
          Inactive
        </Badge>
      </>
    ),
  },
  {
    title: 'Outline',
    render: () => (
      <>
        <Badge tone="green" outline>
          Paid
        </Badge>
        <Badge tone="red" outline>
          Overdue
        </Badge>
      </>
    ),
  },
];
