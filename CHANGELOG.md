# Changelog

All notable changes are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/) once 1.0 is published.

## [Unreleased]

### Added

- New `search-select`: a button that opens a searchable list (single or multiple, client or server search, paging, clear).
- `SelectTrigger` takes `onClear` and `canClear` for a clear button.
- `NumberInput` passes `aria-describedby` and `aria-required` to its text box, so a field's hint and error reach screen readers.
- `DropdownMenuContent` takes `anchor`, for a menu opened without a trigger (a row's context menu).
- `form-parts`: composable react-hook-form fields (`FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage` with `formatError`).
- `Input` and `Textarea` take `dir` to force a direction; `SkeletonGroup` is exported; `Steps` and `TabBar` accept any icon component that takes `className`; `chart` re-exports the `ChartConfig` type.

- `dms` preset (soft yellow on matte charcoal), imported from the DMS dashboard tokens; passes the AA contrast gate in light and dark with no exceptions.
- `app-shell-skeleton`: the loading frame of `AppShell` with the same sidebar, phone header, top bar and page padding, with slots for the sidebar's header and footer blocks and for the page; `appearAfter` keeps it hidden on a fast start.
- `dialog-layout`: a dialog with a heading, a scrolling body and a footer that stays in view; `openAtTop` focuses the dialog instead of its first field.
- `ConfirmDialog` takes `isPending` for a request that lives in the parent, which then closes the dialog itself.
- `FormDialog` takes `canSubmit`, `submitVariant`, `footerExtra`, `formId` and `discardLabels`.
- `DataTable` takes `rowClassName`, `highlightedRowId` (tints a row that was just saved and scrolls it into view), `skeletonRows`, `titleActions`, `selectColumn="end"` and `selectAll={false}`; a click on a `label`, on a `role="button"` or inside `data-no-row-click` no longer opens the row.
- `RowActions` takes `onOpenChange`; an action takes `tone` (`primary`, `success`, `warning`), `title` and `separatorBefore`, and the `primary` action can be `destructive`.
- `Badge` takes `shape` (`pill` or `tag`).
- New `search-input`: the search box of `FilterBar` on its own, with a one-key `shortcut` and a read-only form.
- `StatCard` has a compact `variant="metric"` (label above a figure in `valueTone`, bare icon in `iconTone`) and a `caption` with its own tone. Figures and deltas use `dir="auto"`, so a figure with an Arabic unit reads right to left and a sign still stays in front. The loading card is as tall as the loaded one. A long amount gets a smaller type and stays whole, and the icon tile steps aside when the card is too narrow for both.
- `FilterBar` with `inlineFilters` also shows a filter that was set in the all-filters form, for as long as it is active; `hideSearch` leaves the search box out; text filters take an `inputMode`.
- `FilterBarChip` can be used without `FilterBar`: its labels have defaults, a single choice is a list named by its label that closes after choosing, and filters take `disabled`, `required` (a sort order), `anyLabel`, a `count` on booleans, `presets` and an Apply `footer` on date ranges, and `loading` with `onOpenChange` for options that are fetched when the list opens.

- `TabBar` exports its look (`tabBarTrackVariants`, `tabBarTabVariants`) for tabs that are links to other pages.
- Date filters (`FilterBar`, `FilterBarChip`) have a month and a year list in the calendar.
- `NotificationsMenu` takes `open` and `onOpenChange`, a `label` per notification (its kind or sender), a reason for an error, `hasMore` with `onLoadMore`, and `viewAllHref` with `renderLink` for a link to the page with all of them.
- New `gold-foreground` token: the text colour on a `gold` fill, the same in light and dark.
- New `global-search`: the search box of the top bar with the results of the whole system in groups under it, ⌘K / Ctrl+K, arrow keys, and loading, empty and error texts. The app does the searching.

### Fixed

- The shortcut caps of `global-search` and `search-input` and the count of `NotificationsMenu` sit at the end of the box in Arabic too; they were over the magnifier.
- A Latin entity or user name in the sidebar card, the sidebar header and the account menu lines up with the Arabic text around it.
- `filter-bar-chip` and `table-export` keep compiling after an app's `oxlint --fix`.
- Clearing a `SelectTrigger` inside `FormControl` returns the focus to it.
- Inputs keep their own colours when the browser fills them in (a saved user name on a dark sign-in page).
- Dark `danger-solid` (hr, inventory, accounts) is darker, so white text on destructive buttons passes AA.
- `Steps`: upcoming steps use a readable text colour, and the scrolling row is reachable by keyboard when no step can be clicked.
- Arabic filter chips keep a date in order ("من 2026-01-05"), and a range reads "من … إلى …".
- `PageHeader`: on narrow screens the actions wrap under the title instead of squeezing it.
- `RowActions` keeps "Actions" as the button text when `label` names the row; the label is only read out.
- `sidebar-nav`: the current page takes the `sidebar-selected` pill; it was painted like a hovered row.
- `Calendar` with `captionLayout="dropdowns"`: choosing a month or a year keeps the focus on that list; the lists were drawn anew and the keyboard lost its place.
- `FilterBarChip` shows the chosen date or date range; it stayed empty. Chips are as tall as the search box.
- CLI on Windows: `init` writes CSS `@import` paths with forward slashes, and dependency installation runs package-manager `.cmd` shims.

### Changed

- Every preset (`inventory`, `hr`, `accounts`, `sso`) now uses the `hr` geometry and layout: 44px controls (lg 52, sm 40, xs 32), 20px button padding, 500 16px button type, 400 14px field type, the fixed 248px sidebar with the tenant info card and flat sections, and the blurred top bar. Only the colours differ per preset.

### Removed

- The compact layout and the `variant` / `layout` props that switched it: `AppShell` `variant`, `collapsed`, `defaultCollapsed`, `onCollapsedChange` and `hideCollapseButton`; `Sidebar` `variant` and `collapsed`; `Topbar` `variant` and `menuLabel`; `Shell01` `variant`, `topbarVariant`, `status` and `version`; `SidebarTenant` `icon`; `SidebarUser` `label`. The icon rail (`SidebarCollapseButton`, `SidebarNavRailItem`, `SidebarRailTooltip`), the accordion sidebar rows, the `sidebar` and `surface` top bar looks (`TopbarContext`, `useTopbarVariant`, `TopbarVariant`) and `COMPACT_GEOMETRY` are gone. `topbarChip` now takes only the chip kind.
- The legacy `neutral` and `wine-lapis` presets. Four presets remain, one per ERP Core Figma system (`inventory`, `hr`, `accounts`, `sso`); `hr` is the new default for `sas-ui init`, the docs and the theme provider examples. Projects that pinned `neutral` or `wine-lapis` must pick one of the four.

### Added (Figma "ERP Core — Design System" alignment)

- Presets `accounts` and `sso`; `inventory` and `hr` regenerated from Figma (four presets in total, light and dark).
  Mapping in [docs/FIGMA-TOKEN-MAP.md](docs/FIGMA-TOKEN-MAP.md). New slots `danger-solid`, `danger-hover`,
  `*-container`, `sidebar-muted-foreground`; solid destructive fills use `bg-danger-solid`. Figma pairs that fail WCAG
  AA are listed in `packages/tokens/src/contrast-exceptions.ts`.
- Foundations: Cairo type scale utilities, fixed radii, spacing tokens, `--radius-item`.
- Components aligned to Figma: button, inputs, selection controls, badge, tabs (`count`), alert, dialog, table,
  pagination (`showEdges`), data-table (`density`), filter-bar (drawer, inline filters, result count, dropdown/checkbox
  filters, date-range picker), page-header, sidebar user (`plain`), icons (`BarChartIcon`, `SlidersIcon`).
- New components: `detail-row`, `approval-step`, `approval-item`, `org-chart-node`, `org-position-block`,
  `org-member-row`, `org-job-title-card`, `org-tree-item`.
- Eight system examples in the shell block (SSO, Accounts, HR, Inventory; light, dark, RTL, LTR, overlays).
- Dialog and sheet scrims no longer blur, matching Figma.

### Added (continued)

- Hijri calendar and month/year dropdowns; DataTable virtualisation, grid keyboard navigation, grouping, CSV export and
  saved views; `status-bar`, `filter-builder`, `arabic-normalize`.

- Docs site redesigned after ui.shadcn.com: top navigation (Docs, Components, Blocks, Charts, Themes), grouped sidebar,
  "On this page" column, ⌘K search, Preview/Code tabs per example, a Blocks gallery with responsive previews, a Charts
  gallery and a Themes gallery (light and dark side by side). Presets can now be scoped to a subtree with
  `data-preset-scope` / `data-mode`.

- Improvements upstreamed from the ERP pilot: `Button` (`asChild`, `navy`, `pill`, compound `link`), `Input`/`Textarea`
  `size` and `autoDirection`, `Switch` `size`/`mirror`, `select-parts` (composable Select), `Dialog` sizes, `Sheet` physical
  sides, `Popover` positioner props, `DropdownMenu` sub-content/shortcut/inset, new `tab-bar` and `steps`, `Skeleton`
  shimmer, `ScrollArea` `scrollbars`, `Table` `containerLabel`, `Toaster` physical positions, `Chart` `image`.
- CLI: `sas-ui upstream` sends an improved component from a project back to a library checkout.
- Docs: [Continuous improvement](docs/CONTINUOUS-IMPROVEMENT.md) workflow.

- **Design system alignment:** components now default to the look of the owner's dashboards instead of a generic shadcn
  look — control geometry as preset data (`h-control*`, `rounded-control`, `text-control*`; compact for inventory/tourism,
  comfortable for HR), the dashboards' sidebar, topbar and shell (with an `hr` variant), buttons, fields, tabs, tables,
  dialogs, badges and page blocks. See [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).

- Docs site translates to Arabic (and back) with the language button: chrome, sidebar, pages, search, and Arabic titles and
  descriptions for every registry item and the six prose docs pages.

### Fixed

- `Button loading` no longer lets a submit button submit its form a second time.

### Added

- `@sas-ui/tokens`: colour token contract, four data-driven presets (`neutral`,
  `wine-lapis`, `inventory`, `hr`), CSS generator, runtime preset/mode/direction
  switcher, WCAG AA contrast checks, CSS importer for existing palettes.
- `@sas-ui/registry`: copy-in component sources with tests and a registry builder
  that derives dependencies from imports and enforces the house rules.
- `@sas-ui/cli`: `init`, `add`, `diff`, `list`, `theme`.
- 87 registry items covering forms, overlays, navigation, data (DataTable, FilterBar, Tree), feedback,
  charts, rich text, app shell and theming UI.
- Blocks: a `block` registry item type (installed to `components/blocks`) and 16 blocks — sign-in, dashboard,
  shells, list/detail/approval/form/wizard/settings pages, error pages and chart cards.
- Docs/preview app: every component with live examples across presets, light/dark,
  Arabic/English and RTL/LTR.
