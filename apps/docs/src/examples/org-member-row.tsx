import { Button } from '@/components/ui/button';
import { OrgMemberRow } from '@/components/ui/org-member-row';
import type { Example } from '../example-types';

export const examples: Example[] = [
  {
    title: 'Members',
    render: () => (
      <div className="border-stroke w-190 max-w-full overflow-x-auto rounded-lg border">
        <OrgMemberRow
          name="حيدر عبد الأمير"
          employeeId="EMP-0311 · منذ 2019"
          position="محاسب أول — الإيرادات"
          jobTitle="محاسب"
          initials="حع"
          action={
            <Button variant="ghost" size="sm">
              عرض الملف
            </Button>
          }
        />
        <OrgMemberRow
          head
          name="سارة علي الجبوري"
          employeeId="EMP-0142 · منذ 2021"
          position="رئيس قسم الحسابات"
          jobTitle="رئيس قسم"
          initials="سج"
          action={
            <Button variant="ghost" size="sm">
              عرض الملف
            </Button>
          }
        />
      </div>
    ),
  },
];
