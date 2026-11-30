"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { PersonProcessSummary } from "@/models/lifecycle";
import { useTaskDates } from "../lib/taskDates";
import { FINISHED_PROCESS_VISUAL, PROCESS_VISUALS } from "./processVisuals";

/**
 * One process of a person in one line (profile-tasks § Layout 1, `ProcessLine`): a pill 40 high in the process's colour
 * — its icon, **its name**, "· starts Tue, 1 Dec" / "· last day Fri, 18 Dec", "· 4 of 12 done", the overdue pill on
 * white, and "Open ›" (a white pill) to the process page. A finished one is Mist with the green tick, "finished Fri,
 * 18 Dec" — the server keeps it for 7 days. The template's name is not shown.
 */
export const ProcessLine: React.FC<{ process: PersonProcessSummary }> = ({ process }) => {
  const t = useTranslations("tasks");
  const tLifecycle = useTranslations("lifecycle");
  const dates = useTaskDates();
  const finished = process.status === "COMPLETED" && Boolean(process.finishedOn);
  const visual = finished ? FINISHED_PROCESS_VISUAL : PROCESS_VISUALS[process.type];

  const parts: string[] = [];
  if (finished && process.finishedOn) {
    parts.push(t("processLine.finished", { date: dates.due(process.finishedOn) }));
  } else {
    if (process.type === "PREBOARDING" && process.startDate) parts.push(t("processLine.starts", { date: dates.due(process.startDate) }));
    if (process.type === "OFFBOARDING" && process.lastDay) parts.push(t("processLine.lastDay", { date: dates.due(process.lastDay) }));
    parts.push(t("processLine.progress", { done: process.done, total: process.total }));
  }

  return (
    <div
      data-testid="process-line"
      data-kind={finished ? "finished" : process.type}
      className={cn("inline-flex h-10 max-w-full items-center gap-3.5 rounded-pill pr-1.5 pl-3.5 text-body font-medium", visual.line)}
    >
      <Icon icon={visual.icon} size="sm" className={cn("shrink-0", visual.iconClass)} />
      <span className="font-semibold">{tLifecycle(`processType.${process.type}`)}</span>
      {parts.map((part) => (
        <React.Fragment key={part}>
          <span aria-hidden className="opacity-50">·</span>
          <span className="whitespace-nowrap">{part}</span>
        </React.Fragment>
      ))}
      {!finished && process.overdue > 0 && (
        <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-pill bg-card pr-2.5 pl-2 text-hint font-semibold text-status-pending-text">
          <Icon icon={Clock01Icon} size="sm" className="size-3.5 text-status-pending-icon" />
          {t("processLine.overdue", { count: process.overdue })}
        </span>
      )}
      <Link
        href={`/processes/${process.id}`}
        className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-pill bg-card px-3 text-label no-underline hover:underline"
      >
        {t("processLine.open")}
        <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
      </Link>
    </div>
  );
};
