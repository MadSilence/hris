"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FilterHorizontalIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Skeleton } from "@/components/desact/skeleton";
import { cn } from "@/lib/cn";
import { isoToDate, useShortDates } from "@/lib/date";
import { showError } from "@/lib/errors/errorToast";
import type { ReportOverviewFigure, ReportOverviewNumber } from "@/api/modules/reports/dto";
import { useNumberFormat } from "../charts";
import { useChooseOverviewNumbers, useReportOverview } from "../hooks";
import { useReportWindow } from "../window";
import { changesOf, figuresOf, isPercentNumber, NUMBERS_SHOWN, quarterOf } from "./numberSpecs";

/** What the plaque shows before the server has answered with the reader's own four. */
const DEFAULT_NUMBERS: ReportOverviewNumber[] = ["HEADCOUNT", "HIRES_AND_LEAVERS", "TURNOVER", "ABSENCE_RATE"];

/**
 * How a number moved since a year ago. A fall takes the chart's "down" colour, and the sign and words say it too, so
 * the colour is never the only sign; two figures that may move apart take no colour at all.
 */
const YearAgoCaption: React.FC<{ figure: ReportOverviewFigure | undefined; id: ReportOverviewNumber }> = ({ figure, id }) => {
  const t = useTranslations("reports.numbers.change");
  const format = useNumberFormat();
  const change = changesOf(figure);
  if (!change) return null;
  const delta = format.delta(change.first);
  const text =
    change.second !== null
      ? t("pair", { first: delta, second: format.delta(change.second) })
      : isPercentNumber(id)
        ? t("points", { delta })
        : t("count", { delta });
  const down = change.second === null && change.first < 0;
  return <span className={cn("max-w-full truncate text-hint", down ? "text-chart-down" : "text-tertiary")}>{text}</span>;
};

const NumberCell: React.FC<{ figure: ReportOverviewFigure | undefined; id: ReportOverviewNumber; countedOn: string | null; loading: boolean }> = ({
  figure,
  id,
  countedOn,
  loading,
}) => {
  const t = useTranslations("reports.numbers");
  const format = useNumberFormat();
  const reportWindow = useReportWindow();
  const { first, second } = figuresOf(figure);
  const write = (n: number) => format.value(n, isPercentNumber(id) ? "percent" : "number");
  const label =
    id === "HIRES_AND_LEAVERS" && countedOn
      ? t("labels.HIRES_AND_LEAVERS", { quarter: quarterOf(countedOn) })
      : id === "HIRES_AND_LEAVERS"
        ? t("menu.items.HIRES_AND_LEAVERS")
        : t(`labels.${id}`);
  const report = !loading && figure?.report && reportWindow ? figure.report : null;

  const body = (
    <>
      <span className="truncate text-hint text-tertiary">{label}</span>
      {loading ? (
        <Skeleton className="h-10 w-24" />
      ) : (
        <span className="flex min-w-0 flex-col items-start @min-[1024px]:flex-row @min-[1024px]:items-baseline @min-[1024px]:gap-2">
          <span className="text-report-plaque whitespace-nowrap text-primary">
            {first === null ? "—" : write(first)}
            {second !== null ? <span className="text-deck-line text-tertiary">{t("slash", { value: write(second) })}</span> : null}
          </span>
          <YearAgoCaption figure={figure} id={id} />
        </span>
      )}
    </>
  );

  // A number with no report to open is plain text, never a disabled control.
  if (!report || !reportWindow) return <div className="flex min-w-0 flex-1 flex-col gap-0.5">{body}</div>;
  return (
    <button
      type="button"
      onClick={() => reportWindow.open(report)}
      className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 rounded-control text-left outline-none focus-visible:shadow-focus"
    >
      {body}
    </button>
  );
};

/**
 * The numbers menu: every number offered, with a checkbox; a fifth does not tick until one is unticked. The server
 * keeps four exactly, so the choice is sent once four are ticked, and a menu closed on three goes back.
 */
