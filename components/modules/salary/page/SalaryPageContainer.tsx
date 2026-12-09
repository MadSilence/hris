"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  CalendarClockIcon,
  ChartIncreaseIcon,
  Coins01Icon,
  MinusSignCircleIcon,
  PlusSignCircleIcon,
  UserIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import PageTitle from "@/components/layout/PageTitle";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { SearchBox } from "@/components/ui/SearchBox";
import { GroupControl, bandTitle, groupingLabel, type PeopleGrouping } from "@/components/ui/Grouping";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useSalaryDate } from "../lib/useSalaryDate";
import { showError } from "@/lib/errors/errorToast";
import { triggerExportPostDownload } from "@/components/modules/settings/shared/ExportDataModal";
import type { SalaryPayPeriodRowDTO, SalarySalariesRowDTO } from "@/models/salary";
import { HideAmountsToggle, useMoney } from "../hideAmounts";
import { usePayLines } from "../lib/usePayLines";
import { CurrencyPills, PILLS_SHOWN, byPeople, useWholeListCounts } from "../components/CurrencyPills";
import { PinnedTotal } from "../components/PinnedTotal";
import { BreakdownLink, RowBreakdown } from "../components/RowBreakdown";
import { AmountText, PayPeriodsDialog } from "../payPeriods/PayPeriodsDialog";
import { usePayPeriodReport, useSalariesReport } from "../hooks/useSalaryPage";
import { TotalsByCurrencyDialog } from "./TotalsByCurrencyDialog";
import {
  NumberCell,
  OpenToggle,
  PAY_PERIOD_GRID,
  PAY_PERIOD_MIN,
  PersonCell,
  SALARIES_GRID,
  SALARIES_MIN,
  SalaryGrid,
  SalaryGroupSection,
  SalarySkeletonRow,
  profileTab,
} from "./SalaryTable";
import { availableSalaryGroupings, groupSalaryRows, type SalaryGrouping } from "./salaryGrouping";
import { useSalaryPageView, type SalaryPageView } from "./useSalaryPageView";

const SEARCH_DEBOUNCE_MS = 300;

/**
 * The Salary page: everyone's pay at once, for whoever holds `PEOPLE.SALARY` beyond themselves. Two tabs — **Pay
 * period** (what each person gets this period and how it adds up) and **Salaries** (everyone's current salary) — over
 * one toolbar, with a grey total per currency pinned at the bottom. Amounts open hidden; the view is in the address.
 */
