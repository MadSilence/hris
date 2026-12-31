"use client";

import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ReportDefinition, ReportDrilldownRequest, ReportResult } from "@/api/modules/reports/dto";
import { useAccess } from "@/components/auth";
import { ApiError, ForbiddenError, NotFoundError } from "@/components/clients/exceptions";
import { canAccess } from "@/models/access";
import { isoToday } from "@/lib/date";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { buildChart, hasNoData, mainCurrency, measureColumns } from "../charts";
import {
  asOfDate,
  CATEGORY_SCENES,
  NO_DATA_PLACES,
  noDataOfReady,
  noDataReason,
  zeroIsEmpty,
  noDataTitleKey,
  periodOf,
  findingOf,
  useFindingWords,
  usePeriodWords,
  type ReportCardActions,
} from "../card";
import { ReportShareDialog } from "../components/ReportShare";
import {
  downloadReportExport,
  useCopyReadyReport,
  useCreateReport,
  useDuplicateReport,
  useReport,
  useReportDataset,
  useReportRun,
  useSavedReportRun,
} from "../hooks";
import { categoryOfSaved, isSavedReportId, usePinnedReports, useReadyReports, type ReportCategory } from "../ready";
import { definedMeasure } from "./MeasureDefinition";
import { downloadChartPicture, pictureFileName } from "./pictureExport";
import { QuickChanges } from "./QuickChanges";
import { ReportPeopleView } from "./ReportPeopleView";
import { ReportWindowDialog, ReportWindowView, type WindowBody } from "./ReportWindowView";
import type { DrillTarget } from "./ReportWindowTable";
import {
  applyView,
  engineNotes,
  isViewChanged,
  opensPeople,
  quickChanges,
  resultInCurrency,
  runPlan,
  splitIndex,
  type ReportView,
} from "./reportView";
import { useReportOnHome } from "@/components/modules/home/widgets/report";
import { noteReportOpened } from "@/components/modules/hints";

/** The engine's "too big to count": too many people or too long a period, or a run that took too long. */
const TOO_BIG = new Set<string>([errorCodes.report.TOO_LARGE, errorCodes.report.TIMED_OUT]);

type Opened = {
  title: string;
  description: string | null;
  definition: ReportDefinition;
  saved: boolean;
  level: "OWNER" | "EDIT" | "VIEW" | null;
  ownerName: string | null;
  category: ReportCategory;
  /** A ready report the server knows has nothing to count here. */
  noData: { fillAt: string | null } | null;
};

/** The report behind an id: a saved report read by its UUID, or a ready report found by its key in the gallery. */
const useOpenedReport = (id: string) => {
  const saved = isSavedReportId(id);
  const savedQuery = useReport(saved ? id : null);
  const ready = useReadyReports();
  const readyReport = saved ? undefined : ready.reports.find((r) => r.key === id);
  const opened: Opened | null = saved
    ? savedQuery.data
      ? {
          title: savedQuery.data.name,
          description: savedQuery.data.description ?? null,
          definition: savedQuery.data.definition,
          saved: true,
          level: savedQuery.data.level,
          ownerName: savedQuery.data.ownerName ?? null,
          category: categoryOfSaved(savedQuery.data, ready.reports),
          noData: null,
        }
      : null
    : readyReport
      ? {
          title: readyReport.name,
          description: readyReport.description,
          definition: readyReport.definition,
          saved: false,
          level: null,
          ownerName: null,
          category: readyReport.category,
          noData: readyReport.noData ? { fillAt: readyReport.fillAt } : null,
        }
      : null;
  const error = saved ? savedQuery.error : ready.error;
  const missing = saved
    ? savedQuery.error instanceof NotFoundError || savedQuery.error instanceof ForbiddenError
    : !ready.isLoading && Boolean(ready.data) && !readyReport;
  return { opened, error, missing, refetch: saved ? savedQuery.refetch : ready.refetch };
};

/**
 * A report, opened in its window: the saved report or the ready one counted with the reader's own rights, changed
 * for a moment from the quick selects, its people a click away, and its menu.
 */
