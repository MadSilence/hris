"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Tick02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchBox } from "@/components/ui/SearchBox";
import { cn } from "@/lib/cn";
import type { FilterDTO } from "@/models/user/fields";
import type { ProcessSummary, ProcessType } from "@/models/lifecycle";
import { ProcessCard } from "./ProcessCard";
import { FinishedList } from "./FinishedList";
import { byType, filterFields, PROCESS_TYPES, visibleProcesses } from "./ongoingModel";

type Query = { data?: ProcessSummary[]; isLoading: boolean; error: unknown; refetch: () => unknown };

const DOT = { ONBOARDING: "bg-process-onboarding", OFFBOARDING: "bg-process-offboarding" } as const;
const LABEL = { ONBOARDING: "text-process-onboarding-text", OFFBOARDING: "text-process-offboarding-text" } as const;

/** Two columns side by side once the area is wide enough — measured on the area, so the AI panel narrows it too. */
export const Columns: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="@container min-w-0">
    <div className="grid grid-cols-1 items-start gap-4 @min-[44rem]:grid-cols-2">{children}</div>
  </div>
);

/** One column's tinted well and its heading: the process's dot, its name and how many. */
export const Column: React.FC<{ type: ProcessType; count?: number; children: React.ReactNode }> = ({ type, count, children }) => {
  const t = useTranslations("lifecycle");
  return (
    <section aria-label={t(`processType.${type}`)} className="flex min-w-0 flex-col gap-2.5 rounded-panel bg-subtle p-3">
      <h2 className="flex items-center gap-2 px-1.5 pt-1 text-label">
        <span aria-hidden className={cn("size-2 rounded-pill", DOT[type])} />
        <span className={LABEL[type]}>{t(`processType.${type}`)}</span>
        {count !== undefined ? <span className="text-hint font-normal text-tertiary tabular-nums">{count}</span> : null}
      </h2>
      {children}
    </section>
  );
};

/**
 * Lifecycle › Ongoing: search, All / Mine, the Filter, and the two columns of running processes; Finished opens the
 * list of those that ended. The manager's view (`readOnly`) has no Mine — everything on it is their team's.
 */
