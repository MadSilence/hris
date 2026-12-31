"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, LayersIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { ChoiceMenuContent } from "@/components/desact/choice-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { useCanAccess } from "@/components/auth/useAccess";
import { ForbiddenError } from "@/components/clients/exceptions";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { ListToolbar } from "@/components/ui/ListToolbar/ListToolbar";
import PageTitle from "@/components/layout/PageTitle";
import { ShareFilterChips, ShareViewButton, ShareViewPill, ViewsRow, shareChipClass, type ViewPill } from "@/components/ui/SavedViews";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useShortDates, dateToISO } from "@/lib/date";
import { profileTab } from "@/models/user/profileTab";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import {
  useAttendanceReport,
  useAttendanceViewMutations,
  useAttendanceViews,
  usePayPeriod,
  useInvalidateAttendance,
} from "@/components/modules/attendance/hooks";
import { AttendanceGrid } from "@/components/modules/attendance/grid";
import type { AttendanceRemindRequest, AttendanceReportRow, AttendanceView as SavedView } from "@/models/attendance";
import { AttendanceExportDialog } from "./AttendanceExportDialog";
import { AttendanceLegend } from "./AttendanceLegend";
import { groupRows } from "./groupRows";
import { type AttendanceGroup, useAttendanceView } from "./useAttendanceView";

const SEARCH_DEBOUNCE_MS = 300;
const EVERYONE = "everyone";

const daysBetween = (from: string, to: string): string[] => {
  const out: string[] = [];
  const [y, m, d] = from.split("-").map(Number);
  for (let date = new Date(y, m - 1, d); ; date.setDate(date.getDate() + 1)) {
    const iso = dateToISO(date);
    if (iso > to) break;
    out.push(iso);
  }
  return out;
};

/**
 * The Attendance page: people × the days of the company's pay period, the hours each logged, who has days with no hours
 * — and Remind for those. A person opens on their profile's Attendance tab; the view lives in the URL, so "‹ Attendance"
 * lands back on it. Gated on `PEOPLE.ATTENDANCE MANAGE`; every number comes from the backend's one calculation.
 */
