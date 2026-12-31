"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Download04Icon } from "@hugeicons/core-free-icons";
import { COMPANY_EXPORT_SECTIONS, type CompanyExportDTO, type CompanyExportSection } from "@/api/modules/companyExport/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ImportExportPage } from "@/components/modules/settings/modules/importExport/ImportExportPage";
import { TruncatedText } from "@/components/ui/DataTable/TruncatedText";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { isoToday, momentDay, useShortDates, useTimeFormatter } from "@/lib/date";
import { ExportWho } from "./ExportWho";
import { NewExportDialog } from "./NewExportDialog";
import { useCompanyExports, useDownloadCompanyExport, useRetryCompanyExport } from "./useCompanyExports";

const TRACKS = "grid min-w-[860px] grid-cols-[minmax(0,307fr)_minmax(0,121fr)_minmax(0,177fr)_120px_205px] items-center";
const CELL = "min-w-0 pr-6";

/** Settings › Import and export › Export: every file made of the company's data, and the way to make one. */
export const CompanyExportsContainer: React.FC = () => {
  const t = useTranslations("companyExport");
  const list = useCompanyExports();
  const [creating, setCreating] = React.useState(false);

  if (list.error && !list.data) {
    return (
      <div className="flex min-h-(--page-fill-height) flex-col justify-center">
        <ErrorState error={list.error} title={t("errorTitle")} onRetry={() => void list.refetch()} />
      </div>
    );
  }
  const rows = list.data?.exports;

  return (
    <ImportExportPage current="export">
      <SettingsSheet className="max-w-[1000px] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-divider px-[34px] py-[22px]">
          <h2 className="text-section-title text-primary">{t("title")}</h2>
          <Button type="button" glyph="add" onClick={() => list.data && setCreating(true)}>{t("new")}</Button>
        </div>
        {rows?.length === 0 ? (
          <EmptyState inCard scene="history" title={t("emptyTitle")} description={t("emptyText")} className="py-[72px]" />
        ) : (
          <div role="table" aria-label={t("title")} aria-busy={rows === undefined || undefined} className="overflow-x-auto px-[34px] pt-3 pb-5">
            <div role="row" className={cn(TRACKS, "h-9 text-hint font-medium text-tertiary")}>
              {(["what", "who", "madeBy", "when"] as const).map((column) => (
                <span key={column} role="columnheader" className={CELL}>{t(column)}</span>
              ))}
              <span role="columnheader" aria-label={t("file")} />
            </div>
            {rows === undefined
              ? [0, 1, 2, 3].map((row) => <SkeletonRow key={row} />)
              : rows.map((row) => <ExportRow key={row.id} row={row} readersSections={list.data?.sections ?? []} />)}
          </div>
        )}
      </SettingsSheet>
      {creating && list.data && <NewExportDialog sections={list.data.sections} onClose={() => setCreating(false)} />}
    </ImportExportPage>
  );
};

const ROW = "min-h-[62px] border-b border-divider text-body text-primary last:border-b-0";

const SkeletonRow: React.FC = () => (
  <div role="row" className={cn(TRACKS, ROW)}>
    {[180, 64, 110, 56].map((width) => (
      <span key={width} role="cell" className={CELL}>
        <span className="shimmer block h-3.5 max-w-full rounded-control bg-mist" style={{ width }} />
      </span>
    ))}
    <span role="cell" className="flex justify-end"><span className="shimmer block h-9 w-32 rounded-control bg-mist" /></span>
  </div>
);

/** Every part there is; a company that keeps no timesheets has one fewer. */
const isEverything = (row: CompanyExportDTO, readersSections: CompanyExportSection[]) => {
  const all = COMPANY_EXPORT_SECTIONS.length;
  const there = readersSections.length === all - 1 && !readersSections.includes("TIMESHEETS") ? readersSections : COMPANY_EXPORT_SECTIONS;
  return there.every((section) => row.sections.includes(section));
};

const ExportRow: React.FC<{ row: CompanyExportDTO; readersSections: CompanyExportSection[] }> = ({ row, readersSections }) => {
  const t = useTranslations("companyExport");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const time = useTimeFormatter();
  const day = momentDay(row.requestedAt);
  const what = isEverything(row, readersSections) ? t("everything") : row.sections.map((section) => t(`sections.${section}`)).join(", ");
  const maker = row.madeBy?.name ?? t("someoneGone");
  return (
    <div role="row" className={cn(TRACKS, ROW)}>
      <span role="cell" className={CELL}><TruncatedText text={what} className="block font-semibold" /></span>
      <span role="cell" className={CELL}><ExportWho row={row} /></span>
      <span role="cell" className={cn(CELL, "flex items-center gap-2.5")}>
        <PersonAvatar name={maker} avatarUrl={row.madeBy?.avatarUrl} size={28} />
        <TruncatedText text={maker} />
      </span>
      <span role="cell" className="whitespace-nowrap">
        {day === isoToday() ? tCommon("values.todayAt", { time: time(row.requestedAt) }) : dates.date(day)}
      </span>
      <span role="cell" className="flex items-center justify-end">
        <ExportState row={row} what={what} />
      </span>
    </div>
  );
};

const ExportState: React.FC<{ row: CompanyExportDTO; what: string }> = ({ row, what }) => {
  const t = useTranslations("companyExport");
  const tCommon = useTranslations("common");
  const download = useDownloadCompanyExport();
  const retry = useRetryCompanyExport();
  switch (row.status) {
    case "RUNNING":
      return <span role="status" className="text-tertiary">{t("exporting")}</span>;
    case "EXPIRED":
      return <span className="text-tertiary">{t("expired")}</span>;
    case "FAILED":
      return (
        <span className="flex items-center gap-3.5">
          <span className="flex items-center gap-1.5 text-danger-text">
            <Icon icon={Alert02Icon} size="sm" className="size-3.5" />
            {t("failed")}
          </span>
          {row.mine && (
            <Button
              type="button"
              variant="link"
              loading={retry.isPending}
              aria-label={t("retryWhat", { what })}
              onClick={() => retry.mutate(row.id)}
            >
              {tCommon("actions.retry")}
            </Button>
          )}
        </span>
      );
    case "READY":
      return row.mine ? (
        <Button
          type="button"
          variant="secondary"
          loading={download.isPending}
          aria-label={t("downloadWhat", { what })}
          onClick={() => download.mutate(row)}
        >
          <Icon icon={Download04Icon} size="sm" />
          {tCommon("actions.download")}
        </Button>
      ) : null;
  }
};
