"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { useRouter } from "next/navigation";
import { AiMagicIcon, Cancel01Icon, FlashIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchBox } from "@/components/ui/SearchBox";
import { useAutomation, useAutomationRuns } from "@/components/modules/automations/hooks";
import { RunStatusBadge, RunWindow, useFieldChangeLine } from "./seams";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import type { AutomationRun, RunChip, RunCounts } from "@/models/automations";
import { formatShortDate, formatShortRange, useDisplayLanguage } from "@/lib/date";
import { cn } from "@/lib/cn";
import { automationsHref } from "../list/listModel";
import { useCount, useWhen } from "../list/format";

/** The chips of Activity: All · Needs attention (failed) · Waiting · Next 7 days. */
export type ActivityChip = Extract<RunChip, "ALL" | "FAILED" | "WAITING" | "NEXT_7_DAYS">;

/** The chips of Activity, in order, and the count each reads from `RunSlice.counts`. */
export const ACTIVITY_CHIPS: { chip: ActivityChip; count: keyof RunCounts }[] = [
  { chip: "ALL", count: "all" },
  { chip: "FAILED", count: "failed" },
  { chip: "WAITING", count: "waiting" },
  { chip: "NEXT_7_DAYS", count: "next7Days" },
];

export const isActivityChip = (value: string | null | undefined): value is ActivityChip =>
  ACTIVITY_CHIPS.some((entry) => entry.chip === value);

const PAGE_SIZE = 30;

/** The moment a row is about: what is coming for a run still ahead, what happened for the rest. */
export const runMoment = (run: AutomationRun): string | null =>
  run.status === "SCHEDULED" || run.status === "WAITING"
    ? run.nextDate ?? run.triggerDate ?? run.createdAt
    : run.finishedAt ?? run.createdAt;

/** Agents · Flows at the toolbar's right end: none picked shows both. */
type Kind = "AGENT" | "FLOW";
const KINDS: Kind[] = ["AGENT", "FLOW"];

/**
 * Activity: every run of every agent and flow, or one's history (`automationId`, from a card's History, shown as a
 * removable chip). A row opens the run in the editor; a run named in the address (`?run=`, "See why" on a card) opens
 * beside the table.
 */
