import { ThemeProvider } from '@/components/ui/theme-provider';
import { ThemeSwitcher, type ThemePresetItem } from '@/components/ui/theme-switcher';
import type { Example } from '../example-types';

const PRESETS: ThemePresetItem[] = [
  { name: 'hr', label: 'HR', swatch: '#5b2a6e' },
  { name: 'inventory', label: 'Inventory', swatch: '#6e2c3f' },
  { name: 'accounts', label: 'Accounts', swatch: '#0b5563' },
  { name: 'sso', label: 'SSO', swatch: '#0077b6' },
  { name: 'dms', label: 'DMS', swatch: '#e5cd74' },
];

const NAMES = PRESETS.map((preset) => preset.name);

export const examples: Example[] = [
  {
    title: 'Menu',
    description:
      'Compact icon button for a topbar. Switching changes the docs page theme, mode and language.',
    render: () => (
      <ThemeProvider presets={NAMES} defaultPreset="sso">
        <ThemeSwitcher presets={PRESETS} />
      </ThemeProvider>
    ),
  },
  {
    title: 'Inline',
    description: 'Segmented controls for a settings page.',
    wide: true,
    render: () => (
      <ThemeProvider presets={NAMES} defaultPreset="sso">
        <ThemeSwitcher variant="inline" presets={PRESETS} />
      </ThemeProvider>
    ),
  },
  {
    title: 'Mode and language only',
    render: () => (
      <ThemeProvider presets={NAMES} defaultPreset="sso">
        <ThemeSwitcher variant="inline" />
      </ThemeProvider>
    ),
  },
];
