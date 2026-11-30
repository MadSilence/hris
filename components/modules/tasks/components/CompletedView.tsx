"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { TruncatedText } from "@/components/ui/DataTable";
import type { CompletedTasksPage, Ref, Task } from "@/models/lifecycle";
import { groupByMonth } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";
import { DoneTick, Face, SOURCE_ICON, useSourceLabel } from "./TaskPieces";

export type CompletedColumn = "doneBy" | "person";

/**
 * The trail of a sub-view (rule 10 of the round; Documents › Trash): "All tasks" 18/26 grey goes back, › , "Completed"
 * in Ink, then "11 tasks".
 */
export const CompletedTrail: React.FC<{ parent: string; count: number | null; onBack: () => void }> = ({ parent, count, onBack }) => {
  const t = useTranslations("tasks");
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button type="button" onClick={onBack} className="text-section-title font-normal text-tertiary transition-colors hover:text-primary">
        {parent}
      </button>
      <Icon icon={ArrowRight01Icon} size="sm" className="text-tertiary" />
      <span className="text-section-title text-primary">{t("completed.title")}</span>
      {count !== null && count > 0 && <span className="text-body text-tertiary">{t("completed.count", { count })}</span>}
    </div>
  );
};

const PersonCell: React.FC<{ person: Ref | null | undefined }> = ({ person }) =>
  person ? (
    <span className="flex min-w-0 items-center gap-1.5 text-body text-primary">
      <Face person={person} size={20} />
      <TruncatedText text={person.name ?? ""} />
    </span>
  ) : (
    <span />
  );

/**
 * Completed (TG10, TI04; tasks-page TP7): a frameless table — the green done tick · Task · From (source icon + name) ·
 * Done by and/or Person · Completed (the date) — grouped by month ("This month", "October", "December 2025"), the
 * latest first, read a page at a time as the reader scrolls.
 */
export const CompletedView: React.FC<{
  today: string | undefined;
  columns: CompletedColumn[];
  query: {
    data?: { pages: CompletedTasksPage[] };
    isLoading: boolean;
    error: unknown;
    refetch: () => unknown;
    hasNextPage?: boolean;
    isFetchingNextPage?: boolean;
    fetchNextPage: () => unknown;
  };
}> = ({ today, columns, query }) => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  const sourceLabel = useSourceLabel();
  const sentinel = React.useRef<HTMLDivElement>(null);
  const items: Task[] = React.useMemo(() => (query.data?.pages ?? []).flatMap((p) => p.items), [query.data]);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  React.useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !isFetchingNextPage) void fetchNextPage();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (query.error) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (query.isLoading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 rounded-control bg-mist shimmer" />
        ))}
      </div>
    );
  }
  if (items.length === 0) {
    return <EmptyState scene="tasks" title={t("completed.emptyTitle")} description={t("completed.emptyDescription")} />;
  }

  const grid = `20px minmax(240px, 1fr) 220px ${columns.map(() => "220px").join(" ")} 120px`;
  const monthLabel = (month: string) =>
    today && month === today.slice(0, 7) ? t("completed.thisMonth") : month ? dates.month(month, today ?? month) : "";

  return (
    <div className="overflow-x-auto" data-testid="completed-table">
      <div className="min-w-[880px]">
        <div className="grid h-10 items-center gap-4 pr-1 pl-2 text-hint font-medium text-tertiary" style={{ gridTemplateColumns: grid }}>
          <span />
          <span>{t("completed.task")}</span>
          <span>{t("completed.from")}</span>
          {columns.map((c) => (
            <span key={c}>{c === "doneBy" ? t("completed.doneBy") : t("completed.person")}</span>
          ))}
          <span>{t("completed.completedOn")}</span>
        </div>
        {groupByMonth(items).map((group) => (
          <div key={group.month || "none"}>
            <p className="px-2 pt-5 pb-1 text-hint font-medium text-tertiary">{monthLabel(group.month)}</p>
            {group.tasks.map((task) => {
              const source = sourceLabel(task.source);
              return (
                <div
                  key={task.id}
                  data-testid="completed-row"
                  className="grid h-12 items-center gap-4 border-b border-divider pr-1 pl-2"
                  style={{ gridTemplateColumns: grid }}
                >
                  <DoneTick label={t("completed.done")} />
                  <TruncatedText text={task.title} className="text-body text-primary" />
                  <span className="flex min-w-0 items-center gap-1.5 text-body text-secondary">
                    {source && <Icon icon={SOURCE_ICON[task.source ?? "MANUAL"]} size="sm" className="size-3.5 shrink-0 text-tertiary" />}
                    {source && <TruncatedText text={source} />}
                  </span>
                  {columns.map((c) => (
                    <PersonCell key={c} person={c === "doneBy" ? task.completedBy ?? null : task.subject} />
                  ))}
                  <span className="text-body text-tertiary">{task.completedAt ? dates.plain(task.completedAt.slice(0, 10)) : ""}</span>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={sentinel} className="h-4" />
      </div>
    </div>
  );
};