export const AttendanceOverviewContainer: React.FC = () => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const shortDates = useShortDates();
  const { view, setTab, setDate, setQuery, setFilters, setGroup, apply } = useAttendanceView();
  const fields = useUserFields();
  const canLogForOthers = useCanAccess("PEOPLE.ATTENDANCE_FOR_OTHERS", "EDIT");
  const [search, setSearch] = useState(view.query);
  const [exporting, setExporting] = useState(false);
  const [reminding, setReminding] = useState<ReadonlySet<string>>(new Set());
  // Reminded here and still under Undo: the row says so before the server does.
  const [held, setHeld] = useState<ReadonlySet<string>>(new Set());

  // The box answers at once; the URL, and with it the query, follows once typing pauses.
  useEffect(() => {
    if (search === view.query) return;
    const timer = setTimeout(() => setQuery(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, view.query, setQuery]);

  const period = usePayPeriod(view.date);
  const today = period.data?.today ?? "";
  const payWindow = useMemo(() => period.data
    ? {
      from: period.data.from,
      to: period.data.to,
      expectedUntil: today >= period.data.from && today <= period.data.to ? today : null,
    }
    : null, [period.data, today]);
  const dates = useMemo(() => (payWindow ? daysBetween(payWindow.from, payWindow.to) : []), [payWindow]);

  const question = { ...(payWindow ?? { from: "", to: "", expectedUntil: null }), q: view.query, filters: view.filters };
  const groupBy = view.group === "none" ? null : view.group === "team" ? "TEAM" : "DEPARTMENT";
  const report = useAttendanceReport({ ...question, missingOnly: view.tab === "missing", groupBy }, Boolean(payWindow));
  const rows = useMemo(
    () => (report.data?.pages ?? []).flatMap((page) => page.items).map((row) => (held.has(row.person.id) ? { ...row, remindedToday: true } : row)),
    [report.data, held],
  );
  const firstPage = report.data?.pages[0];
  // Never the page's `total`: while a tab loads, the rows shown are the other tab's and their total counts everyone.
  const missingTotal = firstPage?.missingTotal ?? null;
  const narrowed = view.query.trim().length >= 2 || view.filters.length > 0;

  // ── Saved views ──────────────────────────────────────────────────────────────────────────────────────────────────
  const views = useAttendanceViews();
  const viewMutations = useAttendanceViewMutations();
  const savedViews = useMemo(() => views.data ?? [], [views.data]);
  const builtIns = useMemo<ViewPill<SavedView>[]>(() => [{ id: EVERYONE, name: tCommon("savedViews.everyone") }], [tCommon]);
  const activeId = view.view ?? (view.filters.length === 0 && !view.query ? EVERYONE : null);
  const activeName = activeId ? [...builtIns, ...savedViews].find((v) => v.id === activeId)?.name ?? null : null;
  const pick = (id: string) => {
    if (id === EVERYONE) {
      setSearch("");
      apply(null, { tab: view.tab });
      return;
    }
    const saved = savedViews.find((v) => v.id === id);
    if (!saved) return;
    setSearch(saved.payload.q ?? "");
    apply(id, { q: saved.payload.q, filters: saved.payload.filters, group: saved.payload.group, tab: saved.payload.tab });
  };
  const payload = () => ({ tab: view.tab, q: view.query, filters: view.filters, group: view.group });

  const deleteView = async (saved: SavedView) => {
    if ((await viewMutations.remove.hold(saved)) && saved.id === view.view) pick(EVERYONE);
  };

  // ── Remind ───────────────────────────────────────────────────────────────────────────────────────────────────────
  // Held on the server, not sent at once: the toast offers Undo until the server sends the reminders. Remind all is
  // held against the company, Remind against the person, so each press is one hold.
  const invalidateAttendance = useInvalidateAttendance();
  const { company } = useCompanyData();
  const sendReminders = async (userIds: string[] | null, single: AttendanceReportRow | null) => {
    if (!payWindow) return;
    const targetId = single ? single.person.id : company?.id;
    if (!targetId) return;
    const body: AttendanceRemindRequest = {
      ...payWindow,
      q: view.query.trim().length >= 2 ? view.query.trim() : null,
      filters: view.filters.length ? view.filters : null,
      userIds,
    };
    // Who Remind all reaches: everyone with a missing day not reminded today; past the loaded page, the tab's count.
    // Somebody in two teams has a row under each and gets one reminder.
    const waiting = [...new Map(rows.map((r) => [r.person.id, r])).values()]
      .filter((r) => (r.totals.missingDays ?? 0) > 0 && !r.remindedToday);
    const count = report.hasNextPage ? missingTotal ?? waiting.length : waiting.length;
    if (!single && count === 0) {
      showSuccess(t("remind.everyoneAlready"));
      return;
    }
    const onlyName = single
      ? single.person.preferredName || single.person.firstName || ""
      : count === 1 ? waiting[0]?.person.preferredName || waiting[0]?.person.firstName || undefined : undefined;
    const ids = userIds ?? waiting.map((r) => r.person.id);
    const letGo = () => setHeld((current) => new Set([...current].filter((id) => !ids.includes(id))));
    setReminding(new Set(ids));
    try {
      const isHeld = await holdWithUndo({
        kind: "ATTENDANCE_REMIND",
        targetId,
        payload: body as unknown as Record<string, unknown>,
        message: onlyName !== undefined ? t("remind.sentOne", { name: onlyName }) : t("remind.sentMany", { count }),
        invalidate: invalidateAttendance,
        onUndone: letGo,
        onSettled: letGo,
      });
      if (isHeld) setHeld((current) => new Set([...current, ...ids]));
    } finally {
      setReminding(new Set());
    }
  };

  const openPerson = useCallback((row: AttendanceReportRow, extra?: Record<string, string>) => {
    const query = new URLSearchParams({ ...(payWindow ? { day: payWindow.from } : {}), ...extra }).toString();
    router.push(`${profileTab(row.person.id, "attendance")}?${query}`);
  }, [router, payWindow]);

  if (report.error instanceof ForbiddenError || period.error instanceof ForbiddenError) return <AccessDenied/>;

  const groups = groupRows(rows);
  const empty = view.tab === "missing" && !narrowed
    ? <EmptyState scene="attendance" title={t("grid.nothingMissingTitle")} description={t("grid.nothingMissingDescription")} />
    : narrowed
      ? (search.trim()
        ? <NoResults title={tCommon("emptyState.nothingCalled", { query: search.trim() })}/>
        : <NoResults scene="no-match-s" hint={tCommon("emptyState.tryFewerFilters")}/>)
      : <EmptyState scene="attendance" title={t("overview.emptyTitle")} description={t("overview.emptyDescription")} />;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <section className="flex flex-none items-start gap-3 max-sm:flex-wrap">
        <PageTitle>{t("page.title")}</PageTitle>
        <span className="flex-1" />
        <ShareViewButton
          href={() => {
            // The link names the period it was shared on; without it, it would open whatever period is current then.
            const params = new URLSearchParams(view.search);
            if (!params.has("date") && payWindow) params.set("date", payWindow.from);
            return `${window.location.pathname}?${params.toString()}`;
          }}
          name={activeName}
          description={t("share.keeps")}
        >
          {activeName ? <ShareViewPill name={activeName} /> : null}
          <ShareFilterChips fields={fields.data ?? []} filters={view.filters} />
          {payWindow && <span className={shareChipClass}>{shortDates.range(payWindow.from, payWindow.to)}</span>}
        </ShareViewButton>
        <Button type="button" variant="secondary" onClick={() => setExporting(true)}>
          <Icon icon={Upload04Icon} size="sm" />
          {t("overview.export")}
        </Button>
      </section>

      <div className="flex flex-none items-center gap-6">
        <Tabs value={view.tab} onValueChange={(value) => setTab(value === "missing" ? "missing" : "hours")}>
          <TabsList aria-label={t("page.title")}>
            <TabsTrigger value="hours">{t("tabs.hours")}</TabsTrigger>
            <TabsTrigger value="missing" className="gap-1.5">
              {t("tabs.missing")}
              {missingTotal !== null && missingTotal > 0 && (
                <span className="text-label font-normal tabular-nums text-tertiary">{missingTotal}</span>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <AttendanceLegend variant={view.tab} />
      </div>

      <ViewsRow
        builtIns={builtIns}
        views={savedViews}
        activeId={activeId}
        onPick={pick}
        onSave={(name) => viewMutations.create.mutate(
          { name, payload: payload() },
          {
            onSuccess: (created) => {
              apply(created.id, { q: view.query, filters: view.filters, group: view.group, tab: view.tab });
              showSuccess(t("views.saved"));
            },
            onError: showError,
          },
        )}
        onRename={(saved, name) => viewMutations.update.mutate({ id: saved.id, name, payload: saved.payload }, { onError: showError })}
        onDelete={(saved) => void deleteView(saved)}
        onReorder={(ids) => viewMutations.reorder.mutate(ids, { onError: showError })}
        busy={viewMutations.create.isPending || viewMutations.update.isPending || viewMutations.remove.isPending}
      />

      <ListToolbar
        search={{ searchIn: "people", value: search, onChange: setSearch }}
        filter={
          <FilterPopover
            fields={fields.data ?? []}
            isLoadingFields={fields.isLoading}
            value={view.filters}
            onChange={(filters) => setFilters(filters, null)}
          />
        }
        secondary={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" className="text-secondary">
                  <Icon icon={LayersIcon} size="sm" />
                  {view.group === "none" ? t("group.label") : t(`group.${view.group}`)}
                  <Icon icon={ArrowDown01Icon} size="sm" />
                </Button>
              </DropdownMenuTrigger>
              <ChoiceMenuContent<AttendanceGroup>
                align="start"
                className="w-55"
                label={tCommon("grouping.groupBy")}
                options={[
                  { value: "none", label: t("group.none") },
                  { value: "team", label: t("group.team") },
                  { value: "department", label: t("group.department") },
                ]}
                value={view.group}
                onChange={setGroup}
              />
            </DropdownMenu>
            <span className="text-label font-normal text-tertiary">{t("period.label")}</span>
            <div className="flex h-9 items-center rounded-control border border-field bg-card">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("tab.strip.previous")}
                disabled={!period.data}
                onClick={() => period.data && setDate(period.data.previousFrom)}
              >
                <Icon icon={ArrowLeft01Icon} size="sm" />
              </Button>
              <span className="min-w-32 px-1 text-center text-body tabular-nums text-primary">
                {payWindow ? shortDates.range(payWindow.from, payWindow.to) : ""}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("tab.strip.next")}
                disabled={!period.data}
                onClick={() => period.data && setDate(period.data.nextFrom)}
              >
                <Icon icon={ArrowRight01Icon} size="sm" />
              </Button>
            </div>
          </>
        }
      />

      {(report.error && !report.data) || (period.error && !period.data) ? (
        <ErrorState
          error={report.error ?? period.error}
          onRetry={() => void (period.error ? period.refetch() : report.refetch())}
        />
      ) : (
        <AttendanceGrid
          dates={dates}
          today={today}
          groups={groups}
          noGroupName={view.group === "department" ? tCommon("grouping.noDepartment") : undefined}
          variant={view.tab}
          isLoading={report.isLoading || period.isLoading}
          refreshing={report.isPlaceholderData || period.isPlaceholderData}
          // After a page that failed the list stops asking by itself: Try again under it does.
          hasNextPage={Boolean(report.hasNextPage) && !report.isFetchNextPageError}
          isFetchingNextPage={report.isFetchingNextPage}
          onLoadMore={() => void report.fetchNextPage()}
          onOpen={(row) => openPerson(row)}
          onLogDay={canLogForOthers ? (row, day) => openPerson(row, { day: day.date, log: "1" }) : undefined}
          onRemind={(row) => void sendReminders([row.person.id], row)}
          onRemindAll={() => void sendReminders(null, null)}
          reminding={reminding}
          empty={empty}
        />
      )}
      {report.isFetchNextPageError && (
        <div className="flex-none">
          <ErrorState compact error={report.error} onRetry={() => void report.fetchNextPage()} />
        </div>
      )}

      {payWindow && (
        <AttendanceExportDialog
          open={exporting}
          onClose={() => setExporting(false)}
          period={payWindow}
          query={view.query}
          filters={view.filters}
          viewName={activeName}
        />
      )}
    </div>
  );
};
