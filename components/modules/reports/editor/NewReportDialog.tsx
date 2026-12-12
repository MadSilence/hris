"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterChip } from "@/components/ui/FilterChip";
import { AiField, useControlledAiFieldState } from "@/components/modules/assistant";
import { dateToISO, useDateFormatter } from "@/lib/date";
import { chartHint, type ChartKind } from "../charts";
import { useReportTemplates } from "../hooks";
import { useReadyReports } from "../ready";
import type { ReadyReport, ReportCategory } from "../ready/readyReports";
import { CHART_ICONS } from "./ChartPicker";
import { fromDefinition } from "./editorModel";
import type { EditorSource } from "./ReportEditor";

/** The chart a ready report is drawn as, by its hint; a report without one is a number. */
const chartOfReport = (report: ReadyReport): ChartKind => {
  const hint = chartHint(report.definition.chart?.type);
  return hint === "BAR" ? "BARS" : hint ?? "NUMBER";
};

/**
 * New report — the same window as New automation: the ready reports as templates, by category, three a row, and
 * Start from scratch. A template opens the editor with it, run on the company's data. Describing a report to noddo AI
 * comes with the assistant's tools.
 */
export const NewReportDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: (source: EditorSource) => void;
}> = ({ open, onOpenChange, onStart }) => {
  const t = useTranslations("reportEditor");
  const tReports = useTranslations("reports");
  const ready = useReadyReports();
  const templates = useReportTemplates(open);
  const [category, setCategory] = React.useState<ReportCategory | null>(null);
  const [prompt, setPrompt] = React.useState("");
  const promptState = useControlledAiFieldState(prompt, setPrompt);
  const promptId = React.useId();
  const formatDate = useDateFormatter();
  const today = React.useMemo(() => dateToISO(new Date()), []);

  React.useEffect(() => {
    if (!open) {
      setCategory(null);
      setPrompt("");
    }
  }, [open]);

  const shown = ready.reports.filter((r) => category === null || r.category === category);
  const categories = ready.categories.filter((c) => ready.reports.some((r) => r.category === c));

  const periodWords = (report: ReadyReport): string => {
    const { when } = fromDefinition(report.definition, today);
    if (when.kind === "PERIOD") {
      return when.period === "RANGE" && when.range
        ? t("autoName.periods.RANGE", { from: formatDate(when.range.start, { style: "medium" }), to: formatDate(when.range.end, { style: "medium" }) })
        : t(`periods.${when.period}`);
    }
    return when.day === "DATE" ? formatDate(when.date, { style: "medium" }) : t(`days.${when.day}`);
  };

  const start = (report: ReadyReport) => {
    const dto = templates.data?.find((tpl) => tpl.key === report.key);
    onStart({ kind: "template", report, dropped: dto?.dropped ?? [] });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideClose
        aria-describedby={undefined}
        className="flex h-[836px] max-h-[calc(100dvh-4rem)] flex-col gap-0 bg-card p-0 sm:max-w-[960px]"
      >
        <DialogHeader className="flex-row items-center justify-between gap-4 px-6 pt-6 pr-6">
          <DialogTitle>{t("start.title")}</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" className="text-secondary" aria-label={t("start.close")}>
              <Icon icon={Cancel01Icon} />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="flex shrink-0 flex-col px-6 pt-4">
          <label htmlFor={promptId} className="mb-1.5 text-label text-primary">
            {t("start.describe")}
          </label>
          <AiField
            state={promptState}
            id={promptId}
            size="big"
            label={t("start.describe")}
            placeholder={t("start.example")}
            hint={t("start.hint")}
            draft={{ label: t("start.draft"), busyLabel: t("start.drafting") }}
            onSend={(text) => {
              const asked = text.trim();
              if (asked) onStart({ kind: "scratch", aiPrompt: asked });
            }}
          />
        </div>

        <div className="flex shrink-0 flex-col gap-3 px-6 pt-4">
          <div className="flex items-center gap-3">
            <h3 className="shrink-0 text-card-title text-primary">{t("start.orTemplates")}</h3>
            <span aria-hidden className="h-px flex-1 bg-divider" />
          </div>
          {!ready.isLoading && !ready.error ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("start.templates")}>
              <FilterChip noCheck selected={category === null} onClick={() => setCategory(null)}>
                {t("start.all")}
              </FilterChip>
              {categories.map((c) => (
                <FilterChip key={c} noCheck selected={category === c} onClick={() => setCategory(c)}>
                  {tReports(`categories.${c}.name`)}
                </FilterChip>
              ))}
            </div>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 [mask-image:linear-gradient(to_bottom,black_calc(100%-48px),transparent)]">
          {ready.isLoading ? (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <li key={i} className="flex flex-col gap-2.5 rounded-card border border-divider p-4">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </li>
              ))}
            </ul>
          ) : ready.error ? (
            <ErrorState error={ready.error} title={t("start.templatesError")} compact onRetry={() => void ready.refetch()} />
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {shown.map((report) => {
                const chart = chartOfReport(report);
                return (
                  <li key={report.key} className="flex">
                    <button
                      type="button"
                      onClick={() => start(report)}
                      className="flex w-full flex-col gap-2.5 rounded-card border border-divider bg-card p-4 text-left shadow-card transition-colors duration-(--duration-hover) hover:border-strong hover:bg-subtle focus-visible:shadow-focus focus-visible:outline-none"
                    >
                      <span className="text-hint text-tertiary">{tReports(`categories.${report.category}.name`)}</span>
                      <span className="-mt-1.5 line-clamp-2 text-card-title text-primary">{report.name}</span>
                      <span className="flex flex-col gap-1 text-label font-normal text-secondary">
                        <span className="flex items-center gap-2">
                          <Icon icon={CHART_ICONS[chart]} size="sm" className="shrink-0 text-tertiary" />
                          <span className="truncate">{t(`charts.${chart}`)}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <Icon icon={Calendar03Icon} size="sm" className="shrink-0 text-tertiary" />
                          <span className="truncate">{periodWords(report)}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t border-divider px-6 py-4">
          <Button type="button" variant="secondary" onClick={() => onStart({ kind: "scratch" })}>
            {t("start.fromScratch")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
