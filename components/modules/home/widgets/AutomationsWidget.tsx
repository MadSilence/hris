"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CancelCircleIcon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { useDisplayLocale, useShortDates } from "@/lib/date";
import type { AutomationRunDay, AutomationsWeek } from "@/models/home";
import { useAutomationsWeek } from "@/components/modules/home/hooks";
import { automationsHref, NewAutomationDialog } from "@/components/modules/automations/list";
import { useAutomations } from "@/components/modules/automations/hooks";
import { useAgents } from "@/components/modules/assistant";
import { useCanAccess } from "@/components/auth/useAccess";
import { useRunWords } from "@/components/modules/automations/runs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BigNumber,
  SmallFooter,
  WidgetCard,
  WidgetEmpty,
  WidgetError,
  WidgetInfo,
  WidgetLink,
  WidgetSkeleton,
} from "@/components/modules/home/components/WidgetCard";
import type { HomeWidgetProps } from "./catalogue";

const total = (day: AutomationRunDay) => day.done + day.failed + day.skipped;
/** A day's column holds 4 dots across and 24 up: 96 runs; a busier day is drawn full. */
export const DOTS_PER_DAY = 96;

/**
 * How many dots a day's column draws and how many are red: one dot per run, no day scaled to another. A day with more
 * runs than the column holds is drawn full, its exact numbers in the tooltip.
 */
export const dotsFor = (day: AutomationRunDay) => {
  const dots = Math.min(total(day), DOTS_PER_DAY);
  const failedDots = Math.min(dots, day.failed);
  return { dots, failedDots };
};

