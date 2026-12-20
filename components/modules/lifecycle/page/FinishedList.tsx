"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { ProcessStatusBadge } from "@/components/modules/lifecycle/processes/ProcessStatusBadge";
import { TruncatedText } from "@/components/ui/DataTable";
import { useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { ProcessSummary } from "@/models/lifecycle";
import { doneOf, groupByMonth } from "./ongoingModel";

const TYPE_TEXT = { ONBOARDING: "text-process-onboarding-text", OFFBOARDING: "text-process-offboarding-text" } as const;
const TYPE_DOT = { ONBOARDING: "bg-process-onboarding", OFFBOARDING: "bg-process-offboarding" } as const;
const GRID = "grid grid-cols-[minmax(0,280fr)_minmax(0,240fr)_minmax(0,150fr)_minmax(0,200fr)_minmax(0,110fr)_minmax(0,120fr)] items-center gap-x-6";

/** The finished and canceled processes, frameless, by the month they closed. A row opens the process. */
export const FinishedList: React.FC<{ rows: ProcessSummary[] }> = ({ rows }) => {
  const t = useTranslations("lifecycle");
  const router = useRouter();
  const dates = useTaskDates();
  const groups = groupByMonth(rows);
  const locale = useDisplayLocale();
  // Many languages write a month in lower case on its own; a heading starts with a capital.
  const monthTitle = (month: string) => {
    const text = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(`${month}-01T00:00:00`));
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  };

  return (
    <div role="table" className="flex flex-col">
      <div role="row" className={cn(GRID, "border-b border-divider pb-2.5 text-hint font-medium text-tertiary")}>
        <span role="columnheader">{t("lifecyclePage.finishedList.person")}</span>
        <span role="columnheader">{t("lifecyclePage.finishedList.process")}</span>
        <span role="columnheader">{t("lifecyclePage.finishedList.finished")}</span>
        <span role="columnheader">{t("lifecyclePage.finishedList.manager")}</span>
        <span role="columnheader">{t("lifecyclePage.finishedList.tasks")}</span>
        <span role="columnheader" />
      </div>
      {groups.map((group) => (
        <div key={group.month} role="rowgroup">
          <div className="pt-4.5 pb-2 text-label font-semibold text-secondary">{monthTitle(group.month)}</div>
          {group.rows.map((p) => (
            <div
              key={p.id}
              role="row"
              tabIndex={0}
              data-test="finished-row"
              onClick={() => router.push(`/processes/${p.id}`)}
              onKeyDown={(e) => { if (e.key === "Enter") router.push(`/processes/${p.id}`); }}
              className={cn(GRID, "cursor-pointer border-b border-divider py-3 hover:bg-row-hover focus-visible:shadow-focus focus-visible:outline-none")}
            >
              <span role="cell" className="flex min-w-0 items-center gap-2.5">
                <PersonAvatar name={p.target.name} avatarUrl={p.target.avatarUrl} size={32} />
                <span className="flex min-w-0 flex-col">
                  <TruncatedText className="text-body font-semibold text-primary" text={p.target.name ?? ""} />
                  {p.targetJob ? <TruncatedText className="text-hint text-tertiary" text={p.targetJob} /> : null}
                </span>
              </span>
              <span role="cell" className="flex min-w-0 flex-col">
                <span className={cn("flex items-center gap-1.5 text-label", TYPE_TEXT[p.type])}>
                  <span aria-hidden className={cn("size-2 shrink-0 rounded-pill", TYPE_DOT[p.type])} />
                  {t(`processType.${p.type}`)}
                </span>
                <TruncatedText className="pl-3.5 text-hint text-tertiary" text={p.templateName} />
              </span>
              <span role="cell" className="text-body text-primary">{p.closedAt ? dates.due(p.closedAt) : ""}</span>
              <span role="cell" className="flex min-w-0 items-center gap-2">
                {p.manager ? (
                  <>
                    <PersonAvatar name={p.manager.name} avatarUrl={p.manager.avatarUrl} size={24} />
                    <TruncatedText className="text-body text-primary" text={p.manager.name ?? ""} />
                  </>
                ) : null}
              </span>
              <span role="cell" className="text-label font-normal text-secondary tabular-nums">
                {t("lifecyclePage.card.progress", { done: doneOf(p), total: p.taskCount })}
              </span>
              <span role="cell">
                <ProcessStatusBadge status={p.status} />
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
