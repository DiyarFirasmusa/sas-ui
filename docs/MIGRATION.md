# Moving an ERP app onto sas-ui

This is how HR, Inventory, DMS and Accounting were moved in December 2026, with the
names and the problems as they really were. Use it for the next app. The first plan, with the parts
for the tourism app, is in [MIGRATION-PLAN.md](MIGRATION-PLAN.md).

| App        | Preset      | Branch                  | State                             |
| ---------- | ----------- | ----------------------- | --------------------------------- |
| HR         | `hr`        | `feat/sas-ui-design`    | in review                         |
| Inventory  | `inventory` | `feat/sas-ui-migration` | in review                         |
| DMS        | `dms`       | `feat/sas-ui-migration` | in review                         |
| Accounting | `accounts`  | `feat/sas-ui-design`    | in review                         |
| SSO        | `sso`       | not started             | its own look, left out on purpose |

HR and Accounting got a new design on `main` while this work was going on. There the new design is
the base and the library sits under it, so the looks that belong to that design are switched on by
the `hr` and `accounts` presets or by a prop. DMS and Inventory do not change with them.

## Rules

- Feature logic does not change. Only `src/components`, `src/layout`, `src/style`, `src/context`
  and the call sites that need a new name or prop.
- One result for every app: the same file names, the same props, the same code. Only the
  preset, the translations and props that one app's domain needs may differ.
- For each local component choose one of three:
  1. the library takes the same props: delete the local file and import the library one;
  2. the props differ and features use them: keep the path and the export name as a thin
     adapter that maps props and has no styling;
  3. the library does not cover it: it stays in the app.
- Something missing or wrong goes into the library first, with a test, a docs example and an
  Arabic entry, and then into the app with `sas-ui add`. Never patch the copy in the app.
- `sas-ui diff` after every step. At the end it should list only edits you can explain.

## Before you start

- Take screenshots of ten main pages at 1440 x 900: Arabic light, English light, and two in
  Arabic dark. Without them nobody can say later what moved.
- Run the test suite and the browser tests on the base branch and write down what already fails.
- If the commit hook runs a lint fix (`oxlint --fix`), run the same fix and then the typecheck
  before the first commit, and the typecheck again on the commit itself. The fix removes an explicit
  `undefined` argument and rewrites `getAttribute('data-x')` to `dataset.x`, which can break types.
- If the app has a commit hook that runs related tests, commit in pieces: the shared files first
  (each such commit runs nearly the whole suite), then tests and feature files.

## Step 0: colours and fonts

```sh
npx sas-ui init --preset <sso|inventory|hr|accounts|dms> --css src/style/styles.css
```

- `<html data-preset="...">` goes into `index.html`.
- Delete the app's own token sheets once the generated files are in. Colours, fonts and the type
  scale come from the preset and are not overridden in the app. The one exception, the same in all
  four apps, is `--text-muted: var(--text-secondary)`: the grey from Figma is about 3.3:1 on white.
- Rename the old names in the features, without aliases:

| Old colour name                                                   | Library name                                       |
| ----------------------------------------------------------------- | -------------------------------------------------- |
| `selected`                                                        | `primary-light`                                    |
| `disabled`                                                        | `disabled-container`                               |
| `gold`, `coral` as the fill of a tile                             | `brand-tile`                                       |
| `sidebar-muted`                                                   | `sidebar-muted-foreground`                         |
| `text-text-tertiary`                                              | `text-text-muted`                                  |
| `text-text-disabled`                                              | `text-text-inactive`                               |
| `action-danger`, `action-danger-hover`                            | `danger-solid`, `danger-hover`                     |
| `primary-fill`, `primary-fill-foreground`                         | `primary`, `primary-foreground`                    |
| `text-primary`, `text-brand` on text or icons on a normal surface | `text-primary-text`                                |
| `sidebar-accent` for the active item                              | `sidebar-selected` (`sidebar-accent` is the hover) |

