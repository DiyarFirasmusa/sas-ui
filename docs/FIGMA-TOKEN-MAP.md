# Figma → token map

Source: Figma file "ERP Core — Design System", page "02 · Foundations" (colour columns Inventory, HR, Accounts and SSO, each in Light and Dark; type scale; spacing and radius). Preset values are the exact hex fallbacks of those columns. Slot names did not change; new slots are marked **new**.

## Colour

| Figma token                          | Slot                                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------------------- |
| bg/page                              | `background`                                                                             |
| bg/surface                           | `surface` (also `surface-elevated` and `popover` in light)                               |
| bg/subtle                            | `surface-dim` (also `surface-elevated` and `popover` in dark)                            |
| bg/hover                             | `hover-row`, `secondary`, `neutral-50`                                                   |
| bg/selected, action/primary-soft     | `primary-light`, `primary-tint`, `tag-purple-container`                                  |
| bg/scrim                             | `scrim`                                                                                  |
| text/primary                         | `text-primary`, `neutral-700`                                                            |
| text/secondary                       | `text-secondary`, `neutral-600`                                                          |
| text/tertiary                        | `text-muted`, `neutral-500`                                                              |
| text/disabled                        | `text-inactive`, `neutral-400`                                                           |
| text/brand                           | `primary-text`, `tag-purple`, `chart-1`                                                  |
| text/on-brand                        | `primary-foreground`                                                                     |
| text/on-danger                       | `danger-foreground`                                                                      |
| border/default                       | `stroke`, `stroke-subtle`, `neutral-200`                                                 |
| border/strong                        | `stroke-strong`, `switch-off`, `neutral-300`                                             |
| border/focus                         | `primary-highlight` (focus ring)                                                         |
| action/primary                       | `primary`                                                                                |
| action/primary-hover                 | `primary-hover`, `primary-container`                                                     |
| action/danger                        | `danger-solid` **new** (`destructive` alias follows it)                                  |
| action/danger-hover                  | `danger-hover` **new**                                                                   |
| action/disabled                      | `surface-solid-secondary`, `kbd` (`disabled-container` alias)                            |
| status/success/fg                    | `success`, `tag-green`, `chart-3`                                                        |
| status/success/bg                    | `success-container` **new**, `tag-green-container`                                       |
| status/warning/fg                    | `warning`, `tag-yellow`, `tag-orange`, `chart-4`                                         |
| status/warning/bg                    | `warning-container` **new**, `tag-yellow-container`, `tag-orange-container`              |
| status/danger/fg                     | `danger`, `tag-red`, `chart-5`                                                           |
| status/danger/bg                     | `danger-container` **new**, `tag-red-container`                                          |
| status/info/fg                       | `info`, `tag-blue`, `tag-cyan`, `chart-2`                                                |
| status/info/bg                       | `info-container` **new**, `tag-blue-container`, `tag-cyan-container`                     |
| status/neutral/fg, status/neutral/bg | `tag-neutral`, `tag-neutral-container`                                                   |
| nav/bg                               | `sidebar`, `brand-dark` (light value also `auth-panel-from`; dark value `auth-panel-to`) |
| nav/fg                               | `sidebar-foreground`, `sidebar-accent-foreground`                                        |
| nav/fg-muted                         | `sidebar-muted-foreground` **new**                                                       |
| nav/active-bg                        | `sidebar-selected`, `sidebar-ring`, `brand-light`, `brand-tile`                          |
| nav/active-fg                        | `sidebar-selected-foreground`, `brand-tile-foreground`                                   |

`danger` is the status text colour (what `text-danger` shows); the solid button fill is `danger-solid`. In the Dark theme the two differ (#ff9398 against #d9485a), so a destructive fill must use `bg-danger-solid`, not `bg-danger`.

### Derived (no Figma token)

| Slot                                                          | Rule                                                   |
| ------------------------------------------------------------- | ------------------------------------------------------ |
| `sidebar-accent`                                              | nav/fg over nav/bg at 10%                              |
| `sidebar-border`                                              | nav/fg over nav/bg at 16%                              |
| `success-foreground`, `warning-foreground`, `info-foreground` | white in Light, bg/page in Dark                        |
| `chart-1` … `chart-5`                                         | text/brand, info, success, warning, danger (status fg) |
| `gold`, `coral`                                               | unchanged constants shared by every preset             |

## Presets

`inventory`, `hr`, `accounts` and `sso` are the four Figma systems. `neutral` and `wine-lapis` are not in Figma and differ from them (neutral: ink primary on zinc; wine-lapis: burgundy/lapis), so they stay as they were, with the new slots filled from their own colours. Inventory and Accounts/SSO share the Light/Dark neutrals of the Figma columns and only differ in brand and navigation values.

## Foundation

- Font: Cairo first for sans and heading.
- Radius: sm 6, md 10, lg 16, xl 20, full 999 (`--radius-sm|md|lg|xl|pill`). `--radius` per preset is 1rem (= lg). The comfortable (HR) control radius is 10px, as in Figma.
- Spacing: 4 8 12 16 20 24 32 40 48 → `tight`, `field`, `inline`, `row`, `panel`, `card`, `page`, `section`, `region`.
- Type: `text-display` 700 30/40, `text-heading-lg` 700 24/32, `text-heading-md` 700 20/28, `text-heading-sm` 700 18/26, `text-title` 700 16/24, `text-body-lg` 400 16/24, `text-body` 400 14/22, `text-body-strong` 600 14/22, `text-body-sm` 400 13/20, `text-label` 600 13/20, `text-caption` 400 12/18, `text-caption-strong` 600 12/18. The old `text-h1…h5`, `text-b1…b3`, `text-button-*`, `text-kpi`, `text-metric`, `text-table-header` names remain and resolve to these styles.

## Contrast

The Figma values are kept as designed. Pairs below AA are listed in `packages/tokens/src/contrast-exceptions.ts`; the gate fails if a listed pair stops failing.
