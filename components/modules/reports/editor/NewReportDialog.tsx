"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StartCard, StartCards, StartCardsSkeleton, StartWindow } from "@/components/ui/StartWindow";
import { AiField, useControlledAiFieldState } from "@/components/modules/assistant";
import { useDateFormatter, isoToday } from "@/lib/date";
import { chartHint, type ChartKind } from "../charts";
import { useReportTemplates } from "../hooks";
import { useReadyReports } from "../ready";
import type { ReadyReport, ReportCategory } from "../ready/readyReports";
import { CHART_ICONS } from "./ChartPicker";
import { resolveDateRef } from "../period";
import { fromDefinition, type EditorSettings } from "./editorModel";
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
  const today = React.useMemo(() => isoToday(), []);

  React.useEffect(() => {
    if (!open) {
      setCategory(null);
      setPrompt("");
    }
  }, [open]);

  const shown = ready.reports.filter((r) => category === null || r.category === category);
  const categories = ready.categories.filter((c) => ready.reports.some((r) => r.category === c));

  const medium = (iso: string) => formatDate(iso, { style: "medium" });
  const writtenWords = ({ writtenPeriod }: EditorSettings["when"]): string => {
    const [from, to] = [writtenPeriod?.from, writtenPeriod?.to].map((ref) => resolveDateRef(ref, today));
    return from === to ? medium(to) : t("autoName.periods.RANGE", { from: medium(from), to: medium(to) });
  };

  const periodWords = (report: ReadyReport): string => {
    const { when } = fromDefinition(report.definition, today);
    if (when.kind === "PERIOD") {
      return when.period === "RANGE" && when.range
        ? t("autoName.periods.RANGE", { from: formatDate(when.range.start, { style: "medium" }), to: formatDate(when.range.end, { style: "medium" }) })
        : when.period === "AS_WRITTEN"
          ? writtenWords(when)
          : t(`periods.${when.period}`);
    }
    if (when.day === "AS_WRITTEN") return medium(resolveDateRef(when.writtenDay, today));
    return when.day === "DATE" ? formatDate(when.date, { style: "medium" }) : t(`days.${when.day}`);
  };

  const start = (report: ReadyReport) => {
    const dto = templates.data?.find((tpl) => tpl.key === report.key);
    onStart({ kind: "template", report, dropped: dto?.dropped ?? [] });
  };

  return (
    <StartWindow
      open={open}
      onOpenChange={onOpenChange}
      title={t("start.title")}
      describe={
        <>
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
        </>
      }
      section={t("start.orTemplates")}
      chips={ready.isLoading || ready.error ? null : [
        { id: null, label: t("start.all") },
        ...categories.map((c) => ({ id: c, label: tReports(`categories.${c}.name`) })),
      ]}
      chip={category}
      onChip={setCategory}
      scratch={{ label: t("start.fromScratch"), onClick: () => onStart({ kind: "scratch" }) }}
    >
      {ready.isLoading ? (
        <StartCardsSkeleton />
      ) : ready.error ? (
        <ErrorState error={ready.error} title={t("start.templatesError")} compact onRetry={() => void ready.refetch()} />
      ) : (
        <StartCards>
          {shown.map((report) => {
            const chart = chartOfReport(report);
            return (
              <StartCard
                key={report.key}
                kind={tReports(`categories.${report.category}.name`)}
                name={report.name}
                lines={[
                  { icon: CHART_ICONS[chart], text: t(`charts.${chart}`) },
                  { icon: Calendar03Icon, text: periodWords(report) },
                ]}
                onClick={() => start(report)}
              />
            );
          })}
        </StartCards>
      )}
    </StartWindow>
  );
};
