"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ReportSummaryDTO } from "@/api/modules/reports/dto";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { matchesQuery } from "../ready";
import { SavedReportCard } from "./readyCards";
import { CardGrid } from "./ReportSection";

export type SavedTab = "mine" | "shared";

/** Mine is what the reader owns; Shared with me is everything else they may open. */
export const isMine = (report: Pick<ReportSummaryDTO, "level">): boolean => report.level === "OWNER";

/** The tab's reports, newest change first. */
export const savedReportsOf = (reports: ReportSummaryDTO[], tab: SavedTab, query: string): ReportSummaryDTO[] =>
  reports
    .filter((r) => (tab === "mine" ? isMine(r) : !isMine(r)))
    .filter((r) => !query.trim() || matchesQuery(r.name, query))
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));

/**
 * Mine and Shared with me: plain lists of report cards, two to a row. Empty, Mine invites a copy or a new report;
 * Shared with me only says where shared reports will appear.
 */
export const SavedReportsTab: React.FC<{
  tab: SavedTab;
  reports: ReportSummaryDTO[] | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry?: () => void;
  query: string;
  onClearSearch: () => void;
  onNewReport?: () => void;
}> = ({ tab, reports, isLoading, error, onRetry, query, onClearSearch, onNewReport }) => {
  const t = useTranslations("reports");
  if (error && !reports) return <ErrorState error={error} onRetry={onRetry} />;
  if (isLoading || !reports) {
    return (
      <CardGrid>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[348px] rounded-report" />
        ))}
      </CardGrid>
    );
  }
  const all = savedReportsOf(reports, tab, "");
  const shown = query.trim() ? savedReportsOf(reports, tab, query) : all;
  if (all.length === 0) {
    return tab === "mine" ? (
      <EmptyState
        scene="analytics"
        title={t("mine.emptyTitle")}
        description={onNewReport ? t("mine.emptyLineNew") : t("mine.emptyLine")}
        onCreate={onNewReport}
        createLabel={t("page.newReport")}
      />
    ) : (
      <EmptyState scene="analytics" title={t("shared.emptyTitle")} description={t("shared.emptyLine")} />
    );
  }
  if (shown.length === 0) {
    return (
      <NoResults
        title={t("search.noneTitle", { query: query.trim() })}
        hint={t("search.noneLine")}
        action={
          <Button type="button" variant="secondary" size="sm" onClick={onClearSearch}>
            {t("search.clear")}
          </Button>
        }
      />
    );
  }
  return (
    <CardGrid>
      {shown.map((report) => (
        <SavedReportCard key={report.id} id={report.id} deletable={tab === "mine"} />
      ))}
    </CardGrid>
  );
};
