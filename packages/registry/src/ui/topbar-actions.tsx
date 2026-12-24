import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CheckIcon, MoonIcon, SunIcon } from '@/components/ui/icons';
import { topbarChip } from '@/components/ui/topbar';
import { GlobeIcon } from '@/components/ui/topbar-icons';
import { useLabels, type Locale, type Messages } from '@/lib/locale';
import { resolveMode, systemPrefersDark, type ColorMode } from '@/lib/theme';
import { cn } from '@/lib/utils';

const messages: Messages<'theme' | 'light' | 'dark' | 'language' | 'arabic' | 'english'> = {
  en: {
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    arabic: 'العربية',
    english: 'English',
  },
  ar: {
    theme: 'المظهر',
    light: 'فاتح',
    dark: 'داكن',
    language: 'اللغة',
    arabic: 'العربية',
    english: 'English',
  },
};

type LabelOverrides = Partial<Record<keyof (typeof messages)['en'], string>>;

interface TopbarThemeSwitchProps {
  /** Current choice; `system` shows whichever of light and dark the OS prefers. */
  mode: ColorMode;
  onModeChange: (mode: 'light' | 'dark') => void;
  labels?: LabelOverrides;
  className?: string;
}

const SEGMENT = {
  group: 'h-9 gap-0.5 rounded-md border border-stroke bg-surface-dim p-0.5',
  item: 'h-full gap-1.5 rounded-sm px-2.5 text-b3 focus-visible:outline-primary',
  idle: 'text-text-secondary hover:text-text-primary',
} as const;

/** Light / dark switch: two labelled buttons in a pill, the current one pressed. */
function TopbarThemeSwitch({
  mode,
  onModeChange,
  labels: overrides,
  className,
}: TopbarThemeSwitchProps) {
  const labels = useLabels(messages, overrides);
  const current = resolveMode(mode, systemPrefersDark());
  const options = [
    { value: 'light', label: labels.light, Icon: SunIcon },
    { value: 'dark', label: labels.dark, Icon: MoonIcon },
  ] as const;

  return (
    <div
      data-slot="topbar-theme-switch"
      role="group"
      aria-label={labels.theme}
      className={cn('inline-flex items-center', SEGMENT.group, className)}
    >
      {options.map(({ value, label, Icon }) => {
        const pressed = current === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={pressed}
            onClick={() => {
              onModeChange(value);
            }}
            className={cn(
              'flex items-center justify-center transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2',
              SEGMENT.item,
              pressed ? 'bg-primary text-primary-foreground' : SEGMENT.idle,
            )}
          >
            <Icon aria-hidden="true" className="size-3.5" />
            {label}
          </button>
        );
      })}
    </div>
  );
}

interface TopbarLanguageMenuProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  labels?: LabelOverrides;
  className?: string;
}

/**
 * Language control: one button showing the current language that flips to the
 * other language.
 */
function TopbarLanguageMenu({
  locale,
  onLocaleChange,
  labels: overrides,
  className,
}: TopbarLanguageMenuProps) {
  const labels = useLabels(messages, overrides);
  const names: Record<Locale, string> = { ar: labels.arabic, en: labels.english };
  const other: Locale = locale === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      data-slot="topbar-language"
      aria-label={`${labels.language}: ${names[locale]}`}
      lang={locale}
      onClick={() => {
        onLocaleChange(other);
      }}
      className={cn(topbarChip('text'), className)}
    >
      <GlobeIcon aria-hidden="true" />
      {names[locale]}
    </button>
  );
}

/** One quiet icon button that flips the theme: a moon in light mode, a sun in dark. */
function TopbarThemeToggle({
  mode,
  onModeChange,
  labels: overrides,
  className,
}: TopbarThemeSwitchProps) {
  const labels = useLabels(messages, overrides);
  const isDark = resolveMode(mode, systemPrefersDark()) === 'dark';
  const label = isDark ? labels.light : labels.dark;
  const Icon = isDark ? SunIcon : MoonIcon;
  return (
    <button
      type="button"
      data-slot="topbar-theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        onModeChange(isDark ? 'light' : 'dark');
      }}
      className={cn(topbarChip('quiet'), className)}
    >
      <Icon aria-hidden="true" />
    </button>
  );
}

const LOCALES: readonly Locale[] = ['ar', 'en'];

/** Quiet icon button that opens a menu of the two languages, the current one ticked. */
function TopbarLanguagePicker({
  locale,
  onLocaleChange,
  labels: overrides,
  className,
}: TopbarLanguageMenuProps) {
  const labels = useLabels(messages, overrides);
  const names: Record<Locale, string> = { ar: labels.arabic, en: labels.english };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="topbar-language-picker"
        aria-label={labels.language}
        title={labels.language}
        className={cn(topbarChip('quiet'), className)}
      >
        <GlobeIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.language}</DropdownMenuLabel>
          {LOCALES.map((value) => (
            <DropdownMenuItem
              key={value}
              aria-current={value === locale || undefined}
              className={cn(value === locale && 'bg-primary-light')}
              onClick={() => {
                if (value !== locale) {
                  onLocaleChange(value);
                }
              }}
            >
              <GlobeIcon aria-hidden="true" />
              <span lang={value} className="min-w-0 flex-1">
                {names[value]}
              </span>
              {value === locale ? <CheckIcon className="text-primary-text" /> : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { TopbarLanguageMenu, TopbarLanguagePicker, TopbarThemeSwitch, TopbarThemeToggle };
export type { TopbarLanguageMenuProps, TopbarThemeSwitchProps };
