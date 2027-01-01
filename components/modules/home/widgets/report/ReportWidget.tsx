"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import { Button } from "@/components/desact/button";
import { ForbiddenError, NotFoundError } from "@/components/clients/exceptions";
import { cn } from "@/lib/cn";
import { isoToday } from "@/lib/date";
import type { HomeWidgetSize } from "@/models/home";
import {
  buildChart,
  chooseChart,
  measureColumns,
  ReportChart,
  useNumberFormat,
  valueOf,
  type BuiltChart,
  type ChartKind,
} from "@/components/modules/reports/charts";
import { noDataReason, periodOf, reportHasNothing, useNoDataBody, usePeriodWords } from "@/components/modules/reports/card";
import { useReport, useReportRun, useReportTemplates, useSavedReportRun } from "@/components/modules/reports/hooks";
import { categorySlug, readyReportsFrom, type ReportCategory } from "@/components/modules/reports/ready";
import { reportAddress } from "@/components/modules/reports/window";
import { BigNumber, WidgetCard, WidgetEmpty, WidgetError, WidgetSkeleton } from "../../components/WidgetCard";
import { isSavedReportId, reportWidgetSizes } from "./reportWidgets";

/** A report widget's body: its chart, or one of its states. */
export type ReportWidgetBody =
  | { state: "loading" }
  | { state: "failed"; onRetry: () => void }
  /** Worded as the report itself words it. */
  | { state: "noData"; title?: string; line?: string }
  | { state: "gone"; onRemove?: () => void }
  | { state: "chart"; definition: ReportDefinition; result: ReportResult };

/** One row of a Small list: a 3 × 14 mark (the accent for the first), the name, the value. */
const SmallRow: React.FC<{ first: boolean; name: string; value: string }> = ({ first, name, value }) => (
  <li className="flex min-w-0 items-center gap-2 text-label font-normal">
    <span aria-hidden className={cn("h-3.5 w-[3px] shrink-0 rounded-pill", first ? "bg-chart-1" : "bg-chart-neutral")} />
    <span className="min-w-0 flex-1 truncate text-secondary">{name}</span>
    <span className="shrink-0 font-medium text-primary">{value}</span>
  </li>
);

/** The total of a report, for a chart that has no Small of its own. */
const totalOf = (result: ReportResult): number | null => {
  const key = measureColumns(result)[0]?.key ?? "";
  return valueOf(result.totals ?? result.rows[0], key, null).value;
};

/** Small: one thing at the bottom of the card, per chart. */
const SmallBody: React.FC<{ built: BuiltChart; definition: ReportDefinition; result: ReportResult }> = ({ built, definition, result }) => {
  const t = useTranslations("home.reportWidget");
  const tChart = useTranslations("reports.chart");
  const format = useNumberFormat();
  const kind = built.kind;

  if (kind === "NUMBER" || kind === "LINE") {
    const number = kind === "NUMBER" ? built : buildChart(definition, result, "widget", "NUMBER");
    if (number.kind !== "NUMBER") return null;
    const value = number.value.value === null ? "—" : format.value(number.value.value, number.unit, number.currency);
    return (
      <div className="mt-auto flex flex-col gap-1">
        <BigNumber size="m" value={value} word={number.measureLabel} />
        {number.change ? (
          <p className="text-hint text-tertiary">{tChart("changeYearAgo", { delta: format.delta(number.change.delta) })}</p>
        ) : null}
      </div>
    );
  }

  if (kind === "BARS" || kind === "COLUMNS" || kind === "DONUT") {
    const series = built.data.series[0];
    const all = built.data.categories
      .map((c, i) => ({ c, v: series?.values[i]?.value ?? null }));
    // "Other" is not listed, but its share is part of the whole.
    const whole = all.reduce((sum, r) => sum + (r.v ?? 0), 0);
    const rows = all
      .filter((r) => !r.c.folded)
      .sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity));
    const shown = rows.slice(0, 3);
    const more = result.rows.length - shown.length;
    return (
      <div className="mt-auto flex flex-col gap-1.5">
        <ul className="flex flex-col gap-1.5">
          {shown.map((r, i) => (
            <SmallRow
              key={r.c.key}
              first={i === 0}
              name={r.c.label}
              value={r.v === null ? "—" : kind === "DONUT" ? format.share(r.v, whole) : format.value(r.v, built.data.unit, built.data.currency)}
            />
          ))}
        </ul>
        {more > 0 ? <p className="text-hint text-tertiary">{t("more", { count: more })}</p> : null}
      </div>
    );
  }

  if (kind === "TWO_SIDED_BARS") {
    const [up, down] = built.data.series;
    const sum = (values: { value: number | null }[] | undefined) => (values ?? []).reduce((s, v) => s + (v.value ?? 0), 0);
    return (
      <div className="mt-auto flex items-baseline gap-6">
        <BigNumber size="s" value={format.value(sum(up?.values), built.data.unit)} word={tChart("joined")} />
        <BigNumber size="s" value={format.value(sum(down?.values), built.data.unit)} word={tChart("left")} />
      </div>
    );
  }

  if (kind === "TABLE") {
    return (
      <div className="mt-auto">
        <BigNumber size="m" value={format.value(built.table.total, "number")} word={t("peopleWord", { count: built.table.total })} />
      </div>
    );
  }

  // A chart with no Small of its own, kept at Small: its total.
  const total = totalOf(result);
  return (
    <div className="mt-auto">
      <BigNumber size="m" value={total === null ? "—" : format.value(total, "number")} />
    </div>
  );
};