const NumbersMenu: React.FC<{
  chosen: ReportOverviewNumber[];
  offered: ReportOverviewNumber[];
  onChange: (next: ReportOverviewNumber[]) => void;
}> = ({ chosen, offered, onChange }) => {
  const t = useTranslations("reports.numbers");
  const [draft, setDraft] = React.useState<ReportOverviewNumber[] | null>(null);
  const ticked = draft ?? chosen;
  const toggle = (id: ReportOverviewNumber, on: boolean) => {
    const next = on ? [...ticked, id] : ticked.filter((c) => c !== id);
    if (next.length === NUMBERS_SHOWN) {
      setDraft(null);
      onChange(next);
    } else {
      setDraft(next);
    }
  };
  return (
    <Popover onOpenChange={(open) => (open ? undefined : setDraft(null))}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("menu.title")}>
          <Icon icon={FilterHorizontalIcon} size="sm" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[280px] p-1">
        <div className="flex flex-col gap-0.5 px-2.5 pt-2 pb-1.5">
          <span className="text-body font-medium text-primary">{t("menu.title")}</span>
          <span className="text-hint text-tertiary">{t("menu.line")}</span>
        </div>
        {offered.map((id) => {
          const on = ticked.includes(id);
          const full = !on && ticked.length >= NUMBERS_SHOWN;
          return (
            <label
              key={id}
              className={cn(
                "flex h-8 items-center gap-2.5 rounded-control px-2.5 text-body text-primary",
                full ? "text-disabled" : "cursor-pointer hover:bg-accent-subtle",
              )}
            >
              <Checkbox checked={on} disabled={full} onCheckedChange={(next) => toggle(id, next === true)} />
              {t(`menu.items.${id}`)}
            </label>
          );
        })}
      </PopoverContent>
    </Popover>
  );
};

/**
 * The plaque over Overview: four numbers in a row with hairlines between, the Live date and the menu that picks them.
 * The numbers are the server's, counted once a day. The plaque picks its form by its own width: where four numbers
 * with their changes beside them do not fit, each change goes under its value and the date goes.
 */
export const ReportNumbers: React.FC = () => {
  const t = useTranslations("reports.numbers");
  const dates = useShortDates();
  const overview = useReportOverview();
  const choose = useChooseOverviewNumbers();
  const chosen = choose.isPending && choose.variables ? choose.variables.choice : (overview.data?.choice ?? DEFAULT_NUMBERS);
  const countedOn = overview.data?.countedOn ?? null;
  const byId = new Map((overview.data?.numbers ?? []).map((n) => [n.id, n]));
  const loading = overview.isLoading || choose.isPending;

  return (
    <section
      aria-label={t("title")}
      className="@container flex items-center gap-6 rounded-report bg-card py-4 pr-4 pl-6 shadow-report"
    >
      {chosen.map((id, i) => (
        <React.Fragment key={id}>
          {i > 0 ? <span aria-hidden className="h-11 w-px shrink-0 bg-divider" /> : null}
          <NumberCell id={id} figure={byId.get(id)} countedOn={countedOn} loading={loading && !byId.has(id)} />
        </React.Fragment>
      ))}
      <span className="ml-auto flex shrink-0 items-center gap-2">
        {countedOn ? (
          <span className="hidden items-center gap-2 text-hint text-tertiary @min-[1024px]:inline-flex">
            <span aria-hidden className="size-2 rounded-pill bg-status-approved-fill ring-4 ring-status-approved-bg" />
            {t("today", { date: dates.date(isoToDate(countedOn)) })}
          </span>
        ) : null}
        {overview.data ? (
          <NumbersMenu
            chosen={chosen}
            offered={overview.data.offered}
            onChange={(choice) => choose.mutate({ choice }, { onError: showError })}
          />
        ) : null}
      </span>
    </section>
  );
};
