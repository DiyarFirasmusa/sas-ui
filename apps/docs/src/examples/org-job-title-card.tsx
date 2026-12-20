import { OrgJobTitleCard } from '@/components/ui/org-job-title-card';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Occupancy',
    render: () => (
      <div className="flex flex-wrap gap-4">
        <OrgJobTitleCard
          title="محاسب"
          description="الدرجة 6 · ACC-02"
          occupied={3}
          capacity={3}
          occupancyLabel="3 من 3 مشغول"
          badge="3 من 3"
        />
        <OrgJobTitleCard
          title="مدقق"
          description="الدرجة 5 · AUD-01"
          occupied={1}
          capacity={4}
          occupancyLabel="1 من 4 مشغول"
          badge="1 من 4"
        />
      </div>
    ),
  },
];
