"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import { useAccess } from "@/components/auth";
import { canAccess } from "@/models/access";
import { dateToISO } from "@/lib/date";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { buildChart, mainCurrency, hasNoData, measureColumns } from "../charts";
import {
  asOfDate,
  CATEGORY_SCENES,
  NO_DATA_PLACES,
  noDataOfReady,
  noDataReason,
  zeroIsEmpty,
  periodOf,
  ReportCard,
  noDataTitleKey,
  usePeriodWords,
  type CardSharing,
  type NoDataPlace,
  type NoDataReason,
  type ReportCardActions,
  type ReportCardBody,
} from "../card";
import type { ReportCategory } from "../ready/readyReports";
import { usePinnedReports } from "../ready/usePinnedReports";
import { useReportOnHome } from "@/components/modules/home/widgets/report";

export type CardQuery = {
  data?: ReportResult;
  isLoading: boolean;
  error: unknown;
  refetch: () => unknown;
};

/**
 * A report as a card on a page: its run turned into the card's body — the chart, "no data yet", or the failure of
 * this card alone — its period line, and the menu with what this reader may do. `pinId` is what a pin keeps: a ready
 * report's key or a saved report's id.
 */
export const ReportCardContainer: React.FC<{
  pinId: string;
  title: string;
  definition: ReportDefinition;
  category: ReportCategory;
  query: CardQuery;
  /** A finding to say before the period, when one is known. */
  finding?: string | null;
  sharing?: CardSharing;
  onSaveCopy?: () => void;
  download?: ReportCardActions["download"];
  onShare?: () => void;
  onDelete?: () => void;
  /** Opens the report in its window. */
  onOpen?: () => void;
  cardRef?: React.Ref<HTMLDivElement>;
  /** A ready report the server knows has nothing to count here: "no data yet" without a run. */
  noData?: { fillAt: string | null };
}> = ({ pinId, title, definition, category, query, finding, sharing, onSaveCopy, download, onShare, onDelete, onOpen, cardRef, noData }) => {
  const t = useTranslations("reports");
  const { access } = useAccess();
  const words = usePeriodWords();
  const { isPinned, pin, unpin } = usePinnedReports();
  const pinned = isPinned(pinId);
  const result = query.data;

  const body: ReportCardBody = React.useMemo(() => {
    const noDataBody = (reason: NoDataReason, place: NoDataPlace | undefined): ReportCardBody => {
      const where = place ? NO_DATA_PLACES[place] : null;
      const mayOpen = where ? canAccess({ access, resource: where.resource, action: where.action }) : false;
      return {
        state: "noData",
        reason: t(`card.noData.reasons.${reason}`),
        title: noDataTitleKey(reason) === "title" ? undefined : t(`card.noData.${noDataTitleKey(reason)}`),
        scene: CATEGORY_SCENES[category],
        action: where && place && mayOpen ? { label: t(`card.noData.open.${place}`), href: where.href } : undefined,
      };
    };
    if (noData) {
      const { reason, place } = noDataOfReady(definition, noData.fillAt);
      return noDataBody(reason, place);
    }
    if (query.error && !result) return { state: "failed", onRetry: () => void query.refetch() };
    if (!result) return { state: "loading" };
    if (hasNoData(result, { zeroIsEmpty: zeroIsEmpty(definition) })) {
      const { reason, place } = noDataReason(definition);
      return noDataBody(reason, place);
    }
    return { state: "chart", chart: buildChart(definition, result, "card") };
  }, [query, result, definition, category, access, t, noData]);

  const currency = result ? mainCurrency(result, measureColumns(result)[0]?.key ?? "") : null;
  const line = words(periodOf(definition, result, dateToISO(new Date())), { finding, currency });
  const onHome = useReportOnHome(pinId, { name: title, period: words(periodOf(definition, result, dateToISO(new Date()))), definition, result });

  const actions: ReportCardActions = {
    pinned,
    onPin: () => {
      pin(pinId);
      showUndoToast({ message: t("card.pinnedToast"), onUndo: () => unpin(pinId) });
    },
    onUnpin: () => unpin(pinId),
    onSaveCopy,
    onShare,
    download,
    onDelete,
    ...onHome.actions,
  };

  return (
    <div ref={cardRef} className="min-w-0">
      <ReportCard
        title={title}
        line={line}
        asOf={asOfDate(definition, result)}
        pinned={pinned}
        body={body}
        actions={actions}
        sharing={sharing}
        onOpen={onOpen}
        onOpenShare={sharing && sharing.audience.kind !== "YOUR_ACCESS" ? onShare : undefined}
      />
      {onHome.dialog}
    </div>
  );
};