export const OngoingTab: React.FC<{
  ongoing: Query;
  finished: Query;
  readOnly?: boolean;
}> = ({ ongoing, finished, readOnly = false }) => {
  const t = useTranslations("lifecycle");
  const [query, setQuery] = React.useState("");
  const [mine, setMine] = React.useState(false);
  const [filters, setFilters] = React.useState<FilterDTO[]>([]);
  const [showFinished, setShowFinished] = React.useState(false);

  const all = React.useMemo(() => ongoing.data ?? [], [ongoing.data]);
  const fields = React.useMemo(
    () => filterFields([...all, ...(finished.data ?? [])], { team: t("lifecyclePage.filter.team"), startDate: t("lifecyclePage.filter.startDate") }),
    [all, finished.data, t],
  );
  const finishedCount = finished.data?.length ?? 0;

  if (showFinished) {
    const rows = visibleProcesses(finished.data ?? [], { query: "", mine: false, filters: [] });
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2 text-section-title">
          <button type="button" onClick={() => setShowFinished(false)} className="font-medium text-secondary hover:text-primary focus-visible:shadow-focus focus-visible:outline-none">
            {t("lifecyclePage.ongoing")}
          </button>
          <Icon icon={ArrowRight01Icon} size="sm" className="text-primary" />
          <span className="text-primary">{t("lifecyclePage.finished")}</span>
          <span className="text-body font-normal text-tertiary tabular-nums">{finishedCount}</span>
        </div>
        {finished.error ? (
          <ErrorState error={finished.error} title={t("lifecyclePage.states.errorTitle")} message={t("lifecyclePage.states.errorDescription")} onRetry={() => void finished.refetch()} />
        ) : finished.isLoading ? (
          <ListSkeleton />
        ) : rows.length === 0 ? (
          <NoResults title={t("lifecyclePage.finishedList.empty")} hint="" />
        ) : (
          <FinishedList rows={rows} />
        )}
      </div>
    );
  }

  const shown = visibleProcesses(all, { query, mine: mine && !readOnly, filters });
  const columns = byType(shown);

  const body = (() => {
    if (ongoing.error) {
      return (
        <ErrorState
          error={ongoing.error}
          title={t("lifecyclePage.states.errorTitle")}
          message={t("lifecyclePage.states.errorDescription")}
          onRetry={() => void ongoing.refetch()}
        />
      );
    }
    if (ongoing.isLoading) return <BoardSkeleton />;
    if (all.length === 0) {
      // A manager cannot start a process, so their empty page does not tell them to.
      const description = readOnly ? t("lifecyclePage.states.emptyDescriptionTeam") : t("lifecyclePage.states.emptyDescription");
      return <EmptyState scene="onboarding" title={t("lifecyclePage.states.emptyTitle")} description={description} />;
    }
    if (shown.length === 0) {
      if (query.trim()) {
        return <NoResults title={t("lifecyclePage.states.noOneTitle")} hint={t("lifecyclePage.states.noOneHint")} />;
      }
      if (filters.length > 0) {
        return (
          <NoResults
            scene="no-match-s"
            title={t("lifecyclePage.states.noMatchTitle")}
            hint={t("lifecyclePage.states.noMatchHint")}
            action={<Button type="button" variant="secondary" onClick={() => setFilters([])}>{t("lifecyclePage.states.clearAll")}</Button>}
          />
        );
      }
      return (
        <EmptyState
          scene="tasks"
          title={t("lifecyclePage.states.mineEmptyTitle")}
          description={t("lifecyclePage.states.mineEmptyDescription")}
          action={<Button type="button" variant="secondary" onClick={() => setMine(false)}>{t("lifecyclePage.states.showAll")}</Button>}
        />
      );
    }
    return (
      <Columns>
        {PROCESS_TYPES.map((type) => (
          <Column key={type} type={type} count={columns[type].length}>
            {columns[type].map((p) => (
              <ProcessCard key={p.id} process={p} showWhy={mine && !readOnly} />
            ))}
          </Column>
        ))}
      </Columns>
    );
  })();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <SearchBox searchIn="processes" value={query} onChange={setQuery} size="md" />
          {!readOnly ? (
            <>
              <FilterChip noCheck selected={!mine} onClick={() => setMine(false)}>
                {t("lifecyclePage.all")}
              </FilterChip>
              <FilterChip noCheck selected={mine} onClick={() => setMine(true)} data-test="mine-chip">
                <Icon icon={UserIcon} size="sm" />
                {t("lifecyclePage.mine")}
              </FilterChip>
              <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-divider" />
            </>
          ) : null}
          <div className="scroll-thumb -m-1 flex min-w-0 items-center overflow-x-auto p-1">
            <FilterPopover fields={fields} value={filters} onChange={setFilters} />
          </div>
        </div>
        <ArchivedToggle
          count={finishedCount}
          showingArchived={false}
          onChange={setShowFinished}
          label={t("lifecyclePage.finished")}
          icon={Tick02Icon}
        />
      </div>
      {body}
    </div>
  );
};

/** Two columns of three cards in the shape of the real ones while they load. */
const BoardSkeleton: React.FC = () => (
  <Columns>
    {PROCESS_TYPES.map((type) => (
      <Column key={type} type={type}>
        <div aria-busy="true" className="flex flex-col gap-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-3 rounded-card border border-divider bg-card p-4">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-pill" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-1.5 w-55" />
              <Skeleton className="h-6 w-40" />
            </div>
          ))}
        </div>
      </Column>
    ))}
  </Columns>
);

const ListSkeleton: React.FC = () => (
  <div aria-busy="true" className="flex flex-col gap-3">
    {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
  </div>
);
