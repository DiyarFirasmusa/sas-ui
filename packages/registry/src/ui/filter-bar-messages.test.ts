import { describe, expect, it } from 'vitest';
import { filterBarMessages } from '@/components/ui/filter-bar-messages';

describe('filterBarMessages', () => {
  it('has the same keys in English and Arabic', () => {
    expect(Object.keys(filterBarMessages.ar).sort()).toEqual(
      Object.keys(filterBarMessages.en).sort(),
    );
  });

  it('keeps a short clear label for a filter menu next to the clear-all label', () => {
    expect(filterBarMessages.en.clear).toBe('Clear');
    expect(filterBarMessages.ar.clear).toBe('مسح');
    expect(filterBarMessages.ar.clearAll).toBe('مسح الكل');
  });

  it('carries the result-count template in both languages', () => {
    expect(filterBarMessages.en.showResults).toContain('{count}');
    expect(filterBarMessages.ar.showResults).toContain('{count}');
  });
});