const weekday = (iso: string, locale?: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

const FailureBlock: React.FC<{ week: AutomationsWeek; preview?: boolean }> = ({ week, preview }) => {
  const t = useTranslations("home");
  const words = useRunWords();
  const router = useRouter();
  const run = week.failedToday[0];
  if (!run) {
    return (
      <div className="flex flex-col gap-0.5 rounded-tint bg-status-approved-bg px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-label text-status-approved-text">
          <Icon icon={CheckmarkCircle02Icon} size="sm" />
          {t("automations.allFine")}
        </p>
        <p className="text-hint text-secondary">{t("automations.noFailures")}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1 rounded-tint bg-status-declined-bg px-3.5 py-3">
      <p className="flex items-center gap-1.5 text-label text-status-declined-text">
        <Icon icon={CancelCircleIcon} size="sm" />
        {t("automations.failedToday", { count: week.failedTodayCount })}
      </p>
      <p className="line-clamp-2 text-hint text-secondary">
        {t("automations.failureLine", { name: run.ruleName ?? "", reason: words.reason(run.reason) ?? "" })}
      </p>
      <Button
        type="button"
        variant="link"
        size="sm"
        className="w-fit text-label"
        tabIndex={preview ? -1 : undefined}
        onClick={() => router.push(automationsHref.seeWhy(run.ruleId, run.id))}
      >
        {t("automations.fixIt")}
      </Button>
    </div>
  );
};

/** One column per day, one dot per run filling from the bottom; a failed run is a red dot on top. */
const DotChart: React.FC<{ days: AutomationRunDay[] }> = ({ days }) => {
  const t = useTranslations("home");
  const locale = useDisplayLocale();
  const dates = useShortDates();
  return (
    <div className="flex items-end gap-px">
      {days.map((day, i) => {
        const isToday = i === days.length - 1;
        const count = total(day);
        const { dots, failedDots } = dotsFor(day);
        return (
          <Tooltip key={day.date}>
            <TooltipTrigger asChild>
              <Link href={automationsHref.activity()} className="flex w-9 shrink-0 flex-col items-center gap-1" aria-label={t("automations.dayTooltip", { day: dates.date(day.date, { weekday: true }), count })}>
                <span className="flex h-[190px] w-8 flex-wrap-reverse content-start gap-[3px]">
                  {Array.from({ length: dots }, (_, d) => (
                    <span
                      key={d}
                      className={cn(
                        "size-[5px] rounded-pill",
                        d >= dots - failedDots ? "bg-danger" : isToday ? "bg-accent" : "bg-field",
                      )}
                    />
                  ))}
                </span>
                <span className={cn("text-hint leading-5", isToday ? "font-semibold text-accent-text" : "text-tertiary")}>
                  {isToday ? t("card.today") : weekday(day.date, locale)}
                </span>
              </Link>
            </TooltipTrigger>
            <TooltipContent title={t("automations.dayTooltip", { day: isToday ? t("card.today") : dates.date(day.date, { weekday: true }), count })}>
              <span className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5"><span className={cn("size-2 rounded-pill", isToday ? "bg-accent" : "bg-field")} />{t("automations.ranFine")} {day.done}</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-pill bg-danger" />{t("automations.failedLabel")} {day.failed}</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-pill bg-mist" />{t("automations.skipped")} {day.skipped}</span>
              </span>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
};

const NextRun: React.FC<{ week: AutomationsWeek }> = ({ week }) => {
  const t = useTranslations("home");
  const dates = useShortDates();
  if (!week.next) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-hint text-tertiary">{t("automations.next")}</p>
      <p className="truncate text-label text-primary">
        {t("automations.nextLine", { name: week.next.ruleName ?? "", date: week.next.date ? dates.date(week.next.date, { weekday: true }) : "" })}
      </p>
    </div>
  );
};

/** What agents and flows did this week, HR and admins only; a failure's Fix it opens the failed run in Activity. */
export const AutomationsWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const query = useAutomationsWeek();
  const canManage = useCanAccess("SETTINGS.AUTOMATIONS", "MANAGE");
  const [newOpen, setNewOpen] = React.useState(false);
  const title = t("widgets.automations.title");
  const week = query.data;
  const runs = week ? week.days.reduce((sum, day) => sum + total(day), 0) : 0;
  const quiet = Boolean(week) && runs === 0 && !week?.next;
  // Asked only of a quiet week: whether there is nothing yet, or nothing ran.
  const existing = useAutomations(false, quiet);
  const { agents } = useAgents();
  const seeAll = <WidgetLink href={automationsHref.list}>{t("card.seeAll")}</WidgetLink>;

  if (query.isLoading || (quiet && existing.isLoading)) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetSkeleton number rows={size === "S" ? 0 : 2} />
      </WidgetCard>
    );
  }
  const listFailed = quiet && agents.length === 0 && (Boolean(existing.error) || !existing.data);
  if (query.error || !week || listFailed) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetError
          size={size}
          message={t("card.couldNotLoad", { thing: "automations" })}
          onRetry={() => void (listFailed ? existing.refetch() : query.refetch())}
        />
      </WidgetCard>
    );
  }

  if (quiet && ((existing.data?.length ?? 0) > 0 || agents.length > 0)) {
    return (
      <WidgetCard title={title} size={size} aside={seeAll}>
        <WidgetEmpty size={size} scene="automations" title={t("automations.quietTitle")} line={t("automations.quietLine")} />
      </WidgetCard>
    );
  }
  if (quiet) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetEmpty
          size={size}
          scene="automations"
          title={t("automations.emptyTitle")}
          line={t("automations.emptyLine")}
          action={
            size === "S" || !canManage ? undefined : (
              <Button
                glyph="add"
                type="button"
                variant="secondary"
                size="md"
                tabIndex={preview ? -1 : undefined}
                onClick={() => setNewOpen(true)}
              >
                {t("automations.create")}
              </Button>
            )
          }
        />
        {canManage && !preview ? <NewAutomationDialog open={newOpen} onOpenChange={setNewOpen} /> : null}
      </WidgetCard>
    );
  }

  if (size === "S") {
    return (
      <WidgetCard title={title} size={size} aside={seeAll}>
        <SmallFooter
          value={runs}
          word={t("automations.runs", { count: runs })}
          aside={
            week.failedTodayCount > 0 && (
              <StatusBadge status="declined" className="leading-5 font-medium" label={t("automations.failed", { count: week.failedTodayCount })} />
            )
          }
        />
      </WidgetCard>
    );
  }

  if (size === "M") {
    return (
      <WidgetCard title={title} size={size} aside={seeAll}>
        <BigNumber size="m" value={runs} word={t("automations.runsThisWeek", { count: runs })} />
        <FailureBlock week={week} preview={preview} />
        <div className="mt-auto">
          <NextRun week={week} />
        </div>
      </WidgetCard>
    );
  }

  return (
    <WidgetCard title={title} size={size} aside={seeAll}>
      <WidgetInfo>{t("automations.thisWeekRuns", { count: runs })}</WidgetInfo>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_200px] gap-5">
        <div className="flex flex-col justify-end">
          <DotChart days={week.days} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <FailureBlock week={week} preview={preview} />
          <NextRun week={week} />
        </div>
      </div>
    </WidgetCard>
  );
};
