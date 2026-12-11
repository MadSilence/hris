"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/desact/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { FormError } from "@/components/feedback/FormError";
import { ForbiddenError } from "@/components/clients/exceptions";
import { messageForError } from "@/lib/errors/errorMessages";
import { type DateFormatter, useDateFormatter } from "@/lib/date";
import {
  ExportDataForm,
  type ExportDataFormValues,
} from "@/components/modules/settings/shared/ExportDataModal/ExportDataForm";
import { triggerExportPostDownload } from "@/components/modules/settings/shared/ExportDataModal/triggerExportDownload";
import { useCanAccess } from "@/components/auth/useAccess";
import type { AttendanceExportRequest, AttendancePeriod, AttendanceReportRow } from "@/models/attendance";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { ATTENDANCE_COLUMNS, personName, type AttendanceColumnLabelKey } from "./columns";
import { FilterBadge } from "./FilterBadge";

const PREVIEW_ROWS = 5;

type FileColumn = { key: string; labelKey: AttendanceColumnLabelKey; value: (r: AttendanceReportRow) => string; numeric?: boolean };
type AttendanceTranslator = ReturnType<typeof useTranslations<"attendance">>;

/** The file's word for a status — `AttendanceExportService.statusLabel`, which is not the directory's. */
const fileStatus = (status: string | null, t: AttendanceTranslator) => {
  switch (status) {
    case "ACTIVE": return t("export.fileStatus.ACTIVE");
    case "ARCHIVED": return t("export.fileStatus.ARCHIVED");
    case "PROSPECTIVE": return t("export.fileStatus.PROSPECTIVE");
    default: return status ?? "";
  }
};

/**
 * The summary sheet's columns before the money, in the file's order — `AttendanceExportService.summaryColumns`; the file
 * adds Email and Status to what the page shows.
 */
const fileColumns = (t: AttendanceTranslator): FileColumn[] => [
  { key: "email", labelKey: "columns.email", value: (r) => r.person.email ?? "" },
  { key: "status", labelKey: "columns.status", value: (r) => fileStatus(r.person.status, t) },
  ...ATTENDANCE_COLUMNS.map((column) => ({ ...column, numeric: true })),
];

type Props = {
  open: boolean;
  onClose: () => void;
  period: AttendancePeriod;
  query: string;
  filters: FilterDTO[];
  fields: FieldDTO[];
  /** How many people the file will carry — the report's own count. */
  total: number | null;
  /** The first rows the table already holds: the file's summary sheet starts with exactly these. */
  rows: AttendanceReportRow[];
};

const periodLabel = (from: string, to: string, formatDisplayDate: DateFormatter) =>
  `${formatDisplayDate(from, { style: "medium" })} – ${formatDisplayDate(to, { style: "medium" })}`;

/**
 * Export what the overview shows. Before the file is made, the dialog says what it will be made from: the period, the
 * search and every filter as read-only chips, how many people, and the first summary rows exactly as in the file.
 */
export const AttendanceExportDialog: React.FC<Props> = ({ open, onClose, period, query, filters, fields, total, rows }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const canSeeSalary = useCanAccess("PEOPLE.SALARY", "VIEW");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const close = () => {
    if (busy) return;
    setErrorMessage(null);
    onClose();
  };

  const onConfirm = async ({ format: fileFormat }: ExportDataFormValues) => {
    setBusy(true);
    setErrorMessage(null);
    try {
      const body: AttendanceExportRequest = {
        ...period,
        q: query.trim().length >= 2 ? query.trim() : null,
        filters: filters.length ? filters : null,
      };
      await triggerExportPostDownload("/api/attendance/export", fileFormat, body);
      onClose();
    } catch (error) {
      // A refusal is already on screen (`hris:forbidden`); anything else stays beside the button.
      if (error instanceof ForbiddenError) onClose();
      else setErrorMessage(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  const search = query.trim().length >= 2 ? query.trim() : null;
  const preview = rows.slice(0, PREVIEW_ROWS);
  // The file carries Amount and Currency when the reader's salary VIEW reaches anybody — the server's own rule. The
  // page's rows carry no money, so the preview prints the file's other columns and the line says the money is in it.
  const money = canSeeSalary;
  const columns = fileColumns(t);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent hideClose className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("export.title")}</DialogTitle>
          <DialogDescription>{t("export.description")}</DialogDescription>
        </DialogHeader>

        <FormError message={errorMessage}/>

        <dl className="space-y-2 text-body">
          <div className="flex flex-wrap items-center gap-2">
            <dt className="w-20 text-tertiary">{t("export.period")}</dt>
            <dd><Badge variant="neutral">{periodLabel(period.from, period.to, formatDisplayDate)}</Badge></dd>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <dt className="w-20 text-tertiary">{t("export.search")}</dt>
            <dd>{search ? <Badge variant="neutral">{search}</Badge> : <span className="text-tertiary">{tCommon("values.none")}</span>}</dd>
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <dt className="w-20 pt-0.5 text-tertiary">{t("export.filters")}</dt>
            <dd className="flex min-w-0 flex-1 flex-wrap gap-1.5">
              {filters.length
                ? filters.map((filter, index) => (
                  <FilterBadge key={index} filter={filter} fields={fields} />
                ))
                : <span className="text-tertiary">{t("export.noFilters")}</span>}
            </dd>
          </div>
        </dl>

        {preview.length > 0 && (
          <div className="overflow-x-auto rounded-control border border-divider">
            <Table className="text-hint">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("columns.name")}</TableHead>
                  {columns.map((column) => (
                    <TableHead key={column.key} className={column.numeric ? "text-right" : undefined}>
                      {t(column.labelKey)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {preview.map((row) => (
                  <TableRow key={row.person.id} className="hover:bg-transparent">
                    <TableCell className="whitespace-nowrap">{personName(row.person)}</TableCell>
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={column.numeric ? "whitespace-nowrap text-right tabular-nums" : "whitespace-nowrap"}
                      >
                        {column.value(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {total !== null && total > preview.length && (
              <p className="border-t border-divider px-3 py-2 text-hint text-tertiary">
                {t("export.more", { count: total - preview.length })}
              </p>
            )}
          </div>
        )}

        <ExportDataForm
          isLoading={busy}
          includedText={money ? t("export.includedWithMoney") : t("export.included")}          rowCount={total ?? undefined}
          rowKind="people"
          onCancelAction={close}
          onSubmitAction={onConfirm}
        />
      </DialogContent>
    </Dialog>
  );
};
