import { accounts } from './presets/accounts.ts';
import { hr } from './presets/hr.ts';
import { inventory } from './presets/inventory.ts';
import { sso } from './presets/sso.ts';
import type { Preset } from './token-names.ts';

/** The shipped presets, one per ERP Core Figma system. `sso` is the default for new projects. */
export const PRESETS: readonly Preset[] = [inventory, hr, accounts, sso];
export const DEFAULT_PRESET = 'sso';

export function findPreset(name: string): Preset | undefined {
  return PRESETS.find((preset) => preset.name === name);
}
