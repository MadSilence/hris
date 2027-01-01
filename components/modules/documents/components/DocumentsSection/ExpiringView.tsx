"use client";

import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

import type { SectionExpiringRow } from "@/api/modules/signing/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { useShortDates } from "@/lib/date";
import { useSectionExpiring } from "../../hooks/useDocumentsSection";
import type { SectionFilters } from "@/models/documents";
import { DocumentName, FileTypeTile } from "@/components/ui/DocumentPieces";
import { isRowClick, onRowEnter } from "@/components/ui/rowOpens";
import { ExpiryCell } from "../ExpiryPieces";
import {
  CategoryCell,
  DATE_FIT,
  frameOf,
  NAME_FIT,
  OTHER_FIT,
  PERSON_FIT,
  PersonCell,
  SectionEmpty,
  SectionFailed,
  type SectionNarrowing,
  SkeletonRows,
  SortedHead,
} from "./sectionPieces";

const COLUMNS: TableColumn[] = [NAME_FIT, PERSON_FIT, OTHER_FIT, DATE_FIT, DATE_FIT, OTHER_FIT];

/** What runs out soon or has run out, and the way to ask for a new copy. */
export function ExpiringView({
  filters,
  narrowing,
  onOpenAction,
  onAskAction,
}: {
  filters: SectionFilters;
  narrowing: SectionNarrowing;
  onOpenAction: (row: SectionExpiringRow) => void;
  onAskAction: (row: SectionExpiringRow) => void;
}) {
  const t = useTranslations("signing");
  const dates = useShortDates();
  const expiring = useSectionExpiring(filters, true);
  const fit = useFittedTable(COLUMNS, expiring.data, [expiring.data]);

  if (expiring.isError) return <SectionFailed error={expiring.error} onRetryAction={() => void expiring.refetch()} />;
  const rows = expiring.data ?? [];
  if (!expiring.isLoading && rows.length === 0) return <SectionEmpty scene="documents" title={t("section.empty.expiring")} body={t("section.empty.expiringBody")} {...narrowing} />;
  return (
    <DataTable view={JSON.stringify(filters)} {...frameOf(fit)}>
      <TableHeader>
        <TableRow>
          <TableHead style={fit.head(0)} {...stickyColumn("name")}>{t("section.cols.name")}</TableHead>
          <TableHead style={fit.head(1)}>{t("section.cols.person")}</TableHead>
          <TableHead style={fit.head(2)}>{t("section.cols.category")}</TableHead>
          <SortedHead label={t("section.cols.expires")} style={fit.head(3)} />
          <TableHead style={fit.head(4)}>{t("section.cols.uploaded")}</TableHead>
          <TableHead style={fit.head(5)} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {expiring.isLoading ? <SkeletonRows /> : rows.map((r) => (
          <TableRow
            key={r.document.id}
            data-row={r.document.id}
            tabIndex={0}
            className="group/row h-12 cursor-pointer"
            onClick={(e) => isRowClick(e) && onOpenAction(r)}
            onKeyDown={onRowEnter(() => onOpenAction(r))}
          >
            <TableCell {...stickyColumn("name")}>
              <span className="flex min-w-0 items-center gap-3">
                <FileTypeTile mimeType={r.document.mimeType} name={r.document.name} />
                <DocumentName name={r.document.name} />
              </span>
            </TableCell>
            <TableCell><PersonCell id={r.personId} name={r.personName} avatarUrl={r.personAvatarUrl} /></TableCell>
            <TableCell><CategoryCell name={r.document.categoryName} /></TableCell>
            <TableCell><ExpiryCell document={r.document} /></TableCell>
            <TableCell className="tabular-nums text-tertiary">{dates.date(r.document.createdAt)}</TableCell>
            <TableCell className="text-right" data-row-control>
              {/* Once asked, the row says so; until then a button on hover asks. */}
              {r.askedOn ? (
                <span className="inline-flex items-center gap-1.5 text-hint text-secondary">
                  <Icon icon={CheckmarkCircle02Icon} size="sm" className="size-3.5 text-status-approved-icon" />
                  {t("section.askedOn", { date: dates.date(r.askedOn) })}
                </span>
              ) : r.mayAsk && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="opacity-0 group-hover/row:opacity-100 touch:opacity-100 focus-visible:opacity-100"
                  onClick={() => onAskAction(r)}
                >
                  {t("requests.newOne")}
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </DataTable>
  );
}
