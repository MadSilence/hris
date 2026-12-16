"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Skeleton } from "@/components/desact/skeleton";
import { FilterChip } from "@/components/ui/FilterChip";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ForbiddenError } from "@/components/clients/exceptions";
import { messageForError } from "@/lib/errors/errorMessages";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import { triggerExportPostDownload } from "@/components/modules/settings/shared/ExportDataModal/triggerExportDownload";
import { useAttendanceExportPreview } from "@/components/modules/attendance/hooks";
import { formatMinutes, type AttendanceExportRequest, type AttendanceExportRow, type AttendancePeriod } from "@/models/attendance";
import type { FilterDTO } from "@/models/user/fields";

type Format = "xlsx" | "csv";

type Column = {
  key: string;
  labelKey: "name" | "team" | "date" | "from" | "to" | "hours" | "overtime" | "note";
  width: string;
  value: (row: AttendanceExportRow, day: (iso: string) => string) => string;
};

/** The file's columns, in its order; the widths keep the eight in the window without a scroll. */
const COLUMNS: readonly Column[] = [
  { key: "name", labelKey: "name", width: "w-30", value: (r) => r.name },
  { key: "team", labelKey: "team", width: "w-20", value: (r) => r.team },
  { key: "date", labelKey: "date", width: "w-24", value: (r, day) => day(r.date) },
  { key: "from", labelKey: "from", width: "w-15", value: (r) => r.from },
  { key: "to", labelKey: "to", width: "w-15", value: (r) => r.to },
  { key: "hours", labelKey: "hours", width: "w-15", value: (r) => formatMinutes(r.minutes) },
  { key: "overtime", labelKey: "overtime", width: "w-18", value: (r) => (r.overtimeMinutes ? formatMinutes(r.overtimeMinutes) : "") },
  { key: "note", labelKey: "note", width: "min-w-0 flex-1", value: (r) => r.note ?? "" },
];

type Props = {
  open: boolean;
  onClose: () => void;
  period: AttendancePeriod;
  query: string;
  filters: FilterDTO[];
  /** The saved view the page is on, "Everyone", or null for a search or filters of the reader's own. */
  viewName: string | null;
};

/**
 * Export the hours the page is looking at: one row for each logged time, no pay. The preview is the file's first rows,
 * read from the server that writes it.
 */
export const AttendanceExportDialog: React.FC<Props> = ({ open, onClose, period, query, filters, viewName }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const [format, setFormat] = useState<Format>("xlsx");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const preview = useAttendanceExportPreview({ ...period, q: query, filters }, open);

  const close = () => {
    if (busy) return;
    setErrorMessage(null);
    onClose();
  };

  const download = async () => {
    setBusy(true);
    setErrorMessage(null);
    try {
      const body: AttendanceExportRequest = {
        ...period,
        q: query.trim().length >= 2 ? query.trim() : null,
        filters: filters.length ? filters : null,
      };
      await triggerExportPostDownload("/api/attendance/export", format, body);
      onClose();
    } catch (error) {
      // A refusal is already on screen (`hris:forbidden`); anything else stays beside the button.
      if (error instanceof ForbiddenError) onClose();
      else setErrorMessage(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  const day = (iso: string) => shortDates.date(iso, { weekday: true, hideYear: true });
  const subtitle = t("export.subtitle", {
    period: shortDates.range(period.from, period.to),
    view: viewName ?? t("export.filtered"),
    count: preview.data?.peopleCount ?? 0,
  });

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent hideClose size="lg" className="gap-5 px-8 py-7">
        <DialogHeader className="gap-1 pr-0">
          <DialogTitle>{t("export.title")}</DialogTitle>
          {/* A div, not the description's own paragraph: the skeleton shown while it loads is a block. */}
          <DialogDescription asChild className="text-body text-secondary">
            <div>{preview.data ? subtitle : <Skeleton className="h-5 w-64" />}</div>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <span id="export-format" className="text-label font-medium text-primary">{t("export.format")}</span>
          <div role="group" aria-labelledby="export-format" className="flex gap-2">
            {(["xlsx", "csv"] as const).map((option) => (
              <FilterChip key={option} tone="accent" noCheck selected={format === option} onClick={() => setFormat(option)}>
                {option === "xlsx" ? t("export.excel") : t("export.csv")}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-label font-medium text-primary">{t("export.inFile")}</span>
          {preview.error ? (
            <ErrorState error={preview.error} compact onRetry={() => void preview.refetch()} />
          ) : (
            <div className="rounded-tint border border-divider px-4 py-0.5">
              <div className="flex gap-3 border-b border-divider py-2.5">
                {COLUMNS.map((column) => (
                  <span key={column.key} className={cn("shrink-0 truncate text-hint font-medium text-tertiary", column.width)}>
                    {t(`export.columns.${column.labelKey}`)}
                  </span>
                ))}
              </div>
              {preview.isLoading || !preview.data ? (
                <div className="flex flex-col gap-2 py-2.5">
                  <Skeleton className="h-4.5 w-full" />
                  <Skeleton className="h-4.5 w-full" />
                  <Skeleton className="h-4.5 w-full" />
                </div>
              ) : (
                preview.data.rows.map((row, index) => (
                  <div key={index} className="flex gap-3 border-b border-divider py-2.5 last:border-b-0">
                    {COLUMNS.map((column) => (
                      <span key={column.key} className={cn("shrink-0 truncate text-label text-primary tabular-nums", column.width)}>
                        {column.value(row, day)}
                      </span>
                    ))}
                  </div>
                ))
              )}
            </div>
          )}
          <p className="text-label text-tertiary">{t("export.line")}</p>
        </div>

        <FormError message={errorMessage} />
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={close}>{tCommon("actions.cancel")}</Button>
          <Button type="button" loading={busy} onClick={() => void download()}>{tCommon("actions.export")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
