"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { cn } from "@/lib/cn";
import type { ProcessSummary } from "@/models/lifecycle";
import { doneOf } from "./ongoingModel";

const BAR = { ONBOARDING: "bg-process-onboarding", OFFBOARDING: "bg-process-offboarding" } as const;

/**
 * One running process: the person, their template and day, the progress, and the onboarding manager. Under Mine it
 * says why the process is the reader's — their next own task, or that they manage it.
 */
export const ProcessCard: React.FC<{ process: ProcessSummary; showWhy?: boolean }> = ({ process: p, showWhy }) => {
  const t = useTranslations("lifecycle");
  const dates = useTaskDates();
  const done = doneOf(p);
  const percent = p.taskCount > 0 ? Math.round((done / p.taskCount) * 100) : 0;
  const today = useCompanyToday();
  const day = dates.due(p.anchorDate);
  const when = p.type === "OFFBOARDING"
    ? t("lifecyclePage.card.lastDay", { date: day })
    : p.anchorDate > today
      ? t("lifecyclePage.card.starts", { date: day })
      : t("lifecyclePage.card.started", { date: day });
  const place = p.targetJob && p.targetTeam
    ? t("lifecyclePage.card.jobTeam", { job: p.targetJob, team: p.targetTeam })
    : p.targetJob ?? p.targetTeam ?? null;
  const why = !showWhy
    ? null
    : p.myNextTask
      ? p.myNextTask.dueDate
        ? t("lifecyclePage.card.yourTask", { title: p.myNextTask.title, date: dates.due(p.myNextTask.dueDate) })
        : t("lifecyclePage.card.yourTaskNoDate", { title: p.myNextTask.title })
      : p.managedByMe
        ? t("lifecyclePage.card.youManage")
        : null;

  return (
    <Link
      href={`/processes/${p.id}`}
      data-test="process-card"
      className="flex flex-col gap-3 rounded-card border border-divider bg-card p-4 text-primary no-underline shadow-card transition-colors duration-(--duration-hover) hover:border-strong focus-visible:shadow-focus focus-visible:outline-none"
    >
      <div className="flex items-start gap-2.5">
        <PersonAvatar name={p.target.name} avatarUrl={p.target.avatarUrl} size={36} />
        <div className="flex min-w-0 flex-1 flex-col">
          <TruncatedText className="text-body font-semibold" text={p.target.name ?? ""} />
          {place ? <TruncatedText className="text-hint text-tertiary" text={place} /> : null}
        </div>
        {p.overdueTaskCount > 0 ? (
          <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-pill bg-status-pending-bg px-2 text-hint font-semibold text-status-pending-text">
            <Icon icon={Alert02Icon} className="size-3.5 text-status-pending-icon" />
            {t("lifecyclePage.card.overdue", { count: p.overdueTaskCount })}
          </span>
        ) : p.status === "PLANNED" ? (
          <span className="inline-flex h-6 shrink-0 items-center rounded-pill bg-mist px-2 text-hint font-semibold text-secondary">
            {t("lifecyclePage.card.planned")}
          </span>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-4 text-hint text-tertiary">
        <TruncatedText text={p.templateName} />
        <span className="shrink-0">{when}</span>
      </div>

      {/* A finished process with no tasks has no progress to draw. */}
      {!p.closedAt || p.taskCount > 0 ? (
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-55 max-w-full overflow-hidden rounded-pill bg-mist" aria-hidden>
            <span className={cn("block h-full rounded-pill", BAR[p.type])} style={{ width: `${percent}%` }} />
          </span>
          <span className="text-label font-normal text-secondary tabular-nums">
            {t("lifecyclePage.card.progress", { done, total: p.taskCount })}
          </span>
        </div>
      ) : null}

      {why ? (
        <div className="flex items-center gap-2 rounded-control bg-accent-subtle px-2.5 py-2 text-label font-normal text-accent-text">
          <Icon icon={UserIcon} size="sm" className="shrink-0" />
          <TruncatedText text={why} />
        </div>
      ) : null}

      {p.manager ? (
        <div className="flex items-center gap-2 border-t border-divider pt-3">
          <PersonAvatar name={p.manager.name} avatarUrl={p.manager.avatarUrl} size={24} />
          <span className="truncate text-label font-normal text-primary">{p.manager.name}</span>
          <span className="shrink-0 text-hint text-tertiary">{t("lifecyclePage.card.managerRole", { type: p.type })}</span>
        </div>
      ) : null}
    </Link>
  );
};