export const ReportWindow: React.FC<{ reportId: string; onClose: () => void; onEdit?: (id: string) => void }> = ({
  reportId,
  onClose,
  onEdit,
}) => {
  const t = useTranslations("reports");
  const { access } = useAccess();
  const words = usePeriodWords();
  const findingWords = useFindingWords();
  const { isPinned, pin, unpin } = usePinnedReports();
  const create = useCreateReport();
  const duplicate = useDuplicateReport();
  const copyReady = useCopyReadyReport();
  const { opened, error: openError, missing, refetch: refetchOpened } = useOpenedReport(reportId);
  const [view, setView] = React.useState<ReportView>({});
  const [drill, setDrill] = React.useState<DrillTarget | null>(null);
  const [shareId, setShareId] = React.useState<string | null>(null);
  const [sharingReady, setSharingReady] = React.useState(false);
  const chartRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => noteReportOpened(reportId), [reportId]);
  const today = isoToday();

  const definition = opened?.definition ?? null;
  const effective = definition ? applyView(definition, view, today) : null;
  const plan = definition && opened?.saved ? runPlan(definition, view, today) : null;
  const savedRequest = plan?.kind === "SAVED" && plan.time ? { time: plan.time } : {};
  const savedRun = useSavedReportRun(opened?.saved && plan?.kind === "SAVED" ? reportId : null, savedRequest);
  const unsavedRun = useReportRun(
    opened && !opened.saved ? (opened.noData ? null : effective) : plan?.kind === "UNSAVED" ? plan.definition : null,
  );
  const run = opened?.saved && plan?.kind === "SAVED" ? savedRun : unsavedRun;
  const dataset = useReportDataset(definition?.dataset ?? undefined, Boolean(definition));

  const raw: ReportResult | undefined = run.data;
  const result = raw ? resultInCurrency(raw, view.currency) : undefined;
  const fieldLabel = React.useCallback(
    (field: string) => dataset.data?.fields.find((f) => f.id === field)?.label ?? field,
    [dataset.data],
  );

  if (missing) notFound();

  const mayEdit = canAccess({ access, resource: "REPORTS.REPORT", action: "EDIT" });
  const changed = isViewChanged(view);
  const measureKey = result ? measureColumns(result)[0]?.key ?? "" : "";
  const currency = result ? mainCurrency(result, measureKey) : null;
  const title = opened?.title ?? "";
  const isChanges = result?.shape === "CHANGES";
  const finding = isChanges
    ? t("window.changesCount", { count: result?.total ?? result?.rows.length ?? 0 })
    : changed
      ? null
      : (opened && !opened.saved ? findingWords(findingOf(definition, result)) : null) ?? opened?.description ?? null;
  const line = words(periodOf(effective, result, today), { finding, currency });
  const viewOnly = opened?.level === "VIEW";
  const onHome = useReportOnHome(reportId, { name: title, period: words(periodOf(definition, result, today)), definition, result });

  const body: WindowBody = (() => {
    if (opened?.noData) {
      const { reason, place } = noDataOfReady(opened.definition, opened.noData.fillAt);
      const where = place ? NO_DATA_PLACES[place] : null;
      const mayOpen = where ? canAccess({ access, resource: where.resource, action: where.action }) : false;
      return {
        state: "noData",
        reason: t(`card.noData.reasons.${reason}`),
        title: noDataTitleKey(reason) === "title" ? undefined : t(`card.noData.${noDataTitleKey(reason)}`),
        scene: CATEGORY_SCENES[opened.category],
        action: where && place && mayOpen ? { label: t(`card.noData.open.${place}`), href: where.href } : undefined,
      };
    }
    const failure = openError ?? (run.error && !run.data ? run.error : null);
    if (failure) {
      if (failure instanceof ApiError && failure.code && TOO_BIG.has(failure.code)) {
        return { state: "tooBig", onEdit: onEdit && !viewOnly ? () => onEdit(reportId) : undefined };
      }
      if (failure instanceof ApiError && failure.code === errorCodes.report.UNKNOWN_FIELD) {
        return { state: "goneField", onEdit: onEdit && !viewOnly ? () => onEdit(reportId) : undefined };
      }
      return {
        state: "error",
        error: failure,
        onRetry: () => {
          void refetchOpened();
          void run.refetch();
        },
      };
    }
    if (!result || !effective) return { state: "loading" };
    if (hasNoData(result, { zeroIsEmpty: zeroIsEmpty(effective) })) {
      if (changed) return { state: "nobody", onReset: () => setView({}) };
      const { reason, place } = noDataReason(effective);
      const where = place ? NO_DATA_PLACES[place] : null;
      const mayOpen = where ? canAccess({ access, resource: where.resource, action: where.action }) : false;
      return {
        state: "noData",
        reason: t(`card.noData.reasons.${reason}`),
        title: noDataTitleKey(reason) === "title" ? undefined : t(`card.noData.${noDataTitleKey(reason)}`),
        scene: CATEGORY_SCENES[opened?.category ?? "PEOPLE"],
        action: where && place && mayOpen ? { label: t(`card.noData.open.${place}`), href: where.href } : undefined,
      };
    }
    return { state: "chart", chart: buildChart(effective, result, "window"), result };
  })();

  const copySaved = () => showSuccess(t("card.copySaved"));
  const saveCopy = () => {
    if (!opened || !effective) return;
    if (opened.saved && !changed) {
      duplicate.mutate(reportId, { onSuccess: copySaved, onError: (e) => showError(e) });
      return;
    }
    if (!opened.saved && !changed) {
      copyReady.mutate(reportId, { onSuccess: copySaved, onError: (e) => showError(e) });
      return;
    }
    create.mutate(
      { name: opened.title, description: opened.description, definition: effective },
      { onSuccess: copySaved, onError: (e) => showError(e) },
    );
  };

  const share = (() => {
    if (!opened) return undefined;
    if (opened.saved) return opened.level === "OWNER" ? () => setShareId(reportId) : undefined;
    return mayEdit ? () => setSharingReady(true) : undefined;
  })();

  const exportTarget =
    opened?.saved && plan?.kind === "SAVED"
      ? { reportId, time: plan.time }
      : effective
        ? { definition: effective }
        : null;
  const download: ReportCardActions["download"] = mayEdit && exportTarget
    ? {
        XLSX: () => void downloadReportExport(exportTarget, "xlsx").catch((e: unknown) => showError(e)),
        CSV: () => void downloadReportExport(exportTarget, "csv").catch((e: unknown) => showError(e)),
        ...(body.state === "chart" && body.chart.kind !== "TABLE"
          ? {
              PICTURE: () => {
                const node = chartRef.current;
                if (!node) return;
                downloadChartPicture({ node, title, line, fileName: pictureFileName(title, today) }).catch(() =>
                  showError(new Error(t("window.pictureFailed"))),
                );
              },
            }
          : {}),
      }
    : undefined;

  const menu: ReportCardActions | undefined = opened
    ? {
        pinned: isPinned(reportId),
        report: reportId,
        onPin: () => {
          pin(reportId);
          showUndoToast({ message: t("card.pinnedToast"), onUndo: () => unpin(reportId) });
        },
        onUnpin: () => unpin(reportId),
        onSaveCopy: mayEdit && !viewOnly ? saveCopy : undefined,
        onShare: share,
        download,
        ...onHome.actions,
      }
    : undefined;

  const quickOptions = definition ? quickChanges(definition, raw, dataset.data) : null;
  const savedSplit = definition ? definition.groupBy?.[splitIndex(definition)]?.field ?? null : null;
  const quick =
    quickOptions && !drill ? (
      <QuickChanges
        options={{ ...quickOptions, savedSplit }}
        view={view}
        onChange={setView}
        onReset={() => setView({})}
        onSaveCopy={mayEdit ? saveCopy : undefined}
      />
    ) : null;

  const measure = result ? measureColumns(result)[0] : undefined;
  const measureId = definedMeasure(measure?.key);

  const drillRequest: ReportDrilldownRequest | null = drill
    ? opened?.saved && !changed
      ? { reportId, key: drill.key, measure: measure?.key }
      : { definition: effective, key: drill.key, measure: measure?.key }
    : null;

  return (
    <>
      <ReportWindowView
        title={title}
        line={line}
        asOf={asOfDate(effective, result)}
        viewOnly={viewOnly ? { sharedBy: opened?.ownerName ?? null, onSaveCopy: mayEdit ? saveCopy : undefined } : null}
        onEdit={onEdit && !viewOnly ? () => onEdit(reportId) : undefined}
        menu={menu}
        quick={quick}
        quickPinned={changed}
        notes={engineNotes(result, fieldLabel)}
        body={body}
        measure={measureId && measure ? { id: measureId, name: measure.label } : null}
        onDrill={opensPeople(effective, result) ? (target) => setDrill(target) : undefined}
        chartRef={chartRef}
        people={
          drill && drillRequest ? (
            <ReportPeopleView
              request={drillRequest}
              group={drill.group}
              line={words(periodOf(effective, result, today), { finding: title })}
              onBack={() => setDrill(null)}
            />
          ) : null
        }
        onClose={onClose}
      />
      {onHome.dialog}
      {shareId ? (
        <ReportShareDialog reportId={shareId} open onOpenChange={(open) => (open ? undefined : setShareId(null))} />
      ) : null}
      {sharingReady && opened && !opened.saved ? (
        <ReportShareDialog
          ready={{ key: reportId, name: opened.title, definition: opened.definition }}
          open
          onOpenChange={(open) => (open ? undefined : setSharingReady(false))}
        />
      ) : null}
    </>
  );
};

/** The window itself over the page, for the report whose id it is given; closing hands the page back. */
export const ReportWindowHost: React.FC<{ reportId: string | null; onClose: () => void; onEdit?: (id: string) => void }> = ({
  reportId,
  onClose,
  onEdit,
}) => (
  <ReportWindowDialog open={reportId !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
    {reportId ? <ReportWindow key={reportId} reportId={reportId} onClose={onClose} onEdit={onEdit} /> : null}
  </ReportWindowDialog>
);