export function SalaryPageContainer() {
  const t = useTranslations("salary");
  const tCommon = useTranslations("common");
  const { view, setTab, setPeriod, setQuery, setFilters, setCurrency, setGrouping, setUnit } = useSalaryPageView();
  const fields = useUserFields();
  const [search, setSearch] = useState(view.query);

  // The box answers at once; the address, and with it the query, follows once typing pauses.
  useEffect(() => {
    if (search === view.query) return;
    const timer = setTimeout(() => setQuery(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, view.query, setQuery]);

  const query = { q: view.query, filters: view.filters, currency: view.currency };
  const payPeriod = usePayPeriodReport(view.period, query);
  const salaries = useSalariesReport(query, view.tab === "SALARIES");
  const active = view.tab === "PAY_PERIOD" ? payPeriod : salaries;
  const refused = active.error instanceof ForbiddenError;
  const [exporting, setExporting] = useState(false);

  // The header's Export has no dialog: the current view — tab, period,
  // currency, search, filters — as an XLSX file, at once.
  const exportView = async () => {
    setExporting(true);
    try {
      await triggerExportPostDownload("/api/salary/export", "xlsx", {
        tab: view.tab,
        periodStart: view.tab === "PAY_PERIOD" ? payPeriod.data?.period.start ?? view.period : null,
        q: view.query.trim().length >= 2 ? view.query.trim() : null,
        filters: view.filters.length ? view.filters : null,
        currency: view.currency,
        unit: view.unit,
      });
    } catch (error) {
      showError(error);
    } finally {
      setExporting(false);
    }
  };

  const group = (
    <GroupControl<SalaryGrouping>
      grouping={view.grouping}
      options={availableSalaryGroupings(view.tab === "PAY_PERIOD" ? payPeriod.data?.rows ?? [] : salaries.data?.rows ?? [])}
      onChange={setGrouping}
      labelOf={(g) => (g === "CURRENCY" ? t("page.groupCurrency") : groupingLabel(tCommon, g as PeopleGrouping))}
    />
  );

  return (
    <div className="flex h-(--page-fill-height) min-h-0 flex-col">
      <section className="flex flex-none items-center gap-3">
        <PageTitle>{t("page.title")}</PageTitle>
        <span className="flex-1" />
        <HideAmountsToggle tone="mist" />
        {refused ? null : (
          <Button type="button" variant="secondary" loading={exporting} onClick={() => void exportView()}>
            {t("page.export")}
          </Button>
        )}
      </section>

      <Tabs value={view.tab} onValueChange={(v) => setTab(v === "SALARIES" ? "SALARIES" : "PAY_PERIOD")} className="mt-3.5 flex-none self-start">
        <TabsList>
          <TabsTrigger value="PAY_PERIOD">{t("page.tabs.payPeriod")}</TabsTrigger>
          <TabsTrigger value="SALARIES">{t("page.tabs.salaries")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {refused ? (
        <AccessDenied compact />
      ) : (
        <>
          <div className="mt-7 flex flex-none flex-wrap items-center gap-2">
            <SearchBox size="md" fullWidth value={search} onChange={setSearch} className="w-65" aria-label={t("page.search")} />
            <FilterPopover fields={fields.data ?? []} isLoadingFields={fields.isLoading} value={view.filters} onChange={setFilters} />
            <span className="flex-1" />
            {view.tab === "PAY_PERIOD" ? group : null}
            {view.tab === "PAY_PERIOD" ? (
              <PeriodSwitch
                label={payPeriod.data?.period ? { periodStart: payPeriod.data.period.start, periodEnd: payPeriod.data.period.end } : null}
                previous={payPeriod.data?.previous?.start ?? null}
                next={payPeriod.data?.next?.start ?? null}
                onPick={setPeriod}
              />
            ) : (
              <SegmentedControl<"MONTH" | "YEAR">
                fill={false}
                aria-label={t("page.tabs.salaries")}
                value={view.unit}
                onChange={setUnit}
                options={[
                  { value: "MONTH", label: t("unit.MONTH") },
                  { value: "YEAR", label: t("unit.YEAR") },
                ]}
              />
            )}
            {view.tab === "SALARIES" ? group : null}
          </div>

          {view.tab === "PAY_PERIOD" ? (
            <PayPeriodTab view={view} report={payPeriod} search={search} onClearSearch={() => setSearch("")} onClearFilters={() => setFilters([])} onCurrency={setCurrency} />
          ) : (
            <SalariesTab view={view} report={salaries} search={search} onClearFilters={() => setFilters([])} onCurrency={setCurrency} />
          )}
        </>
      )}
    </div>
  );
}

/** ‹ 1–30 Nov ›: a period at a time; no period ahead of the current one, so no › there. */
function PeriodSwitch({
  label,
  previous,
  next,
  onPick,
}: {
  label: { periodStart: string; periodEnd: string } | null;
  previous: string | null;
  next: string | null;
  onPick: (start: string) => void;
}) {
  const t = useTranslations("salary");
  const { periodLabel } = usePayLines();
  const arrow = "flex size-8 items-center justify-center rounded-control text-secondary outline-none hover:bg-mist focus-visible:shadow-focus";
  return (
    <div className="flex h-9 items-center gap-1 rounded-control border border-field bg-card px-1">
      {previous ? (
        <button type="button" aria-label={t("page.previousPeriod")} className={arrow} onClick={() => onPick(previous)}>
          <Icon icon={ArrowLeft01Icon} size="sm" />
        </button>
      ) : (
        <span className="size-8" />
      )}
      <span className="min-w-20 text-center text-body font-medium text-primary">{label ? periodLabel(label) : ""}</span>
      {next ? (
        <button type="button" aria-label={t("page.nextPeriod")} className={arrow} onClick={() => onPick(next)}>
          <Icon icon={ArrowRight01Icon} size="sm" />
        </button>
      ) : (
        <span className="size-8" />
      )}
    </div>
  );
}

/** The four misses of a list, centred under the column titles. */
function useListState({
  error,
  isLoading,
  empty,
  view,
  search,
  onRetry,
  onClearFilters,
}: {
  error: unknown;
  isLoading: boolean;
  empty: boolean;
  view: SalaryPageView;
  search: string;
  onRetry: () => void;
  onClearFilters: () => void;
}): { overlay: ReactNode | undefined; loading: boolean } {
  const t = useTranslations("salary");
  const tCommon = useTranslations("common");
  if (error) {
    return {
      overlay: <ErrorState error={error} title={t("page.error")} message={t("page.errorDescription")} onRetry={onRetry} />,
      loading: false,
    };
  }
  if (isLoading) return { overlay: undefined, loading: true };
  if (!empty) return { overlay: undefined, loading: false };
  if (search.trim().length >= 2) {
    return { overlay: <NoResults title={tCommon("emptyState.nothingCalled", { query: search.trim() })} />, loading: false };
  }
  if (view.filters.length > 0 || view.currency) {
    return {
      overlay: (
        <NoResults
          scene="no-match-s"
          title={t("page.noMatch")}
          hint={tCommon("emptyState.tryFewerFilters")}
          action={
            <Button type="button" variant="secondary" onClick={onClearFilters}>
              {tCommon("emptyState.clearAll")}
            </Button>
          }
        />
      ),
      loading: false,
    };
  }
  return {
    overlay: (
      <EmptyState
        scene="payroll"
        title={t("page.empty")}
        description={t("page.emptyDescription")}
        action={
          <Button type="button" variant="secondary" asChild>
            <Link href="/organization/people">{t("page.openPeople")}</Link>
          </Button>
        }
      />
    ),
    loading: false,
  };
}

function PayPeriodTab({
  view,
  report,
  search,
  onClearSearch,
  onClearFilters,
  onCurrency,
}: {
  view: SalaryPageView;
  report: ReturnType<typeof usePayPeriodReport>;
  search: string;
  onClearSearch: () => void;
  onClearFilters: () => void;
  onCurrency: (currency: string | null) => void;
}) {
  const t = useTranslations("salary");
  const tCommon = useTranslations("common");
  const { money } = useMoney();
  const { lineWords, periodLabel } = usePayLines();
  const [opened, setOpened] = useState<string | null>(null);
  const [periodsOf, setPeriodsOf] = useState<SalaryPayPeriodRowDTO["person"] | null>(null);
  const [allTotals, setAllTotals] = useState(false);
  const data = report.data;
  const pillCounts = useWholeListCounts(data?.currencies, view.query.trim().length >= 2);
  const rows = useMemo(() => data?.rows ?? [], [data]);
  const state = useListState({
    error: report.error,
    isLoading: report.isLoading,
    empty: rows.length === 0,
    view,
    search,
    onRetry: () => void report.refetch(),
    onClearFilters: () => {
      onClearSearch();
      onClearFilters();
      onCurrency(null);
    },
  });
  const columns = [
    { key: "person", label: t("page.person"), icon: UserIcon },
    { key: "toBePaid", label: t("page.toBePaid"), icon: Wallet01Icon, align: "end" as const },
    { key: "salary", label: t("page.salary"), icon: Coins01Icon, align: "end" as const },
    { key: "takenOff", label: t("page.takenOff"), icon: MinusSignCircleIcon, align: "end" as const },
    { key: "added", label: t("page.added"), icon: PlusSignCircleIcon, align: "end" as const },
    { key: "open", label: "" },
    { key: "rest", label: "" },
  ];

  const row = (r: SalaryPayPeriodRowDTO) => {
    const key = `${r.person.id}-${r.currency}`;
    const open = opened === key;
    const m = (amount: number, signed = false) => money({ amount, currency: r.currency }, { signed });
    const body = (
      <div data-grid-row="body" role="row" className="group/row" style={{ gridTemplateColumns: PAY_PERIOD_GRID }}>
        <PersonCell person={r.person} link />
        <NumberCell className="font-semibold text-primary">{m(r.toBePaid)}</NumberCell>
        <NumberCell className="text-secondary">{m(r.salary)}</NumberCell>
        <span role="cell" className="px-3">
          <AmountText amount={-Math.abs(r.takenOff)} text={r.takenOff === 0 ? null : m(-Math.abs(r.takenOff), true)} />
        </span>
        <span role="cell" className="px-3">
          <AmountText amount={r.added} text={r.added === 0 ? null : m(r.added, true)} />
        </span>
        <OpenToggle open={open} label={t("page.openRow", { name: r.person.fullName })} onClick={() => setOpened(open ? null : key)} />
        <span />
      </div>
    );
    if (!open) return <div key={key}>{body}</div>;
    // The row and what it is made of on one grey plate, as wide as the hover plate.
    return (
      <div key={key} className="relative">
        <span aria-hidden className="absolute inset-y-0 right-[calc(var(--edge)-12px)] left-[calc(var(--edge)-12px)] rounded-popover bg-subtle" />
        {body}
        <RowBreakdown
          className="relative pb-4 pl-[calc(var(--edge)+32px)]"
          lines={r.lines.map((line) => lineWords(line, r, "table"))}
          totalLabel={t("period.toBePaid")}
          total={money({ amount: r.toBePaid, currency: r.currency }, { cents: true })}
          links={
            <>
              <BreakdownLink href={profileTab(r.person.id, "salary")}>{t("payPeriods.openSalary")}</BreakdownLink>
              {r.tracksAttendance ? (
                <BreakdownLink href={`${profileTab(r.person.id, "attendance")}?month=${r.periodStart.slice(0, 7)}`}>{t("payPeriods.openAttendance")}</BreakdownLink>
              ) : null}
            </>
          }
          aside={<BreakdownLink onClick={() => setPeriodsOf(r.person)}>{t("period.allPayPeriods")}</BreakdownLink>}
        />
      </div>
    );
  };

  const groups = view.grouping ? groupSalaryRows(rows, view.grouping) : null;
  const totals = byPeople(data?.totals ?? []);
  const shownTotals = totals.length > PILLS_SHOWN + 1 ? totals.slice(0, PILLS_SHOWN) : totals;
  const totalCells = (total: (typeof totals)[number]) => {
    const m = (amount: number, signed = false) => money({ amount, currency: total.currency }, { signed });
    return [
      <span key="p" className="block text-right font-semibold text-primary tabular-nums">{m(total.toBePaid)}</span>,
      <span key="s" className="block text-right text-secondary tabular-nums">{m(total.salary)}</span>,
      <AmountText key="t" amount={-Math.abs(total.takenOff)} text={total.takenOff === 0 ? null : m(-Math.abs(total.takenOff), true)} />,
      <AmountText key="a" amount={total.added} text={total.added === 0 ? null : m(total.added, true)} />,
      <span key="o" />,
      <span key="r" />,
    ];
  };

  return (
    <>
      <div className="mt-5 flex-none">
        {pillCounts ? <CurrencyPills counts={pillCounts} value={view.currency} onChange={onCurrency} /> : <span className="block h-8" />}
      </div>
      <div className="mt-4 -mx-(--edge) flex min-h-0 flex-1 flex-col [--edge:var(--page-padding-narrow)] xl:[--edge:var(--page-padding)]">
        <SalaryGrid
          columns={columns}
          template={PAY_PERIOD_GRID}
          minWidth={PAY_PERIOD_MIN}
          overlay={state.overlay}
          label={t("page.tabs.payPeriod")}
          footer={
            data && totals.length > 0 ? (
              <PinnedTotal
                className="-mx-3"
                gridTemplate={PAY_PERIOD_GRID}
                rows={shownTotals.map((total) => ({
                  key: total.currency,
                  label: t("page.total", { currency: total.currency }),
                  note: t("page.people", { count: total.people }),
                  cells: totalCells(total),
                }))}
                footer={
                  shownTotals.length < totals.length ? (
                    <BreakdownLink onClick={() => setAllTotals(true)}>{t("page.showAllCurrencies", { count: totals.length })}</BreakdownLink>
                  ) : null
                }
              />
            ) : null
          }
        >
          {state.loading
            ? Array.from({ length: 12 }).map((_, i) => <SalarySkeletonRow key={i} index={i} template={PAY_PERIOD_GRID} cells={4} />)
            : groups
              ? groups.map((g) => (
                  <SalaryGroupSection
                    key={g.key}
                    title={view.grouping === "CURRENCY" ? g.name ?? "" : bandTitle(tCommon, view.grouping as PeopleGrouping, g.id, g.name)}
                    count={g.rows.length}
                  >
                    {g.rows.map(row)}
                  </SalaryGroupSection>
                ))
              : rows.map(row)}
        </SalaryGrid>
      </div>

      {periodsOf ? (
        <PayPeriodsDialog
          open
          onOpenChange={(open) => !open && setPeriodsOf(null)}
          userId={periodsOf.id}
          firstName={periodsOf.firstName}
          fullName={periodsOf.fullName}
        />
      ) : null}
      <TotalsByCurrencyDialog
        open={allTotals}
        onOpenChange={setAllTotals}
        subtitle={t("page.totalsSubtitle", {
          period: data ? periodLabel({ periodStart: data.period.start, periodEnd: data.period.end }) : "",
          count: totals.length,
        })}
        rows={totals.map((total) => ({ currency: total.currency, people: total.people, amount: total.toBePaid }))}
        amountLabel={t("page.toBePaid")}
        onPick={(currency) => {
          setAllTotals(false);
          onCurrency(currency);
        }}
      />
    </>
  );
}

function SalariesTab({
  view,
  report,
  search,
  onClearFilters,
  onCurrency,
}: {
  view: SalaryPageView;
  report: ReturnType<typeof useSalariesReport>;
  search: string;
  onClearFilters: () => void;
  onCurrency: (currency: string | null) => void;
}) {
  const t = useTranslations("salary");
  const tCommon = useTranslations("common");
  const formatDate = useSalaryDate();
  const { money, percent } = useMoney();
  const [allTotals, setAllTotals] = useState(false);
  const data = report.data;
  const pillCounts = useWholeListCounts(data?.currencies, view.query.trim().length >= 2);
  const rows = useMemo(() => (data?.rows ?? []).map((r) => ({ ...r, currency: r.current.currency })), [data]);
  const state = useListState({
    error: report.error,
    isLoading: report.isLoading,
    empty: rows.length === 0,
    view,
    search,
    onRetry: () => void report.refetch(),
    onClearFilters: () => {
      onClearFilters();
      onCurrency(null);
    },
  });
  const year = view.unit === "YEAR";
  const columns = [
    { key: "person", label: t("page.person"), icon: UserIcon },
    { key: "salary", label: t("page.salary"), icon: Coins01Icon },
    { key: "raise", label: t("page.lastRaise"), icon: ChartIncreaseIcon },
    { key: "since", label: t("page.since"), icon: Calendar03Icon },
    { key: "next", label: t("page.nextChange"), icon: CalendarClockIcon },
    { key: "rest", label: "" },
  ];
  // Year is a month × 12; an hourly person stays "€30 an hour" in both.
  const scaled = (amount: number, currency: string, basis: "MONTH" | "HOUR") =>
    basis === "HOUR"
      ? t("perAmount.HOUR", { amount: money({ amount, currency }, { cents: true }) })
      : money({ amount: year ? amount * 12 : amount, currency });

  const row = (r: SalarySalariesRowDTO & { currency: string }) => (
    <Link
      key={r.person.id}
      href={profileTab(r.person.id, "salary")}
      data-grid-row="body"
      role="row"
      className="group/row cursor-pointer outline-none focus-visible:shadow-focus"
      style={{ gridTemplateColumns: SALARIES_GRID }}
    >
      <PersonCell person={r.person} />
      <NumberCell start className="font-semibold text-primary">{scaled(r.current.amount, r.current.currency, r.current.basis)}</NumberCell>
      <span role="cell" className="flex px-3">
        {r.lastChange?.kind === "START" ? (
          <span className="text-body text-tertiary">{t("page.new")}</span>
        ) : r.lastChange && r.lastChange.percent !== null && (r.lastChange.kind === "RAISE" || r.lastChange.kind === "CUT") ? (
          <span className="inline-flex h-6 items-center rounded-pill bg-status-approved-bg px-2 text-hint font-semibold text-status-approved-text tabular-nums">
            {r.lastChange.percent >= 0 ? "+" : "−"}
            {percent(r.lastChange.percent)}
          </span>
        ) : r.lastChange?.kind === "NEW_CURRENCY" ? (
          <span className="text-body text-tertiary">{t("panel.newCurrency")}</span>
        ) : (
          <span className="text-body text-tertiary">{t("none")}</span>
        )}
      </span>
      <NumberCell start className={r.since ? "text-secondary" : "text-tertiary"}>{r.since ? formatDate(r.since) : t("none")}</NumberCell>
      <NumberCell start className={r.next ? "text-secondary" : "text-tertiary"}>
        {r.next
          ? t("page.nextOn", { amount: scaled(r.next.amount, r.next.currency, r.current.basis), date: formatDate(r.next.effectiveFrom) })
          : t("none")}
      </NumberCell>
      <span />
    </Link>
  );

  const groups = view.grouping ? groupSalaryRows(rows, view.grouping) : null;
  const totals = byPeople(data?.totals ?? []);
  const shownTotals = totals.length > PILLS_SHOWN + 1 ? totals.slice(0, PILLS_SHOWN) : totals;

  return (
    <>
      <div className="mt-5 flex-none">
        {pillCounts ? <CurrencyPills counts={pillCounts} value={view.currency} onChange={onCurrency} /> : <span className="block h-8" />}
      </div>
      <div className="mt-4 -mx-(--edge) flex min-h-0 flex-1 flex-col [--edge:var(--page-padding-narrow)] xl:[--edge:var(--page-padding)]">
        <SalaryGrid
          columns={columns}
          template={SALARIES_GRID}
          minWidth={SALARIES_MIN}
          overlay={state.overlay}
          label={t("page.tabs.salaries")}
          footer={
            data && totals.length > 0 ? (
              <PinnedTotal
                className="-mx-3"
                gridTemplate={SALARIES_GRID}
                rows={shownTotals.map((total) => ({
                  key: total.currency,
                  label: t("page.total", { currency: total.currency }),
                  note: t("page.people", { count: total.people }),
                  cells: [
                    <span key="s" className="block font-semibold text-primary tabular-nums">
                      {money({ amount: year ? total.monthly * 12 : total.monthly, currency: total.currency })}
                    </span>,
                    <span key="r" />,
                    <span key="d" />,
                    <span key="n" />,
                    <span key="x" />,
                  ],
                }))}
                footer={
                  shownTotals.length < totals.length ? (
                    <BreakdownLink onClick={() => setAllTotals(true)}>{t("page.showAllCurrencies", { count: totals.length })}</BreakdownLink>
                  ) : null
                }
              />
            ) : null
          }
        >
          {state.loading
            ? Array.from({ length: 12 }).map((_, i) => <SalarySkeletonRow key={i} index={i} template={SALARIES_GRID} cells={4} start />)
            : groups
              ? groups.map((g) => (
                  <SalaryGroupSection
                    key={g.key}
                    title={view.grouping === "CURRENCY" ? g.name ?? "" : bandTitle(tCommon, view.grouping as PeopleGrouping, g.id, g.name)}
                    count={g.rows.length}
                  >
                    {g.rows.map(row)}
                  </SalaryGroupSection>
                ))
              : rows.map(row)}
        </SalaryGrid>
      </div>

      <TotalsByCurrencyDialog
        open={allTotals}
        onOpenChange={setAllTotals}
        subtitle={t("page.totalsSubtitleSalaries", { count: totals.length })}
        rows={totals.map((total) => ({ currency: total.currency, people: total.people, amount: year ? total.monthly * 12 : total.monthly }))}
        amountLabel={t("page.salary")}
        onPick={(currency) => {
          setAllTotals(false);
          onCurrency(currency);
        }}
      />
    </>
  );
}
