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