export const ActivityTab: React.FC<{
  automationId: string | null;
  runId: string | null;
  initialChip?: ActivityChip;
  /** "See why" on a card: open the newest failed run once the list is in. */
  openLatest?: boolean;
  canManage: boolean;
  onAutomationChange: (automationId: string | null) => void;
  onRunChange: (runId: string | null) => void;
}> = ({ automationId, runId, initialChip = "ALL", openLatest = false, canManage, onAutomationChange, onRunChange }) => {
  const t = useTranslations("automationsList");
  const tCommon = useTranslations("common");
  const count = useCount();

  const [chip, setChip] = React.useState<ActivityChip>(initialChip);
  const [kinds, setKinds] = React.useState<Kind[]>([]);
  const [search, setSearch] = React.useState("");
  const q = useDebouncedValue(search, 300);

  const picked = useAutomation(automationId);
  const runs = useAutomationRuns({ automationId, chip, q: q.trim() || null, size: PAGE_SIZE, countsFollowSearch: true });

  const pages = runs.data?.pages ?? [];
  // Every run the server keeps is a flow's: agents do not run there yet, so Agents alone leaves nothing.
  const agentsOnly = kinds.length === 1 && kinds[0] === "AGENT";
  const rows = React.useMemo(
    () => (agentsOnly ? [] : (runs.data?.pages ?? []).flatMap((page) => page.content)),
    [agentsOnly, runs.data],
  );
  const counts = pages[0]?.counts ?? null;
  const outsideScope = pages[pages.length - 1]?.outsideScope ?? 0;
  const searching = q.trim() !== "";

  // "See why": the newest failure opens by itself, once.
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (!openLatest || opened.current || runId || !rows[0]) return;
    opened.current = true;
    onRunChange(rows[0].id);
  }, [openLatest, runId, rows, onRunChange]);

  const showAll = () => {
    setChip("ALL");
    setKinds([]);
  };

  // Nothing has ever run: no toolbar, there is nothing to search or count.
  if (!runs.isLoading && !runs.error && !automationId && !searching && chip === "ALL" && counts?.all === 0) {
    return <EmptyState scene="automations" title={t("activity.empty.title")} description={t("activity.empty.description")} />;
  }

  const toolbar = (
    // Wraps rather than overlaps: beside an open run the column is narrow.
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <SearchBox searchIn="runs" value={search} onChange={setSearch} />
        {automationId ? (
          <span className="inline-flex h-8 max-w-[360px] shrink-0 items-center gap-1.5 rounded-pill border border-accent-muted bg-accent-muted pr-2 pl-3 text-label text-accent-text">
            <span className="truncate">{picked.data?.name ?? ""}</span>
            <button
              type="button"
              aria-label={t("activity.clearOne")}
              className="inline-flex shrink-0 items-center rounded-pill focus-visible:shadow-focus focus-visible:outline-none"
              onClick={() => onAutomationChange(null)}
            >
              <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
            </button>
          </span>
        ) : null}
        <div className="flex flex-wrap items-center gap-2" role="group">
          {ACTIVITY_CHIPS.map((entry) => (
            <FilterChip
              key={entry.chip}
              selected={chip === entry.chip}
              onClick={() => setChip(entry.chip)}
              count={
                counts ? (
                  <span className="tabular-nums">{count(counts[entry.count])}</span>
                ) : (
                  <Skeleton className="inline-block h-3 w-5 rounded-pill align-middle" />
                )
              }
            >
              {t(`activity.chips.${entry.chip}`)}
            </FilterChip>
          ))}
        </div>
      </div>
      {/* One agent or flow is already one kind. */}
      {automationId ? null : (
        <div className="flex items-center gap-2" role="group" aria-label={t("activity.kindsLabel")}>
          {KINDS.map((kind) => (
            <FilterChip
              key={kind}
              noCheck
              selected={kinds.includes(kind)}
              onClick={() => setKinds((current) => (current.includes(kind) ? current.filter((k) => k !== kind) : [...current, kind]))}
            >
              <Icon icon={kind === "AGENT" ? AiMagicIcon : FlashIcon} size="sm" className="size-3.5" />
              {t(`activity.kinds.${kind}`)}
            </FilterChip>
          ))}
        </div>
      )}
    </div>
  );

  const showAllButton = (
    <Button type="button" variant="secondary" onClick={showAll}>
      {t("activity.showAll")}
    </Button>
  );

  let body: React.ReactNode;
  if (runs.isLoading) {
    body = <RunsTable oneAutomation={Boolean(automationId)} rows={[]} loading />;
  } else if (runs.error) {
    body = (
      <ErrorState
        error={runs.error}
        title={t("activity.error.title")}
        message={t("activity.error.description")}
        onRetry={() => void runs.refetch()}
      />
    );
  } else if (rows.length === 0 && searching) {
    // The field's own × clears the search.
    body = <NoResults title={tCommon("emptyState.nothingCalled", { query: q.trim() })} />;
  } else if (rows.length === 0 && agentsOnly) {
    body = <NoResults scene="no-match-s" title={t("noResults.title", { kind: "AGENT" })} hint="" action={showAllButton} />;
  } else if (rows.length === 0 && chip !== "ALL") {
    body = (
      <NoResults
        scene="no-match-s"
        title={t(`activity.zero.${chip}`)}
        hint={chip === "FAILED" ? t("activity.zeroLine.FAILED") : ""}
        action={showAllButton}
      />
    );
  } else if (rows.length === 0) {
    body = <EmptyState scene="automations" title={t("activity.empty.title")} description={t("activity.empty.description")} />;
  } else {
    body = (
      <RunsTable
        oneAutomation={Boolean(automationId)}
        rows={rows}
        selectedRunId={runId}
        hasMore={Boolean(runs.hasNextPage)}
        loadingMore={runs.isFetchingNextPage}
        onLoadMore={() => void runs.fetchNextPage()}
        outsideScope={outsideScope}
      />
    );
  }

  return (
    <div className="flex min-h-0 gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {toolbar}
        {body}
      </div>
      {runId ? (
        <aside className="w-[340px] shrink-0">
          <RunWindow runId={runId} definition={null} canManage={canManage} onClose={() => onRunChange(null)} />
        </aside>
      ) : null}
    </div>
  );
};

const HEAD = "h-9 py-0 text-hint font-medium text-tertiary";
const CELL = "h-[60px] py-0";

/**
 * The endless table: Person · Agent or flow · When · Status, with See why at the row's end; one agent or flow's history
 * drops its column. Widths follow the content and are never equal: the names give up room first and cut with "…".
 */
