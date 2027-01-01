"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Clock01Icon, LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import type { PersonProcessSummary } from "@/models/lifecycle";
import { pronounSelect } from "@/models/user/pronouns";
import { useTaskDates } from "../lib/taskDates";
import { FINISHED_PROCESS_VISUAL, PROCESS_VISUALS } from "@/lib/processVisuals";

/** Where HR previews the joiner's link page, read-only, as the joiner sees it. */
export const linkPagePreviewHref = (processId: string) => `/processes/${processId}?linkPreview=1`;

/**
 * One process of a person in one line: icon, name, start / last day, progress, overdue, and "Open ›" to the process
 * page. A finished one shows the green tick — the server keeps it for 7 days.
 *
 * `linkPage` is set while the person has no account: an onboarding's tasks for them are done on their link page, so
 * the line points HR there.
 */
export const ProcessLine: React.FC<{ process: PersonProcessSummary; linkPage?: { pronouns?: string | null } }> = ({ process, linkPage }) => {
  const t = useTranslations("tasks");
  const tLifecycle = useTranslations("lifecycle");
  const dates = useTaskDates();
  const finished = process.status === "COMPLETED" && Boolean(process.finishedOn);
  const visual = finished ? FINISHED_PROCESS_VISUAL : PROCESS_VISUALS[process.type];

  const parts: string[] = [];
  if (finished && process.finishedOn) {
    parts.push(t("processLine.finished", { date: dates.due(process.finishedOn) }));
  } else {
    if (process.type === "ONBOARDING" && process.startDate) parts.push(t("processLine.starts", { date: dates.due(process.startDate) }));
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
      {!finished && linkPage && process.type === "ONBOARDING" && (
        <>
          <span aria-hidden className="opacity-50">·</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={linkPagePreviewHref(process.id)}
                target="_blank"
                rel="noopener noreferrer"
                data-test="process-line-link-page"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-link-page-text no-underline hover:underline"
              >
                {t("processLine.linkPage", { pronoun: pronounSelect(linkPage.pronouns) })}
                <Icon icon={LinkSquare02Icon} size="sm" className="size-3.5" />
              </a>
            </TooltipTrigger>
            <TooltipContent>{t("processLine.openLinkPage")}</TooltipContent>
          </Tooltip>
        </>
      )}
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
