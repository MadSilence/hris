"use client";

import { useTranslations } from "next-intl";
import { SignatureIcon, UserIcon } from "@hugeicons/core-free-icons";

import type { SectionSigningRow } from "@/api/modules/signing/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { PersonName } from "@/components/ui/PersonName";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { daysUntil, useShortDates } from "@/lib/date";
import { type SectionFilters, useSectionSignings } from "../../hooks/useDocumentsSection";
import { DocumentName, FileTypeTile, isRowClick } from "../DocumentPieces";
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

/** What is out for signature, and whose turn it is. */
export function SigningView({
  filters,
  narrowing,
  onOpenAction,
  onSendAction,
}: {
  filters: SectionFilters;
  narrowing: SectionNarrowing;
  onOpenAction: (row: SectionSigningRow) => void;
  /** Absent for a reader who may ask nobody. */
  onSendAction?: () => void;
}) {
  const t = useTranslations("signing");
  const dates = useShortDates();
  const signings = useSectionSignings(filters, true);
  const fit = useFittedTable(COLUMNS, signings.data, [signings.data]);

  if (signings.isError) return <SectionFailed error={signings.error} onRetryAction={() => void signings.refetch()} />;
  const rows = signings.data ?? [];
  if (!signings.isLoading && rows.length === 0) {
    // Nothing out — and the way to send one, through the document picker.
    return (
      <SectionEmpty
        scene="signing"
        title={t("section.empty.signing")}
        body={t("section.empty.signingBody")}
        action={onSendAction && (
            <Button type="button" variant="secondary" onClick={onSendAction}>
              <Icon icon={SignatureIcon} size="sm" />
              {t("menu.send")}
            </Button>
        )}
        {...narrowing}
      />
    );
  }
  return (
    <DataTable {...frameOf(fit)}>
      <TableHeader>
        <TableRow>
          <TableHead style={fit.head(0)} {...stickyColumn("name")}>{t("section.cols.document")}</TableHead>
          <TableHead style={fit.head(1)}>{t("section.cols.about")}</TableHead>
          <TableHead style={fit.head(2)}>{t("section.cols.waitingFor")}</TableHead>
          <SortedHead label={t("section.cols.due")} style={fit.head(3)} />
          <TableHead style={fit.head(4)}>{t("section.cols.status")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {signings.isLoading ? <SkeletonRows /> : rows.map((r) => {
          const e = r.envelope;
          const steps = [...new Set(e.signers.map((s) => s.order))].sort((a, b) => a - b);
          const turn = e.signers.find((s) => s.status === "PENDING");
          const days = daysUntil(e.expiresAt);
          return (
            <TableRow key={e.id} className="group/row h-14 cursor-pointer" onClick={(ev) => isRowClick(ev) && onOpenAction(r)}>
              <TableCell {...stickyColumn("name")}>
                <span className="flex min-w-0 items-center gap-3">
                  <FileTypeTile mimeType="application/pdf" name={e.title} />
                  <DocumentName name={e.title} />
                </span>
              </TableCell>
              <TableCell><PersonCell id={e.subjectUserId} name={r.personName} avatarUrl={r.personAvatarUrl} /></TableCell>
              <TableCell>
                {e.status === "SENT" && turn ? (
                  <span className="flex min-w-0 items-center gap-2">
                    {turn.isGuest ? (
                      <span className="grid size-[22px] flex-none place-items-center rounded-pill bg-mist text-secondary">
                        <Icon icon={UserIcon} size="sm" className="size-3" />
                      </span>
                    ) : (
                      <PersonAvatar name={turn.name} avatarUrl={turn.avatarUrl} size={22} />
                    )}
                    <span className="flex min-w-0 flex-col">
                      <PersonName id={turn.isGuest ? null : turn.userId} name={turn.name} className="truncate text-body leading-[18px] text-primary" />
                      <span className="text-hint text-tertiary">
                        {turn.isGuest
                          ? t("section.guestStep", { n: steps.indexOf(turn.order) + 1, total: steps.length })
                          : t("section.step", { n: steps.indexOf(turn.order) + 1, total: steps.length })}
                      </span>
                    </span>
                  </span>
                ) : (
                  <span className="text-tertiary">—</span>
                )}
              </TableCell>
              <TableCell>
                {e.status === "SENT" ? (
                  <span className="flex flex-col tabular-nums">
                    <span className="text-body text-primary">{dates.date(e.expiresAt)}</span>
                    <span className={cn("text-hint", days < 0 ? "text-status-declined-text" : days <= 3 ? "text-status-pending-text" : "text-tertiary")}>
                      {days < 0 ? t("section.daysAgo", { count: -days }) : t("section.inDays", { count: days })}
                    </span>
                  </span>
                ) : (
                  <span className="text-tertiary">—</span>
                )}
              </TableCell>
              <TableCell>
                <StatusBadge size="sm" status={e.status === "SENT" ? "in-progress" : "declined"}
                             label={t(`section.signingStatus.${e.status === "SENT" ? "SENT" : e.status === "EXPIRED" ? "EXPIRED" : "DECLINED"}`)} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </DataTable>
  );
}
