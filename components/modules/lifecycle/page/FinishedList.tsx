"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { ProcessStatusBadge } from "@/components/modules/lifecycle/processes/ProcessStatusBadge";
import { TruncatedText } from "@/components/ui/DataTable";
import { fittedTrack, headWidthKey, useMeasuredColumns, type ColumnFit } from "@/components/ui/FittedColumns";
import { isRowClick, onRowEnter } from "@/components/ui/rowOpens";
import { momentDay, useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { ProcessSummary } from "@/models/lifecycle";
import { doneOf, groupByMonth } from "./ongoingModel";

const TYPE_TEXT = { ONBOARDING: "text-process-onboarding-text", OFFBOARDING: "text-process-offboarding-text" } as const;
const TYPE_DOT = { ONBOARDING: "bg-process-onboarding", OFFBOARDING: "bg-process-offboarding" } as const;
const GRID = "grid items-center gap-x-6";
/**
 * The person stays put when the list scrolls sideways, a hairline on its right. It paints the page (or the row's hover)
 * behind itself over the row's padding too, so nothing scrolling under it shows above or below.
 */
const PINNED = "sticky left-0 z-1 self-stretch border-r border-divider bg-page pr-3";
/** `gap-x-6`, which the least width of the whole table counts between the columns. */
const GAP = 24;

/*
 * Each column fits its content, as on People: the person never under 240 (cut with … and a tooltip), no column under
 * its whole title, the date and the status never cut. Past the least widths the list scrolls sideways with the person
 * held.
 */
const COLUMNS: { id: string; fit: ColumnFit }[] = [
  { id: "person", fit: { cap: 320, least: 240, guess: 280 } },
  { id: "process", fit: { cap: 280, least: 150, guess: 240 } },
  { id: "finished", fit: { cap: 180, least: 100, guess: 150, whole: true } },
  { id: "manager", fit: { cap: 240, least: 128, guess: 200 } },
  { id: "tasks", fit: { cap: 160, least: 90, guess: 110 } },
  { id: "status", fit: { cap: 180, least: 100, guess: 120, whole: true } },
];

/** The grid's tracks and least width for what was measured (nothing yet: the likely widths). */
function tracks(widths: ReadonlyMap<string, number>) {
  const fitted = COLUMNS.map(({ id, fit }) => {
    const natural = widths.get(id);
    const least = Math.max(fit.least, widths.get(headWidthKey(id)) ?? 0, fit.whole ? (natural ?? 0) : 0);
    return fittedTrack({ ...fit, least }, natural);
  });
  return {
    template: fitted.map((track) => track.css).join(" "),
    minWidth: fitted.reduce((sum, track) => sum + track.min, 0) + GAP * (COLUMNS.length - 1),
  };
}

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

  const box = React.useRef<HTMLDivElement>(null);
  const widths = useMeasuredColumns(box, COLUMNS, null, rows);
  const { template, minWidth } = tracks(widths);
  const columns = { gridTemplateColumns: template };

  return (
    <div ref={box} className="scroll-thumb overflow-x-auto">
      <div role="table" className="flex flex-col" style={{ minWidth }}>
        <div role="row" data-grid-row="head" style={columns} className={cn(GRID, "border-b border-divider pb-2.5 text-hint font-medium whitespace-nowrap text-tertiary")}>
          <span role="columnheader" className={cn(PINNED, "-mb-2.5 pb-2.5")}>{t("lifecyclePage.finishedList.person")}</span>
          <span role="columnheader">{t("lifecyclePage.finishedList.process")}</span>
          <span role="columnheader">{t("lifecyclePage.finishedList.finished")}</span>
          <span role="columnheader">{t("lifecyclePage.finishedList.manager")}</span>
          <span role="columnheader">{t("lifecyclePage.finishedList.tasks")}</span>
          <span role="columnheader" />
        </div>
        {groups.map((group) => (
          <div key={group.month} role="rowgroup">
            <div className="sticky left-0 w-fit pt-4.5 pb-2 text-label font-semibold text-secondary">{monthTitle(group.month)}</div>
            {group.rows.map((p) => (
              <div
                key={p.id}
                role="row"
                data-grid-row="body"
                style={columns}
                tabIndex={0}
                data-test="finished-row"
                onClick={(e) => isRowClick(e) && router.push(`/processes/${p.id}`)}
                onKeyDown={onRowEnter(() => router.push(`/processes/${p.id}`))}
                className={cn(GRID, "group cursor-pointer border-b border-divider py-3 hover:bg-row-hover focus-visible:shadow-focus focus-visible:outline-none")}
              >
                <span role="cell" className={cn(PINNED, "-my-3 flex min-w-0 items-center gap-2.5 py-3 group-hover:bg-row-hover")}>
                  <PersonAvatar name={p.target.name} avatarUrl={p.target.avatarUrl} size={32} />
                  <span className="flex min-w-0 flex-col">
                    <PersonName id={p.target.id} className="min-w-0 text-body font-semibold text-primary">
                      <TruncatedText text={p.target.name ?? ""} />
                    </PersonName>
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
                <span role="cell" className="text-body whitespace-nowrap text-primary">{p.closedAt ? dates.due(momentDay(p.closedAt)) : ""}</span>
                <span role="cell" className="flex min-w-0 items-center gap-2">
                  {p.manager ? (
                    <>
                      <PersonAvatar name={p.manager.name} avatarUrl={p.manager.avatarUrl} size={24} />
                      <PersonName id={p.manager.id} className="min-w-0 text-body text-primary">
                        <TruncatedText text={p.manager.name ?? ""} />
                      </PersonName>
                    </>
                  ) : null}
                </span>
                <span role="cell" className="text-label font-normal whitespace-nowrap text-secondary tabular-nums">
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
    </div>
  );
};
