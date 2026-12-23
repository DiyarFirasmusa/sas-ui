import { accounts } from './presets/accounts.ts';
import { dms } from './presets/dms.ts';
import { hr } from './presets/hr.ts';
import { inventory } from './presets/inventory.ts';
import { sso } from './presets/sso.ts';
import type { Preset } from './token-names.ts';

/** The shipped presets, one per ERP system. `hr` is the default for new projects. */
export const PRESETS: readonly Preset[] = [inventory, hr, accounts, sso, dms];
export const DEFAULT_PRESET = 'hr';

export function findPreset(name: string): Preset | undefined {
  return PRESETS.find((preset) => preset.name === name);
}
