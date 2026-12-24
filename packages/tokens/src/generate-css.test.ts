import { describe, expect, it } from 'vitest';
import { PRESETS } from './all-presets.ts';
import { presetToCss, presetsToSwitchableCss } from './generate-css.ts';
import { themeColorBlock } from './theme-css.ts';
import { ALIAS_TOKENS, CORE_TOKEN_NAMES } from './token-names.ts';

const preset = PRESETS[0];

describe('generate-css', () => {
  it('has a preset to test with', () => {
    expect(preset).toBeDefined();
  });

  it('emits every core token and alias in light and dark', () => {
    if (!preset) {
      return;
    }
    const css = presetToCss(preset, 'root');
    for (const name of [...CORE_TOKEN_NAMES, ...Object.keys(ALIAS_TOKENS)]) {
      expect(css.match(new RegExp(`--${name}:`, 'g'))?.length).toBe(2);
    }
    expect(css).toContain(':root {');
    expect(css).toContain(':root.dark, .dark {');
  });

  it('scopes switchable presets by data-preset and gives dark a higher specificity', () => {
    const css = presetsToSwitchableCss(PRESETS);
    for (const entry of PRESETS) {
      expect(css).toContain(
        `:root[data-preset="${entry.name}"], [data-preset-scope="${entry.name}"], .dark [data-preset-scope="${entry.name}"][data-mode="light"] {`,
      );
      expect(css).toContain(`:root[data-preset="${entry.name}"].dark`);
    }
  });

  it('maps every token to a Tailwind colour utility', () => {
    const block = themeColorBlock();
    expect(block).toContain('--color-surface: var(--surface);');
    expect(block).toContain('--color-border: var(--border);');
  });
});

describe('geometry', () => {
  it('emits the shared control geometry for presets that set none', () => {
    for (const entry of PRESETS.filter((preset) => !preset.geometry)) {
      const css = presetToCss(entry, 'root');
      expect(css).toContain('--control-h: 44px;');
      expect(css).toContain('--control-h-input: 44px;');
      expect(css).toContain('--control-radius: 10px;');
      expect(css).toContain('--control-icon: 18px;');
      expect(css).toContain('--dialog-actions-direction: row;');
      expect(css).toContain('--switch-thumb: initial;');
    }
  });

  it('gives hr and accounts the ERP Core control sizes', () => {
    const sized = PRESETS.filter((preset) => preset.geometry);
    expect(sized.map((preset) => preset.name).toSorted()).toEqual(['accounts', 'hr']);
    for (const entry of sized) {
      const css = presetToCss(entry, 'root');
      expect(css).toContain('--control-h: 40px;');
      expect(css).toContain('--control-h-lg: 46px;');
      expect(css).toContain('--control-h-sm: 32px;');
      expect(css).toContain('--control-h-input: 40px;');
      expect(css).toContain('--control-icon: 20px;');
      expect(css).toContain('--dialog-actions-direction: row-reverse;');
      expect(css).toContain('--switch-thumb: #ffffff;');
    }
  });
});

describe('optional geometry', () => {
  const css = (name: string) => {
    const entry = PRESETS.find((candidate) => candidate.name === name);
    if (!entry) {
      throw new Error(`no preset ${name}`);
    }
    return presetToCss(entry, 'root');
  };

  it.each(['inventory', 'dms', 'sso'])('leaves %s on the shared look', (name) => {
    for (const line of [
      '--control-glyph: 16px;',
      '--control-icon-xs: 14px;',
      '--control-px-xs: 12px;',
      '--control-radius-xs: var(--control-radius);',
      '--tab-icon: 16px;',
      '--dialog-tile-icon: 20px;',
      '--field-focus-gap: 2px;',
      '--field-hover-border: initial;',
      '--menu-item-h: 32px;',
      '--type-menu-item: 400 13px / 20px var(--font-sans);',
      '--menu-p: 4px;',
      '--row-menu-icon: initial;',
      '--type-page-subtitle: 400 13px / 20px var(--font-sans);',
      '--page-header-gap: 24px;',
      '--section-gold: initial;',
      '--nav-item: initial;',
      '--nav-item-weight: 600;',
      '--nav-badge: initial;',
      '--text-placeholder: var(--text-muted);',
    ]) {
      expect(css(name)).toContain(line);
    }
  });

  it.each(['hr', 'accounts'])('gives %s the values of the two dashboards', (name) => {
    for (const line of [
      '--control-glyph: 20px;',
      '--control-icon-xs: 16px;',
      '--control-px-xs: 10px;',
      '--control-radius-xs: 8px;',
      '--tab-icon: 18px;',
      '--dialog-tile-icon: 22px;',
      '--field-focus-gap: 1px;',
      '--menu-item-h: 36px;',
      '--type-menu-item: 400 13px / 22px var(--font-sans);',
      '--menu-p: 12px;',
      '--type-page-subtitle: 400 14px / 22px var(--font-sans);',
      '--page-header-gap: 16px;',
      '--nav-item: var(--sidebar-muted-foreground);',
      '--nav-item-weight: 400;',
      '--text-placeholder: #6b7482;',
    ]) {
      expect(css(name)).toContain(line);
    }
  });

  it('repeats geometry that names a colour in the dark block', () => {
    const dark = css('hr').split('.dark {')[1];
    expect(dark).toContain('--field-hover-border: var(--text-muted);');
    expect(dark).toContain('--row-menu-icon: var(--text-secondary);');
    expect(dark).toContain('--section-gold: var(--gold);');
    expect(dark).toContain('--nav-badge: var(--gold);');
    expect(dark).toContain('--text-placeholder: var(--text-muted);');
    expect(dark).not.toContain('--menu-item-h');
  });
});
