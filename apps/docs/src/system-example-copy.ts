import type { Locale } from '@/lib/locale';

export type SystemId = 'sso' | 'accounts' | 'inventory' | 'hr';
export type DocStatus = 'pending' | 'review' | 'posted' | 'draft' | 'rejected';
export type Overlay = 'none' | 'filters' | 'status-menu' | 'reject';

export interface SystemCopy {
  brand: string;
  page: string;
  trail: readonly [string, string];
}

export interface Copy {
  nav: readonly string[];
  user: { name: string; role: string; topName: string; topRole: string };
  create: string;
  exportLabel: string;
  search: string;
  topSearch: string;
  theme: string;
  language: string;
  columns: { no: string; date: string; text: string; total: string; status: string };
  status: Record<DocStatus, string>;
  branch: string;
  all: string;
  mine: string;
  shown: string;
  rejectTitle: string;
  rejectBody: string;
  reason: string;
  reasonPlaceholder: string;
  confirmReject: string;
  cancel: string;
  rows: readonly { text: string }[];
  systems: Record<SystemId, SystemCopy>;
}

export const COPY: Record<Locale, Copy> = {
  ar: {
    nav: [
      'الرئيسية',
      'القيود اليومية',
      'دليل الحسابات',
      'التقارير',
      'المستخدمون والصلاحيات',
      'الإعدادات',
    ],
    user: {
      name: 'سارة علي',
      role: 'محاسب أول',
      topName: 'سارة علي الجبوري',
      topRole: 'مجموعة أفق — الفرع الرئيسي',
    },
    create: 'قيد جديد',
    exportLabel: 'تصدير',
    search: 'ابحث رقم المستند أو البيان…',
    topSearch: 'ابحث في النظام…',
    theme: 'المظهر',
    language: 'اللغة',
    columns: {
      no: 'رقم القيد',
      date: 'التاريخ',
      text: 'البيان',
      total: 'الإجمالي (د.ع)',
      status: 'الحالة',
    },
    status: {
      pending: 'بانتظار الاعتماد',
      review: 'قيد المراجعة',
      posted: 'مرحّل',
      draft: 'مسودة',
      rejected: 'مرفوض',
    },
    branch: 'الفرع',
    all: 'الكل',
    mine: 'أنشأتها أنا',
    shown: 'عرض 31 نتيجة',
    rejectTitle: 'رفض القيد 2026/0142؟',
    rejectBody: 'سيُعاد القيد إلى منشئه مع سبب الرفض، ويظهر بسجل التدقيق.',
    reason: 'السبب',
    reasonPlaceholder: 'اكتب السبب…',
    confirmReject: 'تأكيد الرفض',
    cancel: 'إلغاء',
    rows: [
      { text: 'قيد استحقاق رواتب موظفي الفرع الرئيسي — تشرين الأول' },
      { text: 'تسديد قسط قرض مصرف الرافدين' },
      { text: 'إثبات إيراد خدمات استشارية — عقد 47/2026' },
      { text: 'شراء أثاث مكتبي لفرع البصرة' },
      { text: 'تسوية فروقات صرف — حساب الدولار' },
    ],
    systems: {
      sso: { brand: 'بوابة SSO', page: 'المستخدمون', trail: ['الرئيسية', 'إدارة الوصول'] },
      accounts: { brand: 'نظام المحاسبة', page: 'القيود اليومية', trail: ['الرئيسية', 'المحاسبة'] },
      inventory: {
        brand: 'إدارة المخزون',
        page: 'مستندات المخزون',
        trail: ['الرئيسية', 'المخزون'],
      },
      hr: { brand: 'الموارد البشرية', page: 'الموظفون', trail: ['الرئيسية', 'شؤون الموظفين'] },
    },
  },
  en: {
    nav: [
      'Home',
      'Journal entries',
      'Chart of accounts',
      'Reports',
      'Users and permissions',
      'Settings',
    ],
    user: {
      name: 'Sara Ali',
      role: 'Senior accountant',
      topName: 'Sara Ali Al-Jubouri',
      topRole: 'Ufuq Group — Head office',
    },
    create: 'New entry',
    exportLabel: 'Export',
    search: 'Search number or description…',
    topSearch: 'Search the system…',
    theme: 'Theme',
    language: 'Language',
    columns: {
      no: 'Entry no.',
      date: 'Date',
      text: 'Description',
      total: 'Total (IQD)',
      status: 'Status',
    },
    status: {
      pending: 'Pending approval',
      review: 'Under review',
      posted: 'Posted',
      draft: 'Draft',
      rejected: 'Rejected',
    },
    branch: 'Branch',
    all: 'All',
    mine: 'Created by me',
    shown: 'Show 31 results',
    rejectTitle: 'Reject entry 2026/0142?',
    rejectBody: 'The entry goes back to its creator with the reason, and appears in the audit log.',
    reason: 'Reason',
    reasonPlaceholder: 'Write the reason…',
    confirmReject: 'Confirm rejection',
    cancel: 'Cancel',
    rows: [
      { text: 'Payroll accrual for head office staff — October' },
      { text: 'Rafidain Bank loan instalment' },
      { text: 'Consulting services revenue — contract 47/2026' },
      { text: 'Office furniture for the Basra branch' },
      { text: 'Exchange difference settlement — USD account' },
    ],
    systems: {
      sso: { brand: 'SSO Portal', page: 'Users', trail: ['Home', 'Access management'] },
      accounts: { brand: 'Accounting', page: 'Journal entries', trail: ['Home', 'Accounting'] },
      inventory: { brand: 'Inventory', page: 'Stock documents', trail: ['Home', 'Inventory'] },
      hr: { brand: 'Human resources', page: 'Employees', trail: ['Home', 'Employee affairs'] },
    },
  },
};
