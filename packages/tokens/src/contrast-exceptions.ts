export interface ContrastException {
  preset: string;
  theme: 'light' | 'dark';
  foreground: string;
  background: string;
}

export const CONTRAST_EXCEPTIONS: readonly ContrastException[] = [
  { preset: 'inventory', theme: 'light', foreground: 'text-muted', background: 'background' },
  { preset: 'inventory', theme: 'light', foreground: 'text-muted', background: 'surface' },
  { preset: 'inventory', theme: 'light', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'inventory', theme: 'light', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'inventory', theme: 'light', foreground: 'danger', background: 'hover-row' },
  { preset: 'inventory', theme: 'light', foreground: 'tag-red', background: 'hover-row' },
  { preset: 'inventory', theme: 'dark', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'inventory', theme: 'dark', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'inventory', theme: 'dark', foreground: 'primary-highlight', background: 'surface' },
  { preset: 'inventory', theme: 'dark', foreground: 'primary-highlight', background: 'background' },
  { preset: 'hr', theme: 'light', foreground: 'text-muted', background: 'background' },
  { preset: 'hr', theme: 'light', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'hr', theme: 'light', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'hr', theme: 'light', foreground: 'danger', background: 'hover-row' },
  { preset: 'hr', theme: 'light', foreground: 'tag-red', background: 'hover-row' },
  { preset: 'hr', theme: 'dark', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'hr', theme: 'dark', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'hr', theme: 'dark', foreground: 'primary-highlight', background: 'surface' },
  { preset: 'hr', theme: 'dark', foreground: 'primary-highlight', background: 'background' },
  { preset: 'accounts', theme: 'light', foreground: 'text-muted', background: 'background' },
  { preset: 'accounts', theme: 'light', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'accounts', theme: 'light', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'accounts', theme: 'light', foreground: 'tag-red', background: 'hover-row' },
  { preset: 'accounts', theme: 'dark', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'accounts', theme: 'dark', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'sso', theme: 'light', foreground: 'text-muted', background: 'background' },
  { preset: 'sso', theme: 'light', foreground: 'text-muted', background: 'surface' },
  { preset: 'sso', theme: 'light', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'sso', theme: 'light', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'sso', theme: 'light', foreground: 'primary-text', background: 'hover-row' },
  { preset: 'sso', theme: 'light', foreground: 'danger', background: 'hover-row' },
  { preset: 'sso', theme: 'light', foreground: 'primary-text', background: 'primary-light' },
  { preset: 'sso', theme: 'light', foreground: 'tag-red', background: 'hover-row' },
  { preset: 'sso', theme: 'light', foreground: 'tag-purple', background: 'tag-purple-container' },
  { preset: 'sso', theme: 'light', foreground: 'tag-purple', background: 'hover-row' },
  { preset: 'sso', theme: 'dark', foreground: 'text-muted', background: 'surface-dim' },
  { preset: 'sso', theme: 'dark', foreground: 'text-muted', background: 'hover-row' },
  { preset: 'sso', theme: 'dark', foreground: 'danger-foreground', background: 'danger-solid' },
  { preset: 'sso', theme: 'dark', foreground: 'danger-foreground', background: 'danger-hover' },
];