/**
 * The widget as it looks: the name and period, then the body for its size — Small one thing, Medium the chart at the
 * widget's size, Large the report card's chart. A click anywhere opens the report.
 */
export const ReportWidgetView: React.FC<{
  name: string;
  period: string;
  size: HomeWidgetSize;
  body: ReportWidgetBody;
  /** The Reports page the Large title row's link opens. */
  reportsHref?: string;
  onOpen?: () => void;
  preview?: boolean;
}> = ({ name, period, size, body, reportsHref = "/reports", onOpen, preview }) => {
  const t = useTranslations("home.reportWidget");

  const content = (() => {
    switch (body.state) {
      case "loading":
        return <WidgetSkeleton rows={size === "S" ? 1 : 3} number />;
      case "failed":
        return <WidgetError message={t("failed")} onRetry={body.onRetry} size={size} />;
      case "noData":
        return <WidgetEmpty scene="analytics" title={body.title ?? t("noDataTitle")} line={body.line ?? t("noDataLine")} size={size} />;
      case "gone":
        return (
          <WidgetEmpty
            scene="something-broke"
            title={t("goneTitle")}
            line={t("goneLine")}
            size={size}
            action={
              body.onRemove && !preview ? (
                <Button type="button" variant="secondary" size="sm" className="relative z-10" onClick={body.onRemove}>
                  {t("remove")}
                </Button>
              ) : undefined
            }
          />
        );
      case "chart": {
        const built = buildChart(body.definition, body.result, size === "L" ? "card" : "widget");
        if (size === "S") return <SmallBody built={built} definition={body.definition} result={body.result} />;
        return (
          <div className="min-h-0 flex-1 overflow-hidden">
            <ReportChart chart={built} size={size === "L" ? "card" : "widget"} />
          </div>
        );
      }
    }
  })();

  const opens = Boolean(onOpen) && !preview && (body.state === "chart" || body.state === "noData");

  return (
    <WidgetCard title={name} size={size} bare>
      {opens ? (
        <button
          type="button"
          aria-label={t("open", { name })}
          onClick={onOpen}
          className="absolute inset-0 rounded-widget focus-visible:shadow-focus focus-visible:outline-none"
        />
      ) : null}
      {size === "S" ? (
        <div className="flex min-w-0 items-baseline justify-between gap-2">
          <p className="min-w-0 truncate text-label text-primary">{name}</p>
          <p className="shrink-0 text-hint leading-[18px] text-tertiary">{period}</p>
        </div>
      ) : size === "M" ? (
        <div className="flex min-w-0 flex-col gap-1">
          <p title={name} className="line-clamp-2 text-widget-title text-primary">
            {name}
          </p>
          <p className="text-hint text-tertiary">{period}</p>
        </div>
      ) : (
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <p className="min-w-0 truncate text-widget-title text-primary">{name}</p>
            {preview ? null : (
              <Link href={reportsHref} className="relative z-10 shrink-0 text-label leading-5 text-accent-text underline-offset-4 hover:underline">
                {t("reports")}
              </Link>
            )}
          </div>
          <p className="text-hint text-tertiary">{period}</p>
        </div>
      )}
      {/* The chart's own boxes are positioned and would sit over the cover, so a click on the chart opened nothing. */}
      {opens ? <div className="pointer-events-none flex min-h-0 flex-1 flex-col">{content}</div> : content}
    </WidgetCard>
  );
};

