import type { Messages } from '@/lib/locale';

export const filterBarMessages: Messages<
  | 'search'
  | 'clearSearch'
  | 'filters'
  | 'filtersWithCount'
  | 'allFilters'
  | 'apply'
  | 'reset'
  | 'clearAll'
  | 'clear'
  | 'activeFilters'
  | 'removeChip'
  | 'announce'
  | 'any'
  | 'custom'
  | 'yes'
  | 'no'
  | 'min'
  | 'max'
  | 'from'
  | 'to'
  | 'chipFrom'
  | 'chipUpTo'
  | 'chipBetween'
  | 'loading'
  | 'loadingOptions'
  | 'loadError'
  | 'retry'
  | 'showResults'
  | 'noOptions'
> = {
  en: {
    search: 'Search',
    clearSearch: 'Clear search',
    filters: 'Filters',
    filtersWithCount: 'Filters ({count})',
    allFilters: 'All filters',
    apply: 'Apply',
    reset: 'Reset',
    clearAll: 'Clear all',
    clear: 'Clear',
    activeFilters: 'Active filters',
    removeChip: 'Remove filter {label}: {text}',
    announce: '{count} filters applied',
    any: 'Any',
    custom: 'Custom period',
    yes: 'Yes',
    no: 'No',
    min: 'Min',
    max: 'Max',
    from: 'From',
    to: 'To',
    chipFrom: 'From {value}',
    chipUpTo: 'Up to {value}',
    chipBetween: '{from} – {to}',
    loading: 'Loading filters',
    loadingOptions: 'Loading…',
    loadError: 'Could not load the filters.',
    retry: 'Retry',
    showResults: 'Show {count} results',
    noOptions: 'No matching options',
  },
  ar: {
    search: 'بحث',
    clearSearch: 'مسح البحث',
    filters: 'التصفية',
    filtersWithCount: 'التصفية ({count})',
    allFilters: 'كل الفلاتر',
    apply: 'تطبيق',
    reset: 'مسح الكل',
    clearAll: 'مسح الكل',
    clear: 'مسح',
    activeFilters: 'عوامل التصفية المفعّلة',
    removeChip: 'إزالة عامل التصفية {label}: {text}',
    announce: 'تم تطبيق {count} من عوامل التصفية',
    any: 'الكل',
    custom: 'فترة مخصّصة',
    yes: 'نعم',
    no: 'لا',
    min: 'الحد الأدنى',
    max: 'الحد الأقصى',
    from: 'من',
    to: 'إلى',
    // The marks keep 2025-03-07 in order; next to Arabic letters it would turn around.
    chipFrom: 'من \u2068{value}\u2069',
    chipUpTo: 'حتى \u2068{value}\u2069',
    chipBetween: 'من \u2068{from}\u2069 إلى \u2068{to}\u2069',
    loading: 'جارٍ تحميل عوامل التصفية',
    loadingOptions: 'جارٍ التحميل…',
    loadError: 'تعذر تحميل عوامل التصفية.',
    retry: 'إعادة المحاولة',
    showResults: 'عرض {count} نتيجة',
    noOptions: 'لا توجد خيارات مطابقة',
  },
};
