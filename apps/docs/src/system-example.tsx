import type { ColumnDef, RowSelectionState } from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import { ShellNotifications } from '@/components/blocks/shell-notifications';
import { ShellUserMenu } from '@/components/blocks/shell-user-menu';
import { AppShell } from '@/components/ui/app-shell';
import { BreadcrumbTrail } from '@/components/ui/breadcrumb';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataBadge, type DataBadgeStatus } from '@/components/ui/data-badge';
import { DataTable } from '@/components/ui/data-table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Field } from '@/components/ui/field';
import { FilterBar } from '@/components/ui/filter-bar';
import {
  BarChartIcon,
  BuildingIcon,
  DownloadIcon,
  FileIcon,
  HomeIcon,
  MoonIcon,
  MoreHorizontalIcon,
  SearchIcon,
  SunIcon,
  PlusIcon,
  SlidersIcon,
  UsersIcon,
  XCircleIcon,
} from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { SidebarBrand, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { SidebarNav, type RenderNavLink } from '@/components/ui/sidebar-nav';
import { Textarea } from '@/components/ui/textarea';
import { Topbar } from '@/components/ui/topbar';
import { GlobeIcon } from '@/components/ui/topbar-icons';
import type { FilterDefinition, FilterValues } from '@/lib/filter-state';
import { directionOf, LocaleProvider, type Locale } from '@/lib/locale';
import type { NavItem } from '@/lib/nav-utils';
import type { ColorMode } from '@/lib/theme';
import { COPY, type DocStatus, type Overlay, type SystemId } from './system-example-copy';

interface Entry {
  id: string;
  no: string;
  date: string;
  total: number;
  status: DocStatus;
}

const ENTRIES: readonly Entry[] = [
  { id: '1', no: '2026/0143', date: '19/10/2026', total: 412600000, status: 'pending' },
  { id: '2', no: '2026/0142', date: '19/10/2026', total: 150000000, status: 'review' },
  { id: '3', no: '2026/0141', date: '18/10/2026', total: 86250000, status: 'posted' },
  { id: '4', no: '2026/0140', date: '18/10/2026', total: 23750000, status: 'draft' },
  { id: '5', no: '2026/0139', date: '17/10/2026', total: 4180000, status: 'rejected' },
];

const TONES: Record<DocStatus, DataBadgeStatus['tone']> = {
  pending: 'yellow',
  review: 'blue',
  posted: 'green',
  draft: 'neutral',
  rejected: 'red',
};

const STATUS_ORDER: readonly DocStatus[] = ['draft', 'review', 'pending', 'posted', 'rejected'];

const STATUS_COUNTS: Record<DocStatus, number> = {
  draft: 24,
  review: 18,
  pending: 31,
  posted: 62,
  rejected: 8,
};

const NAV_ICONS = [
  <HomeIcon key="home" />,
  <FileIcon key="file" />,
  <BarChartIcon key="ledger" />,
  <BarChartIcon key="reports" />,
  <UsersIcon key="users" />,
  <SlidersIcon key="settings" />,
];

const renderLink: RenderNavLink = ({ children, onClick, ...props }) => (
  <a
    {...props}
    onClick={(event) => {
      event.preventDefault();
      onClick?.(event);
    }}
  >
    {children}
  </a>
);

export interface SystemExampleProps {
  system: SystemId;
  locale: Locale;
  mode?: ColorMode;
  overlay?: Overlay;
}

function SystemExampleView({
  system,
  locale,
  mode,
  onModeChange,
  onLocaleChange,
  overlay,
}: SystemExampleProps & {
  onModeChange: (mode: ColorMode) => void;
  onLocaleChange: (locale: Locale) => void;
}) {
  const copy = COPY[locale];
  const info = copy.systems[system];
  const ar = locale === 'ar';
  const optionsGroup = ar ? 'خيارات' : 'Options';
  const [selection, setSelection] = useState<RowSelectionState>({ '3': true });
  const [filters, setFilters] = useState<FilterValues>({
    status: ['pending', 'review'],
    period: 'month',
    awaitingMe: true,
    created: { from: '2026-12-01', to: '2026-12-31' },
  });
  const [rejecting, setRejecting] = useState(overlay === 'reject');

  const items = useMemo<NavItem[]>(
    () =>
      copy.nav.map((label, index) => ({
        id: String(index),
        label,
        href: `/${index}`,
        icon: NAV_ICONS[index],
      })),
    [copy],
  );

  const statusMap = useMemo<Record<string, DataBadgeStatus>>(
    () =>
      Object.fromEntries(
        (Object.keys(copy.status) as DocStatus[]).map((key) => [
          key,
          { tone: TONES[key], label: copy.status[key] },
        ]),
      ),
    [copy],
  );

  const filterDefinitions = useMemo<FilterDefinition[]>(
    () => [
      {
        key: 'status',
        type: 'multi-select',
        label: copy.columns.status,
        display: 'dropdown',
        searchable: true,
        footer: true,
        options: STATUS_ORDER.map((key) => ({
          value: key,
          label: copy.status[key],
          count: STATUS_COUNTS[key],
        })),
      },
      {
        key: 'type',
        type: 'select',
        label: ar ? 'نوع المستند' : 'Document type',
        options: [
          { value: 'receipt', label: ar ? 'سند قبض' : 'Receipt voucher' },
          { value: 'payment', label: ar ? 'سند صرف' : 'Payment voucher' },
        ],
      },
      {
        key: 'warehouse',
        type: 'select',
        label: ar ? 'المستودع' : 'Warehouse',
        options: [
          { value: 'main', label: ar ? 'المستودع الرئيسي' : 'Main warehouse' },
          { value: 'basra', label: ar ? 'مستودع البصرة' : 'Basra warehouse' },
        ],
      },
      {
        key: 'creator',
        type: 'select',
        label: ar ? 'أنشأها' : 'Created by',
        options: [
          { value: 'sara', label: ar ? 'سارة علي' : 'Sara Ali' },
          { value: 'omar', label: ar ? 'عمر حسن' : 'Omar Hassan' },
        ],
      },
      {
        key: 'created',
        type: 'date-range',
        label: copy.columns.date,
        picker: true,
        startLabel: ar ? 'من تاريخ' : 'From date',
        endLabel: ar ? 'إلى تاريخ' : 'To date',
      },
      { key: 'mine', type: 'boolean', label: copy.mine, display: 'checkbox', group: optionsGroup },
      {
        key: 'awaitingMe',
        type: 'boolean',
        label: ar ? 'بانتظار موافقتي' : 'Awaiting my approval',
        display: 'checkbox',
        group: optionsGroup,
      },
      {
        key: 'attachments',
        type: 'boolean',
        label: ar ? 'تحتوي مرفقات' : 'Has attachments',
        display: 'checkbox',
        group: optionsGroup,
      },
      {
        key: 'period',
        type: 'select',
        inlineOnly: true,
        label: copy.columns.date,
        options: [{ value: 'month', label: ar ? 'هذا الشهر' : 'This month' }],
      },
      {
        key: 'branch',
        type: 'select',
        inlineOnly: true,
        label: copy.branch,
        options: [
          { value: 'main', label: ar ? 'الفرع الرئيسي' : 'Head office' },
          { value: 'basra', label: ar ? 'فرع البصرة' : 'Basra branch' },
        ],
      },
    ],
    [copy, ar, optionsGroup],
  );

  const columns = useMemo<ColumnDef<Entry>[]>(
    () => [
      {
        accessorKey: 'no',
        header: copy.columns.no,
        cell: ({ row }) => <span dir="ltr">{row.original.no}</span>,
      },
      {
        accessorKey: 'date',
        header: copy.columns.date,
        cell: ({ row }) => <span dir="ltr">{row.original.date}</span>,
      },
      {
        id: 'text',
        header: copy.columns.text,
        enableSorting: false,
        cell: ({ row }) => copy.rows[Number(row.original.id) - 1]?.text,
      },
      {
        accessorKey: 'total',
        header: copy.columns.total,
        meta: { numeric: true },
        cell: ({ row }) => (
          <span className="tabular-nums" dir="ltr">
            {row.original.total.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: copy.columns.status,
        enableSorting: false,
        cell: ({ row }) => <DataBadge value={row.original.status} statusMap={statusMap} />,
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{copy.confirmReject}</span>,
        enableSorting: false,
        enableHiding: false,
        meta: { align: 'end' },
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={row.original.no}
              className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            >
              <MoreHorizontalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem destructive onClick={() => setRejecting(true)}>
                {copy.confirmReject}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [copy, statusMap],
  );

  return (
    <>
      <AppShell
        mainClassName="md:p-0"
        hideCollapseButton
        sidebar={
          <>
            <SidebarBrand logo={<BuildingIcon className="size-6" />} title={info.brand} />
            <SidebarContent>
              <SidebarNav items={items} currentPath="/0" renderLink={renderLink} />
            </SidebarContent>
            <SidebarFooter>
              <ShellUserMenu
                variant="sidebar"
                plain
                user={{ name: copy.user.name, role: copy.user.role }}
              />
            </SidebarFooter>
          </>
        }
        topbar={
          <Topbar
            variant="surface"
            leading={
              <div className="relative w-50">
                <SearchIcon className="text-text-secondary pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2" />
                <Input
                  type="search"
                  size="sm"
                  placeholder={copy.topSearch}
                  aria-label={copy.topSearch}
                  className="ps-9"
                />
              </div>
            }
            actions={
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={copy.theme}
                  onClick={() => onModeChange(mode === 'dark' ? 'light' : 'dark')}
                >
                  {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={copy.language}
                  onClick={() => onLocaleChange(locale === 'ar' ? 'en' : 'ar')}
                >
                  <GlobeIcon />
                </Button>
                <ShellNotifications notifications={[]} />
                <ShellUserMenu
                  variant="topbar"
                  user={{ name: copy.user.topName, role: copy.user.topRole }}
                />
              </>
            }
          />
        }
      >
        <div className="flex flex-col gap-6 p-6">
          <PageHeader
            title={info.page}
            breadcrumb={
              <BreadcrumbTrail
                items={[{ label: info.trail[0], href: '#' }, { label: info.trail[1] }]}
              />
            }
            actions={
              <>
                <Button variant="outline">
                  <DownloadIcon />
                  {copy.exportLabel}
                </Button>
                <Button>
                  <PlusIcon />
                  {copy.create}
                </Button>
              </>
            }
          />
          <DataTable
            title={info.page}
            toolbar={
              <FilterBar
                filters={filterDefinitions}
                value={filters}
                onChange={setFilters}
                searchPlaceholder={copy.search}
                inlineFilters={['status', 'period', 'branch', 'mine']}
                panel="drawer"
                defaultPanelOpen={overlay === 'filters'}
                defaultOpenChip={overlay === 'status-menu' ? 'status' : undefined}
                resultCount={31}
              />
            }
            columns={columns}
            data={[...ENTRIES]}
            getRowId={(entry) => entry.id}
            getRowLabel={(entry) => entry.no}
            state={{ status: 'success' }}
            selectable
            rowSelection={selection}
            onRowSelectionChange={setSelection}
            pagination={{
              page: 1,
              pageSize: 10,
              total: 143,
              showEdges: false,
              onPageChange: () => {},
            }}
          />
        </div>
      </AppShell>
      <ConfirmDialog
        open={rejecting}
        onOpenChange={setRejecting}
        destructive
        icon={<XCircleIcon />}
        title={copy.rejectTitle}
        description={copy.rejectBody}
        confirmLabel={copy.confirmReject}
        cancelLabel={copy.cancel}
        onConfirm={() => setRejecting(false)}
      >
        <Field label={copy.reason} required>
          <Textarea placeholder={copy.reasonPlaceholder} />
        </Field>
      </ConfirmDialog>
    </>
  );
}

export function SystemExample({
  system,
  locale,
  mode = 'light',
  overlay = 'none',
}: SystemExampleProps) {
  const [lang, setLang] = useState<Locale>(locale);
  const [colorMode, setColorMode] = useState<ColorMode>(mode);
  useEffect(() => {
    document.body.dataset.presetScope = system;
    document.body.dataset.mode = colorMode === 'dark' ? 'dark' : 'light';
    const root = document.documentElement;
    const previous = { dir: root.dir, lang: root.lang };
    root.dir = directionOf(lang);
    root.lang = lang;
    return () => {
      delete document.body.dataset.presetScope;
      delete document.body.dataset.mode;
      root.dir = previous.dir;
      root.lang = previous.lang;
    };
  }, [system, colorMode, lang]);
  return (
    <LocaleProvider locale={lang}>
      <div
        dir={directionOf(lang)}
        lang={lang}
        data-preset-scope={system}
        data-mode={colorMode === 'dark' ? 'dark' : 'light'}
        className="bg-background text-text-primary"
      >
        <SystemExampleView
          system={system}
          locale={lang}
          mode={colorMode}
          overlay={overlay}
          onModeChange={setColorMode}
          onLocaleChange={setLang}
        />
      </div>
    </LocaleProvider>
  );
}