const RunsTable: React.FC<{
  oneAutomation: boolean;
  rows: AutomationRun[];
  loading?: boolean;
  selectedRunId?: string | null;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  outsideScope?: number;
}> = ({ oneAutomation, rows, loading = false, selectedRunId = null, hasMore = false, loadingMore = false, onLoadMore, outsideScope = 0 }) => {
  const t = useTranslations("automationsList");
  const router = useRouter();
  const when = useWhen();
  const about = useAboutLine();
  const sentinel = React.useRef<HTMLTableRowElement>(null);

  React.useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasMore || !onLoadMore) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !loadingMore) onLoadMore();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, onLoadMore]);

  const widths = oneAutomation ? ["w-[50%]", "w-[20%]", "w-[30%]"] : ["w-[35%]", "w-[30%]", "w-[14%]", "w-[21%]"];
  const columns = oneAutomation ? 3 : 4;
  const open = (run: AutomationRun) => router.push(automationsHref.run(run.ruleId, run.id));

  return (
    <div className="flex flex-col">
      <div>
        <Table className="table-fixed">
          <TableHeader className="sticky top-0 z-10 bg-page">
            <TableRow className="border-divider">
              <TableHead className={cn(widths[0], HEAD)}>{t("activity.columns.person")}</TableHead>
              {!oneAutomation && (
                <TableHead className={cn(widths[1], HEAD)}>{t("activity.columns.automation")}</TableHead>
              )}
              <TableHead className={cn(widths[oneAutomation ? 1 : 2], HEAD)}>{t("activity.columns.when")}</TableHead>
              <TableHead className={cn(widths[oneAutomation ? 2 : 3], HEAD)}>{t("activity.columns.status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <TableRow key={i} className="h-[60px] border-divider">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-7 rounded-pill" />
                        <div className="flex flex-col gap-1.5">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                    </TableCell>
                    {Array.from({ length: columns - 1 }, (_, c) => (
                      <TableCell key={c}>
                        <Skeleton className="h-4 w-20 rounded-control" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : rows.map((run) => {
                  const subtitle = about(run);
                  return (
                    <TableRow
                      key={run.id}
                      data-test="run-row"
                      tabIndex={0}
                      aria-selected={run.id === selectedRunId}
                      className={cn("cursor-pointer border-divider", run.id === selectedRunId && "bg-accent-subtle")}
                      onClick={() => open(run)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") open(run);
                      }}
                    >
                      <TableCell className={CELL}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <PersonAvatar
                            name={run.person?.name}
                            avatarUrl={run.person?.avatarUrl}
                            size={28}
                          />
                          <div className="min-w-0">
                            <PersonName
                              id={run.person?.id}
                              title={run.person?.name ?? undefined}
                              className="block truncate text-body font-medium text-primary"
                            >
                              {run.person?.name ?? t("card.someone")}
                            </PersonName>
                            {subtitle ? <p className="truncate text-hint text-tertiary">{subtitle}</p> : null}
                          </div>
                        </div>
                      </TableCell>
                      {!oneAutomation && (
                        <TableCell className={CELL}>
                          <span className="flex min-w-0 items-center gap-2 text-body text-primary">
                            {/* Every run the server keeps is a flow's. */}
                            <Icon icon={FlashIcon} size="sm" className="shrink-0 text-tertiary" />
                            <span className="truncate" title={run.ruleName ?? undefined}>{run.ruleName}</span>
                          </span>
                        </TableCell>
                      )}
                      <TableCell className={cn(CELL, "text-body text-primary tabular-nums")}>{when(runMoment(run), true)}</TableCell>
                      <TableCell className={CELL}>
                        <div className="flex items-center justify-between gap-3">
                          <RunStatusBadge status={run.status} />
                          {run.status === "FAILED" ? (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={(event) => {
                                event.stopPropagation();
                                open(run);
                              }}
                            >
                              {t("activity.seeWhy")}
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
            {hasMore ? (
              <TableRow ref={sentinel} className="h-[60px]">
                <TableCell colSpan={columns}>
                  <Skeleton className="h-4 w-1/3" />
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
      {!hasMore && !loading && outsideScope > 0 ? (
        <p className="px-4 py-3 text-hint text-tertiary">{t("activity.hidden", { count: outsideScope })}</p>
      ) : null}
    </div>
  );
};

/** The row's second line: what the run was about — a leave and its dates, a process, the date it counted from. */
const useAboutLine = () => {
  const t = useTranslations("automationsList");
  const tShared = useTranslations("automations");
  const language = useDisplayLanguage();
  const fieldChange = useFieldChangeLine();
  return (run: AutomationRun): string => {
    const about = run.about ?? {};
    const text = (key: string) => (typeof about[key] === "string" ? (about[key] as string) : "");
    if (about.kind === "TIME_OFF") {
      const type = text("leaveType");
      const start = text("start");
      const end = text("end");
      if (start) return t("activity.about.leave", { type, range: formatShortRange(start, end || start, { language }) });
      const days = Number(about.days);
      return Number.isFinite(days) && days > 0 ? t("activity.about.leaveDays", { type, days }) : type;
    }
    if (about.kind === "PROCESS") return text("name");
    // "Last name: Novak" for a field change.
    const changed = fieldChange(run);
    if (changed) return changed;
    const date = text("anchorDate") || text("date");
    const trigger = tShared(`trigger.${run.triggerType === "EVENT" ? "PROCESS_COMPLETED" : run.triggerType}`);
    return date ? t("activity.about.dated", { trigger, date: formatShortDate(date, { language }) }) : trigger;
  };
};
