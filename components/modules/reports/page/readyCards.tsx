"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ReportDTO, ReportShareDTO } from "@/api/modules/reports/dto";
import { useAccess } from "@/components/auth";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { canAccess } from "@/models/access";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import {
  downloadReportExport,
  useCopyReadyReport,
  useDeleteReport,
  useDuplicateReport,
  useReport,
  useReportRun,
  useReportShares,
  useSavedReportRun,
  type ReportExportTarget,
} from "../hooks";
import { categoryOfSaved, usePinnedReports, useReadyReports, type ReadyReport } from "../ready";
import { audienceOf, findingOf, useFindingWords, type CardSharing, type ReportCardActions } from "../card";
import { ReportShareDialog } from "../components/ReportShare";
import { useReportWindow } from "../window";
import { ReportCardContainer } from "./ReportCardContainer";
import { useInView } from "@/components/hooks/useInView";

export { useReadyReports, useSeesPay } from "../ready";

/** Save a copy and Download, for a reader who may make and export reports. */
const useCardTools = (target: ReportExportTarget, copy: () => void) => {
  const { access } = useAccess();
  const mayEdit = canAccess({ access, resource: "REPORTS.REPORT", action: "EDIT" });
  if (!mayEdit) return { mayEdit, onSaveCopy: undefined, download: undefined };
  const download = (format: "csv" | "xlsx") => () => {
    downloadReportExport(target, format).catch((error: unknown) => showError(error));
  };
  return {
    mayEdit,
    onSaveCopy: copy,
    download: { XLSX: download("xlsx"), CSV: download("csv") } satisfies ReportCardActions["download"],
  };
};

/** The Share window on a saved report; the card keeps which report it is open on. */
const useCardShare = () => {
  const [shareId, setShareId] = React.useState<string | null>(null);
  const dialog = shareId ? (
    <ReportShareDialog reportId={shareId} open onOpenChange={(open) => (open ? undefined : setShareId(null))} />
  ) : null;
  return { open: setShareId, dialog };
};

/** The Share window on a ready report: it makes the reader's copy only once something is shared. */
const useReadyShare = (report: ReadyReport) => {
  const [open, setOpen] = React.useState(false);
  const dialog = open ? (
    <ReportShareDialog
      ready={{ key: report.key, name: report.name, definition: report.definition }}
      open
      onOpenChange={(next) => (next ? undefined : setOpen(false))}
    />
  ) : null;
  return { open: () => setOpen(true), dialog };
};

/** A ready report as a card: counted with the reader's own rights when it comes into view. */
export const ReadyReportCard: React.FC<{ report: ReadyReport }> = ({ report }) => {
  const t = useTranslations("reports.card");
  const { ref, seen } = useInView<HTMLDivElement>();
  const query = useReportRun(report.definition, null, seen && !report.noData);
  const reportWindow = useReportWindow();
  const copyReady = useCopyReadyReport();
  const share = useReadyShare(report);
  const findingWords = useFindingWords();
  // The server's copy keeps which ready report it came from; one made from the definition here would not.
  const tools = useCardTools({ definition: report.definition }, () =>
    copyReady.mutate(report.key, { onSuccess: () => showSuccess(t("copySaved")), onError: (error) => showError(error) }),
  );
  const onShare = tools.mayEdit ? share.open : undefined;
  return (
    <>
      <ReportCardContainer
        cardRef={ref}
        pinId={report.key}
        title={report.name}
        finding={findingWords(findingOf(report.definition, query.data))}
        definition={report.definition}
        category={report.category}
        query={query}
        onSaveCopy={tools.onSaveCopy}
        onShare={onShare}
        download={tools.download}
        onOpen={reportWindow ? () => reportWindow.open(report.key) : undefined}
        noData={report.noData ? { fillAt: report.fillAt } : undefined}
      />
      {share.dialog}
    </>
  );
};

/** The bottom line of a saved report: the owner's own audience, or who shared it with this reader. */
const sharingOf = (report: ReportDTO, shares: ReportShareDTO[] | undefined): CardSharing => {
  if (report.level !== "OWNER") return { audience: { kind: "YOUR_ACCESS", canEdit: report.level === "EDIT" }, names: [], sharedBy: report.ownerName ?? null };
  const list = report.shared ? shares ?? [] : [];
  return { audience: audienceOf(list), names: list.map((s) => s.granteeName ?? "") };
};

/**
 * Delete on the reader's own report: asked first, then gone with its shares; a pin on it goes too. Who loses it is
 * said only when someone does.
 */
const useCardDelete = (id: string, name: string, shared: boolean) => {
  const t = useTranslations("reports.mine.delete");
  const remove = useDeleteReport();
  const { unpin } = usePinnedReports();
  const [asking, setAsking] = React.useState(false);
  const dialog = (
    <ConfirmActionModal
      isOpen={asking}
      title={t("title", { name })}
      description={shared ? t("line") : t("lineUnshared")}
      confirmLabel={t("confirm")}
      destructive
      isLoading={remove.isPending}
      errorMessage={remove.error?.message ?? null}
      onConfirmAction={() =>
        remove.mutate(id, {
          onSuccess: () => {
            setAsking(false);
            unpin(id);
            showSuccess(t("done", { name }));
          },
        })
      }
      onCancelAction={() => {
        setAsking(false);
        remove.reset();
      }}
    />
  );
  return { ask: () => setAsking(true), dialog };
};

/** A saved report as a card — pinned, the reader's own, or shared with them: its definition read, then run as saved. */
export const SavedReportCard: React.FC<{
  id: string;
  /** The reader's own reports offer Delete. */
  deletable?: boolean;
}> = ({ id, deletable = false }) => {
  const t = useTranslations("reports.card");
  const ready = useReadyReports();
  const { ref, seen } = useInView<HTMLDivElement>();
  const report = useReport(seen ? id : null);
  const run = useSavedReportRun(id, {}, seen);
  const duplicate = useDuplicateReport();
  const reportWindow = useReportWindow();
  const share = useCardShare();
  const owner = report.data?.level === "OWNER";
  const tools = useCardTools({ reportId: id }, () =>
    duplicate.mutate(id, { onSuccess: () => showSuccess(t("copySaved")), onError: (error) => showError(error) }),
  );
  const shares = useReportShares(owner && report.data?.shared ? id : null);
  const remove = useCardDelete(id, report.data?.name ?? "", Boolean(report.data?.shared));
  const onOpen = reportWindow ? () => reportWindow.open(id) : undefined;
  if (!report.data) {
    return (
      <ReportCardContainer
        cardRef={ref}
        pinId={id}
        title=""
        definition={{}}
        category="PEOPLE"
        query={
          report.error
            ? { data: undefined, isLoading: false, error: report.error, refetch: report.refetch }
            : { data: undefined, isLoading: true, error: null, refetch: report.refetch }
        }
      />
    );
  }
  return (
    <>
      <ReportCardContainer
        cardRef={ref}
        pinId={id}
        title={report.data.name}
        finding={report.data.description}
        definition={report.data.definition}
        category={categoryOfSaved(report.data, ready.reports)}
        query={run}
        sharing={sharingOf(report.data, shares.data)}
        onSaveCopy={tools.onSaveCopy}
        onShare={owner ? () => share.open(id) : undefined}
        download={tools.download}
        onDelete={owner && deletable ? remove.ask : undefined}
        onOpen={onOpen}
      />
      {share.dialog}
      {owner && deletable ? remove.dialog : null}
    </>
  );
};
