"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FileImportIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { daysUntil, useShortDates } from "@/lib/date";
import { useSectionRequests } from "../../hooks/useDocumentsSection";
import type { SectionFilters } from "@/models/documents";
import { DocumentName } from "@/components/ui/DocumentPieces";
import { isRowClick, onRowEnter } from "@/components/ui/rowOpens";
import {
  DATE_FIT,
  frameOf,
  NAME_FIT,
  PERSON_FIT,
  PersonCell,
  SectionEmpty,
  SectionFailed,
  type SectionNarrowing,
  SkeletonRows,
  SortedHead,
  STATUS_FIT,
} from "./sectionPieces";

const COLUMNS: TableColumn[] = [NAME_FIT, PERSON_FIT, PERSON_FIT, DATE_FIT, STATUS_FIT];

/** Who was asked for which document, and whether it came. */
export function RequestsView({
  filters,
  narrowing,
  onRequestAction,
}: {
  filters: SectionFilters;
  narrowing: SectionNarrowing;
  /** Absent for a reader who may ask nobody. */
  onRequestAction?: () => void;
}) {
  const t = useTranslations("signing");
  const dates = useShortDates();
  const router = useRouter();
  const requests = useSectionRequests(filters, true);
  const fit = useFittedTable(COLUMNS, requests.data, [requests.data]);

  if (requests.isError) return <SectionFailed error={requests.error} onRetryAction={() => void requests.refetch()} />;
  const rows = requests.data ?? [];
  if (!requests.isLoading && rows.length === 0) {
    // No open requests — and Request, the same flow as the toolbar's.
    return (
      <SectionEmpty
        scene="requests"
        title={t("section.empty.requests")}
        body={t("section.empty.requestsBody")}
        action={onRequestAction && (
            <Button type="button" variant="secondary" onClick={onRequestAction}>
              <Icon icon={FileImportIcon} size="sm" />
              {t("section.request")}
            </Button>
        )}
        {...narrowing}
      />
    );
  }
  return (
    <DataTable view={JSON.stringify(filters)} {...frameOf(fit)}>
      <TableHeader>
        <TableRow>
          <TableHead style={fit.head(0)} {...stickyColumn("name")}>{t("section.cols.what")}</TableHead>
          <TableHead style={fit.head(1)}>{t("section.cols.whoUploads")}</TableHead>
          <TableHead style={fit.head(2)}>{t("section.cols.askedBy")}</TableHead>
          <SortedHead label={t("section.cols.due")} style={fit.head(3)} />
          <TableHead style={fit.head(4)}>{t("section.cols.status")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.isLoading ? <SkeletonRows /> : rows.map((r) => {
          const days = r.dueDate ? daysUntil(r.dueDate) : null;
          return (
            <TableRow
              key={r.taskId}
              data-row={r.taskId}
              tabIndex={0}
              className="group/row h-14 cursor-pointer"
              onClick={(e) => isRowClick(e) && router.push(`/organization/people/${r.personId}/documents`)}
              onKeyDown={onRowEnter(() => router.push(`/organization/people/${r.personId}/documents`))}
            >
              <TableCell {...stickyColumn("name")}>
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-7 flex-none place-items-center rounded-control bg-accent-subtle text-accent-text">
                    <Icon icon={FileImportIcon} size="sm" />
                  </span>
                  <DocumentName name={t("section.upload", { what: r.title.replace(/\.[^.]+$/, "") })} />
                </span>
              </TableCell>
              <TableCell>
                <PersonCell
                  id={r.uploaderName ? r.uploaderId : r.personId}
                  name={r.uploaderName ?? r.personName}
                  avatarUrl={r.uploaderName ? r.uploaderAvatarUrl : r.personAvatarUrl}
                />
              </TableCell>
              <TableCell><PersonCell id={r.askedById} name={r.askedByName} avatarUrl={r.askedByAvatarUrl} /></TableCell>
              <TableCell>
                {r.dueDate && days !== null ? (
                  <span className="flex flex-col tabular-nums">
                    <span className="text-body text-primary">{dates.date(r.dueDate)}</span>
                    {r.status !== "UPLOADED" && (
                      <span className={cn("text-hint", days < 0 ? "text-status-pending-text" : "text-tertiary")}>
                        {days < 0 ? t("section.daysAgo", { count: -days }) : t("section.inDays", { count: days })}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-tertiary">—</span>
                )}
              </TableCell>
              <TableCell>
                <StatusBadge size="sm" status={r.status === "UPLOADED" ? "approved" : r.status === "OVERDUE" ? "pending" : "inactive"}
                             label={t(`section.requestStatus.${r.status}`)} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </DataTable>
  );
}
