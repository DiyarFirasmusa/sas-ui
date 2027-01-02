import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { addCssImports, cssImportPath, findCssEntry } from './css-entry.ts';

describe('css entry', () => {
  it('finds the tailwind stylesheet as a forward-slash path on every platform', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'sas-css-'));
    mkdirSync(join(cwd, 'src', 'style'), { recursive: true });
    writeFileSync(join(cwd, 'src', 'style', 'app.css'), "@import 'tailwindcss';\n");
    expect(findCssEntry(cwd, 'src')).toBe('src/style/app.css');
  });

  it('inserts imports right after the tailwind import, once', () => {
    const css = `@import 'tailwindcss';\n\nbody { color: red; }\n`;
    const next = addCssImports(css, ['./styles/sas-ui/theme.css']);
    expect(next).toBe(
      `@import 'tailwindcss';\n@import './styles/sas-ui/theme.css';\n\nbody { color: red; }\n`,
    );
    expect(addCssImports(next ?? '', ['./styles/sas-ui/theme.css'])).toBeUndefined();
  });

  it('prepends when there is no tailwind import', () => {
    expect(addCssImports('a{}', ['./x.css'])).toBe(`@import './x.css';\na{}`);
  });

  it('computes relative css import paths', () => {
    expect(cssImportPath('src/index.css', 'src/styles/sas-ui/theme.css')).toBe(
      './styles/sas-ui/theme.css',
    );
    expect(cssImportPath('src/style/styles.css', 'src/styles/sas-ui/theme.css')).toBe(
      '../styles/sas-ui/theme.css',
    );
  });
});