/** What a widget's report is: its name, definition, category and run, read with the reader's own rights. */
export const useWidgetReport = (reportId: string, enabled = true) => {
  const saved = isSavedReportId(reportId);
  const report = useReport(enabled && saved ? reportId : null);
  const savedRun = useSavedReportRun(saved ? reportId : null, {}, enabled && saved && Boolean(report.data));
  const templates = useReportTemplates(enabled && !saved);
  const ready = React.useMemo(
    () => (saved ? undefined : readyReportsFrom(templates.data ?? []).find((r) => r.key === reportId)),
    [saved, templates.data, reportId],
  );
  const readyRun = useReportRun(ready?.definition ?? null, null, enabled && Boolean(ready) && !ready?.noData);

  if (saved) {
    const gone = report.error instanceof NotFoundError || report.error instanceof ForbiddenError;
    return {
      name: report.data?.name ?? "",
      definition: report.data?.definition ?? null,
      category: null as ReportCategory | null,
      noData: false,
      gone,
      result: savedRun.data,
      isLoading: report.isLoading || savedRun.isLoading,
      error: gone ? null : report.error ?? savedRun.error,
      refetch: () => {
        void report.refetch();
        void savedRun.refetch();
      },
    };
  }
  return {
    name: ready?.name ?? "",
    definition: ready?.definition ?? null,
    category: ready?.category ?? null,
    noData: Boolean(ready?.noData),
    gone: Boolean(templates.data) && !ready,
    result: readyRun.data,
    isLoading: templates.isLoading || readyRun.isLoading,
    error: templates.error ?? readyRun.error,
    refetch: () => {
      void templates.refetch();
      void readyRun.refetch();
    },
  };
};

/** The chart a report is drawn as and whether it is a list of people — what decides the sizes it has on Home. */
export const reportSizesOf = (definition: ReportDefinition | null, result: ReportResult | undefined) => {
  if (!definition || !result) return null;
  const chart: ChartKind = chooseChart(definition, result, "widget");
  return reportWidgetSizes(chart, result.shape === "TABLE");
};

/** Where a widget's report lives in Reports: its category for a ready one, the page for one of the person's own. */
export const reportsHrefOf = (category: ReportCategory | null): string =>
  category ? `/reports/category/${categorySlug(category)}` : "/reports";

/**
 * A report on Home. It is counted each time Home opens, with what the reader may see; a report deleted or no longer
 * shared says so and offers to take the widget off.
 */
export const ReportWidget: React.FC<{
  reportId: string;
  size: HomeWidgetSize;
  preview?: boolean;
  onRemove?: () => void;
}> = ({ reportId, size, preview, onRemove }) => {
  const router = useRouter();
  const words = usePeriodWords();
  const report = useWidgetReport(reportId);
  const noDataBody = useNoDataBody();
  const today = React.useMemo(() => isoToday(), []);

  let body: ReportWidgetBody;
  if (report.gone) body = { state: "gone", onRemove };
  else if (report.noData) body = { state: "noData" };
  else if (report.error && !report.result) body = { state: "failed", onRetry: report.refetch };
  else if (!report.result || !report.definition) body = { state: "loading" };
  else if (reportHasNothing(report.definition, report.result)) {
    const { title, reason } = noDataBody(noDataReason(report.definition), report.category ?? "PEOPLE");
    body = { state: "noData", title, line: reason };
  }
  else body = { state: "chart", definition: report.definition, result: report.result };

  const period = report.definition ? words(periodOf(report.definition, report.result, today)) : "";
  const href = reportsHrefOf(report.category);

  return (
    <ReportWidgetView
      name={report.name}
      period={period}
      size={size}
      body={body}
      preview={preview}
      reportsHref={href}
      onOpen={() => router.push(reportAddress(reportId))}
    />
  );
};