| Old text style                         | Library name   |
| -------------------------------------- | -------------- |
| `h3-sm`                                | `heading-sm`   |
| `nav`                                  | `body-sm`      |
| `small`                                | `caption`      |
| `table-head`                           | `table-header` |
| `cell-bold`, `cell-strong`, `table-id` | `body-strong`  |
| `number`                               | `metric`       |

- `primary` is a fill. In the dark theme it is too dim to read as text, so check every
  `text-primary`.
- One test guards the colours in every app: `src/style/tokens-contrast.test.ts` resolves each token
  as the browser would and checks the pairs that carry text.

**Sizes.** A preset can also set the size of controls, icons, menus, fields and headers, and the
order of the buttons in a dialog. `hr` and `accounts` do (40px controls), the others use the
library's own sizes. An app never sets these itself.

## Step 1: primitives

| Local file                                                                                                                           | Library item              |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| `form.tsx`                                                                                                                           | `form-parts`              |
| `select.tsx`                                                                                                                         | `select-parts`            |
| `tabs.tsx`                                                                                                                           | `tab-bar`                 |
| `steps.tsx`                                                                                                                          | `steps`                   |
| `sonner.tsx`                                                                                                                         | `toast`                   |
| avatar, button, chart, checkbox, dialog, dropdown-menu, input, label, scroll-area, sheet, skeleton, switch, table, textarea, tooltip | the item of the same name |

- Button variants: `destructive` becomes `destructive-soft`, `destructiveSolid` becomes
  `destructive`, `outlinePrimary` becomes `outline-primary`.
- `src/context/i18n-locale-provider.tsx` feeds the library's `LocaleProvider` with the language of
  i18next. It gives the library's own labels their language and Base UI its direction.
- `src/components/fields/form-message.tsx` translates validation messages; everything else comes
  from `form-parts`.

## Step 2: fields

The `*-field.tsx` files stay as adapters: they bind react-hook-form and the app's validation to a
library control. Keep their names and props.

| Adapter in the app                             | Library item inside                 |
| ---------------------------------------------- | ----------------------------------- |
| `text-field`, `textarea-field`, `number-field` | `input`, `textarea`, `number-input` |
| `select-field`, `select-control`               | `select-parts`                      |
| `combobox-field`, `combobox`                   | `search-select`                     |
| `switch-field`                                 | `switch`                            |
| `date-input`, `time-input`                     | `date-picker`, `time-input`         |

All of them sit in `form-parts`: label, control, hint and message, wired for screen readers.

## Step 3: tables and filters

`src/components/table/data-table.tsx` keeps its props and the app's `Column<T>` type, and maps them
to the library's `DataTable`: columns to `ColumnDef`, loading, error and empty to `state`,
`TableSort` to `sorting`, selection to `rowSelection`, server pages to `pagination`. The column
factories in the features do not change.

| Piece in the app                                                 | What it becomes                                                                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `data-table-row`, `-skeleton`, `-empty`, `-error`, `-pagination` | deleted, `DataTable` draws them                                                                               |
| `data-table-row-actions.tsx`                                     | adapter over `RowActions`: the first action by name, the rest in the "Actions" menu, delete last after a line |
| `data-badge.tsx`                                                 | adapter over `Badge`: tone, optional dot, one size                                                            |
| `list-filters-bar.tsx`                                           | the search box and one `FilterBarChip` per filter in one row, then Reset (DMS, Inventory)                     |
| the metadata lists of DMS                                        | the whole `FilterBar`: three chips on the row, the rest behind "All filters"                                  |
| the filter drawer of HR and Accounting                           | `FilterBar panel="drawer"`: Clear all and Show results in the footer                                          |
| the info grid and the selection bar                              | `InfoGrid` and `SelectionBar`                                                                                 |

- Dependencies: `@tanstack/react-table` and `@tanstack/react-virtual`.
- A selection is dropped when the page or the sort changes, a row is 56px high, and the first and
  last page have their own buttons.
