import { UserIcon, FileIcon, ClockIcon, CheckCircleIcon } from '@/components/ui/icons';
import { StatCard, StatGrid } from '@/components/ui/stat-card';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Grid of KPIs',
    wide: true,
    render: () => (
      <StatGrid>
        <StatCard
          label="Revenue"
          value="124,500"
          delta={{ value: '12%', trend: 'up', caption: 'vs last month' }}
          icon={<FileIcon />}
          tone="primary"
        />
        <StatCard
          label="New clients"
          value={48}
          delta={{ value: '3%', trend: 'down' }}
          icon={<UserIcon />}
          tone="info"
        />
        <StatCard
          label="Avg. response time"
          value="2.4h"
          delta={{ value: '8%', trend: 'down', tone: 'positive' }}
          icon={<ClockIcon />}
          tone="warning"
        />
        <StatCard
          label="Completed"
          value="1,204"
          delta={{ value: '0%', trend: 'neutral' }}
          icon={<CheckCircleIcon />}
          tone="success"
        />
      </StatGrid>
    ),
  },
  {
    title: 'Leading',
    description: 'The icon tile at the start and the label above a 24px figure.',
    wide: true,
    render: () => (
      <StatGrid columns={2}>
        <StatCard variant="leading" label="Employees" value="1,204" icon={<UserIcon />} />
        <StatCard
          variant="leading"
          label="Waiting for approval"
          value={7}
          icon={<ClockIcon />}
          tone="warning"
          caption="3 since yesterday"
        />
      </StatGrid>
    ),
  },
  {
    title: 'Metric',
    description: 'A compact row of figures that differ by colour, with an optional caption.',
    wide: true,
    render: () => (
      <StatGrid columns={3}>
        <StatCard variant="metric" label="Total items" value="1,248" valueTone="default" />
        <StatCard
          variant="metric"
          label="Received"
          value="+338"
          valueTone="success"
          caption="since Sunday"
        />
        <StatCard
          variant="metric"
          label="Below the reorder point"
          value={7}
          icon={<ClockIcon />}
          iconTone="warning"
        />
      </StatGrid>
    ),
  },
  {
    title: 'Long amounts',
    description:
      'A long figure gets a smaller type and stays whole; a narrow card drops the icon tile first.',
    wide: true,
    render: () => (
      <StatGrid columns={3}>
        <StatCard label="Cash" value="1,250,000,000 د.ع." icon={<FileIcon />} />
        <StatCard label="Bank" value="86,400,000" icon={<FileIcon />} tone="info" />
        <StatCard label="Vouchers" value={312} icon={<FileIcon />} tone="success" />
      </StatGrid>
    ),
  },
  {
    title: 'Loading',
    render: () => (
      <StatCard label="Revenue" loading delta={{ value: '', trend: 'up' }} icon={<FileIcon />} />
    ),
  },
  {
    title: 'Interactive',
    description: 'href renders a link, onClick a button; both get hover and focus styles.',
    render: () => (
      <div className="gap-row grid sm:grid-cols-2">
        <StatCard
          label="Overdue invoices"
          value={7}
          tone="danger"
          icon={<FileIcon />}
          href="#overdue"
        />
        <StatCard label="Open tasks" value={23} onClick={() => {}} />
      </div>
    ),
  },
  {
    title: 'Arabic',
    render: () => (
      <StatCard
        label="الإيرادات"
        value="124,500"
        delta={{ value: '12%', trend: 'up', caption: 'مقارنة بالشهر الماضي' }}
        icon={<FileIcon />}
      />
    ),
  },
];
