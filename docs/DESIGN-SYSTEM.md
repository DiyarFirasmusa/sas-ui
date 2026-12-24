# The design system SAS UI implements

SAS UI takes its **structure** from shadcn/ui (copy-in registry, blocks, docs layout) but its **look** — the shapes,
sizes, colours and layouts — from the owner's own dashboards. Where the two disagree, the dashboards win.

## Sources of truth (read these, do not guess)

The geometry and colours come from the **ERP Core design system** Figma file (frames per system: Inventory, HR,
Accounts, SSO), which was built from the owner's dashboards. Where Figma and a stock shadcn component disagree,
Figma wins. The dashboards' own code is the second reference:

| System              | Apps              | Sheets and components                                                                                                                                                                     |
| ------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **All (reference)** | `erp-hr-frontend` | the same file names under its `src/style` (larger buttons, HR palette), `src/layout/dashboard/sidebar/components/{sidebar,sidebar-nav,sidebar-tenant,sidebar-user,sidebar-info-card}.tsx` |

All paths are under `/Users/diyarfiras/Desktop/project/SAS/`.

## Presets

Four presets ship in `@sas-ui/tokens`, one per ERP Core Figma system: `hr` (the default), `inventory`, `accounts` and `sso`.
Each is data: a light and a dark map of the 85 core tokens, a base `--radius`, and optionally a geometry override. The layout is the same for every preset. `hr` and `accounts` use the smaller `ERP_CORE_GEOMETRY`; the others use `DEFAULT_GEOMETRY`.

## Geometry

| Token                 | Default                      | `hr`, `accounts`             | Utility                           |
| --------------------- | ---------------------------- | ---------------------------- | --------------------------------- |
| button height         | 44px (lg 52 · sm 40 · xs 32) | 40px (lg 46 · sm 32 · xs 28) | `h-control`, `h-control-lg/sm/xs` |
| input / select height | 44px                         | 40px                         | `h-control-input`                 |
| control radius        | 10px                         | 10px                         | `rounded-control`                 |
| button padding        | 20px                         | 16px                         | `px-control-x`                    |
| button icon           | 18px                         | 20px                         | `--control-icon`                  |
| dialog actions        | inline start                 | inline end                   | `--dialog-actions-direction`      |

Components never hardcode these numbers: they use the utilities above, so the geometry changes in
one place (`DEFAULT_GEOMETRY`, with an optional `Preset.geometry` override, see `packages/tokens/src/token-names.ts`).

Fixed shape roles shared by all presets: `rounded-modal` 20px, `rounded-nav` 12px (nav items, org cards), `rounded-md` 10px
(chips, icon tiles), `rounded-pill`. Dialog widths: sm 440, md 560, lg 720.

## Rules

- Same names as the apps: tokens (`--surface`, `--stroke`, `--primary-highlight`…), spacing roles (`gap-field`, `p-card`),
  type ramp (`text-h1…`, `text-b1…`), radii (`rounded-control`, `rounded-modal`, `rounded-pill`, `rounded-nav`).
- Interaction states follow the apps: hover = a tinted surface, focus = a 2px outline (buttons) or a 3px glow (fields),
  invalid = danger border, disabled = `disabled-container` + inactive text.
- Layout components follow the apps' dashboard shell: a fixed sidebar column (brand header, tenant
  info card, flat navigation sections, footer user card with no divider above it), the blurred top bar (title, notifications,
  language, theme, user), cards at `--radius`, tables with the 11px header style. There is one layout; presets change
  colours and control geometry.
- shadcn is a reference for _API shape and docs structure only_. If a library component looks like a stock shadcn
  component, it is a bug against this document.