- Filter menus are lists now: the trigger is a `combobox` named by its label ("Status: All") and a
  choice is an `option`. Tests that looked for `menuitemradio` or opened a filter drawer change.

**Page parts.** `PageHeader` and `SectionTitle` come straight from the library. `breadcrumb.tsx`,
`stat-card.tsx`, `stat-grid.tsx` and `loading-wrapper.tsx` are one adapter each, the same file in
every app: the breadcrumb adds the router's link, the card takes the app's icon component, the grid
and the wrapper take a query. The grid shows the real cards with their labels while the figures load,
so nothing moves.

## Step 4: dialogs, shell and loading shell

**Dialogs.** `confirm-dialog.tsx` and `form-dialog.tsx` are thin adapters, the same file in every
app. `dialog-layout.tsx` is deleted and imported from the library. The request that a dialog waits
for lives in the parent: pass `isPending` (confirm) or `isSubmitting` (form), and the parent closes
the dialog.

**Shell.** The library's `AppShell`: a 248px sidebar on desktop, a drawer on phones. HR and Accounting
pass `collapsible` and keep their icon rail, `SidebarIdentity` and the quiet top bar; DMS and
Inventory have a fixed sidebar. The order inside the sidebar is the same everywhere: brand, system switcher, what only this
app has, navigation, footer. The app keeps its navigation config and permission checks and turns
them into the library's items.

**Loading shell.** The frame has three forms that must sit in the same place: `#boot` in
`index.html` before any JavaScript, `AppShellSkeleton` while the session loads, and the real layout.
Both placeholders wait 700 ms, counted from the start of the page load, so a fast start shows
nothing. Theme and direction are set by a small file in `<head>` before the first paint; it is a file
because the apps allow no inline scripts.

- `app-shell-skeleton.tsx` in the app is a wrapper around the library's `AppShellSkeleton` with
  `appearAfter={700}` and one `SidebarSkeleton` per block above the navigation.
- `#boot` is written by a script from the preset's colours and the same measurements, never by hand.
- `public/first-paint.js` reads the stored theme (`app-theme`) and the language cookie (`lng`) and
  sets `class`, `lang` and `dir` on `<html>`; `data-default-theme` holds the app's own default.
- Two tests hold it together: a unit test compares the script with the app's theme provider, and a
  browser test compares the position of the sidebar, the first row, the phone header and the top bar
  between `#boot` and the real layout.
- Test the start with a `/me` that fails too. In one app the frame came back for ever, because the
  shell unmounted the page that asked for `/me` and asked again on the next mount.

## Step 5: clean up and prove it

- Delete the replaced files, their style sheets and every temporary alias.
- `sas-ui diff` lists only edits you can explain.
- Typecheck, lint, the full test suite, the translation check, the production build, the browser
  tests in both languages.
- The same ten screenshots again, side by side with the first set.
- Update the component list in the app's `CLAUDE.md` and `.claude/rules/styles.md`.

## What changes for people and for tests

- In DMS and Inventory the sidebar no longer collapses to an icon rail. In HR and Accounting it does.
- A dialog with a footer also has the close button in its corner, and the confirm or save button
  comes first in the markup. The `hr` and `accounts` presets show it at the end of the row.
- A button that is loading keeps focus: it has `aria-busy` and `aria-disabled`, so
  `toBeDisabled()` fails on it.
- Tests that look for a class of an old style sheet need a role or a text instead.

## Look for these by eye

Lint and tests did not catch any of them:

- A tint such as `bg-primary-light/40` on a table row: a pinned column takes the row's background, so
  the text under it shows through. Mix the colour with `--surface` instead.
- Old size classes left on a library control, for example a 40px trigger inside a 44px row.
- `sidebar-accent` left on something that is selected and not hovered.
- Names in Latin letters on an Arabic page: they belong beside the avatar, not at the far edge.

## What stays in the app

Routes, guards and permissions, API clients and error texts, query hooks, column factories, the
sign-in pages, the theme animation, and domain widgets such as barcodes, audit logs and approval
notes. Features use the library; the library knows nothing about them.
