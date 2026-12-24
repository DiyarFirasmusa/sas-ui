import { describe, expect, it } from 'vitest';
import { PRESETS } from './all-presets.ts';
import {
  checkPreset,
  findViolations,
  formatViolation,
  isAllowedViolation,
} from './contrast-checks.ts';
import { CONTRAST_EXCEPTIONS } from './contrast-exceptions.ts';

describe('preset contrast (WCAG AA)', () => {
  it.each(PRESETS.map((preset) => [preset.name, preset] as const))(
    '%s meets AA in light and dark',
    (_name, preset) => {
      expect(checkPreset(preset).map(formatViolation)).toEqual([]);
    },
  );
});

describe('dms preset', () => {
  it('ships and needs no contrast exception', () => {
    const preset = PRESETS.find((entry) => entry.name === 'dms');
    expect(preset).toBeDefined();
    expect(preset && findViolations(preset)).toEqual([]);
  });
});

describe('documented contrast exceptions', () => {
  it('only lists pairs that still fail, so a fixed value drops off the list', () => {
    const live = PRESETS.flatMap((preset) => findViolations(preset).filter(isAllowedViolation));
    expect(live).toHaveLength(CONTRAST_EXCEPTIONS.length);
  });

  it('only names presets that exist', () => {
    const names = new Set(PRESETS.map((preset) => preset.name));
    expect(CONTRAST_EXCEPTIONS.every((exception) => names.has(exception.preset))).toBe(true);
  });
});
