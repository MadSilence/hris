"use client";

import * as React from "react";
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
import { mergeByDue, SendingTableRow, useDocumentSendings } from "@/components/modules/documentSendings";
import { cn } from "@/lib/cn";
import { daysUntil, useShortDates } from "@/lib/date";
import { useSectionSignings } from "../../hooks/useDocumentsSection";
import type { SectionFilters } from "@/models/documents";
import { DocumentName, FileTypeTile } from "@/components/ui/DocumentPieces";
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
/** With a sending listed, "3 didn’t get it · See who" stands beside a name, and the status is longer. */
const COLUMNS_WITH_SENDINGS: TableColumn[] = [{ ...NAME_FIT, cap: 520 }, PERSON_FIT, PERSON_FIT, DATE_FIT, { ...STATUS_FIT, cap: 180 }];

/** A due date, and how far it is. */
function DueCell({ iso }: { iso: string }) {
  const t = useTranslations("signing");
  const dates = useShortDates();
  const days = daysUntil(iso);
  return (
    <span className="flex flex-col tabular-nums">
      <span className="text-body text-primary">{dates.date(iso)}</span>
      <span className={cn("text-hint", days < 0 ? "text-status-declined-text" : days <= 3 ? "text-status-pending-text" : "text-tertiary")}>
        {days < 0 ? t("section.daysAgo", { count: -days }) : t("section.inDays", { count: days })}
      </span>
    </span>
  );
}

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
  const signings = useSectionSignings(filters, true);
  const sendings = useDocumentSendings(filters);
  const isLoading = signings.isLoading || sendings.isLoading;
  const rows = React.useMemo(
    () => mergeByDue(sendings.data ?? [], signings.data ?? [], (r) => (r.envelope.status === "SENT" ? r.envelope.expiresAt : null)),
    [sendings.data, signings.data],
  );
  const fit = useFittedTable(sendings.data?.length ? COLUMNS_WITH_SENDINGS : COLUMNS, isLoading ? undefined : rows, [rows, isLoading]);

  const failed = signings.isError ? signings : sendings.isError ? sendings : null;
  if (failed) return <SectionFailed error={failed.error} onRetryAction={() => void failed.refetch()} />;
  if (!isLoading && rows.length === 0) {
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
    <DataTable view={JSON.stringify(filters)} {...frameOf(fit)}>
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
        {isLoading ? <SkeletonRows /> : rows.map((row) => {
          if ("sending" in row) return <SendingTableRow key={row.sending.id} sending={row.sending} due={<DueCell iso={row.sending.expiresAt} />} />;
          const r = row.signing;
          const e = r.envelope;
          const steps = [...new Set(e.signers.map((s) => s.order))].sort((a, b) => a - b);
          const turn = e.signers.find((s) => s.status === "PENDING");
          return (
            <TableRow
              key={e.id}
              data-row={e.id}
              tabIndex={0}
              className="group/row h-14 cursor-pointer"
              onClick={(ev) => isRowClick(ev) && onOpenAction(r)}
              onKeyDown={onRowEnter(() => onOpenAction(r))}
            >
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
                  <DueCell iso={e.expiresAt} />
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
