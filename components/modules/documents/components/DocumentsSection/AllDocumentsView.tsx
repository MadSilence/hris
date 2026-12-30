"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Download01Icon, SignatureIcon, StarIcon } from "@hugeicons/core-free-icons";

import type { DocumentDTO } from "@/api/modules/documents/dto";
import type { SectionDocumentRow, SectionSort } from "@/api/modules/signing/dto";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { starPersonalDocumentAction } from "@/components/modules/personalDocuments/actions/document/starPersonalDocumentAction";
import { unstarPersonalDocumentAction } from "@/components/modules/personalDocuments/actions/document/unstarPersonalDocumentAction";
import { documentService } from "@/components/modules/personalDocuments/services/documentService";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { type SectionFilters, sectionKeys, useSectionDocuments } from "../../hooks/useDocumentsSection";
import { isFlagged, isSendable, RequestNewItem, SendForSignatureItem } from "../askingForFile";
import { DocumentName, FileTypeTile, isRowClick, SortHeader, VisibilityCell } from "../DocumentPieces";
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
} from "./sectionPieces";

export type SectionOrder = { by: SectionSort; asc: boolean };

// The checkbox and the row's hover actions keep their own width.
const CHECK = 40;
const QUICK_ACTIONS = 96;
const COLUMNS: TableColumn[] = [CHECK, NAME_FIT, PERSON_FIT, OTHER_FIT, DATE_FIT, OTHER_FIT, DATE_FIT, QUICK_ACTIONS];

/** Every document the reader may see, sorted and ticked. The order and the ticks are the section's: they outlive a look at another view. */
export function AllDocumentsView({
  filters,
  narrowing,
  sort,
  setSort,
  selected,
  setSelected,
  onAskNoddoAction,
  onOpenAction,
  onAskAction,
  onSendAction,
}: {
  filters: SectionFilters;
  narrowing: SectionNarrowing;
  sort: SectionOrder;
  setSort: React.Dispatch<React.SetStateAction<SectionOrder>>;
  selected: Set<string>;
  setSelected: React.Dispatch<React.SetStateAction<Set<string>>>;
  onAskNoddoAction?: () => void;
  onOpenAction: (row: SectionDocumentRow) => void;
  onAskAction: (row: SectionDocumentRow) => void;
  onSendAction: (row: SectionDocumentRow) => void;
}) {
  const t = useTranslations("signing");
  const tOrg = useTranslations("organization");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const queryClient = useQueryClient();
  const documents = useSectionDocuments(filters, sort.by, sort.asc);
  const fit = useFittedTable(COLUMNS, documents.data, [documents.data, selected]);

  const sortBy = (by: SectionSort) => setSort((s) => ({ by, asc: s.by === by ? !s.asc : by !== "UPLOADED" }));
  const head = (by: SectionSort, label: string, column: number, sticky?: ReturnType<typeof stickyColumn>) => (
    <TableHead style={fit.head(column)} {...sticky}>
      <SortHeader label={label} active={sort.by === by} ascending={sort.asc} onClick={() => sortBy(by)} />
    </TableHead>
  );
  const toggleStar = async (d: DocumentDTO) => {
    const r = d.isStarred ? await unstarPersonalDocumentAction({ documentId: d.id }) : await starPersonalDocumentAction({ documentId: d.id });
    if (r.status === "SUCCESS") void queryClient.invalidateQueries({ queryKey: sectionKeys.all });
  };

  if (documents.isError) return <SectionFailed error={documents.error} onRetryAction={() => void documents.refetch()} />;
  const rows = documents.data?.pages.flatMap((p) => p.rows) ?? [];
  if (!documents.isLoading && rows.length === 0) return <SectionEmpty scene="documents" title={t("section.empty.all")} body={t("section.empty.allBody")} {...narrowing} />;
  const ids = rows.map((r) => r.document.id);
  const picked = ids.filter((id) => selected.has(id));
  return (
    <>
      {picked.length > 0 && (
        <SelectionBar
          count={picked.length}
          onClear={() => setSelected(new Set())}
          onAskNoddo={onAskNoddoAction}
          actions={[{
            key: "download",
            label: tCommon("actions.download"),
            icon: Download01Icon,
            href: `/api/documents/batch/zip?${new URLSearchParams(picked.map((id) => ["ids", id])).toString()}`,
          }]}
        />
      )}
      <DataTable checkbox {...frameOf(fit, 1)}>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10" style={fit.head(0)} {...stickyColumn("check")}>
              <Checkbox
                aria-label={tOrg("documents.table.selectAll")}
                checked={ids.length > 0 && picked.length === ids.length ? true : picked.length > 0 ? "indeterminate" : false}
                onCheckedChange={() => setSelected(picked.length === ids.length ? new Set() : new Set(ids))}
              />
            </TableHead>
            {head("NAME", t("section.cols.name"), 1, stickyColumn("name"))}
            {head("PERSON", t("section.cols.person"), 2)}
            {head("CATEGORY", t("section.cols.category"), 3)}
            {head("EXPIRES", t("section.cols.expires"), 4)}
            <TableHead style={fit.head(5)}>{t("section.cols.whoCanSee")}</TableHead>
            {head("UPLOADED", t("section.cols.uploaded"), 6)}
            <TableHead style={fit.head(7)} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.isLoading ? <SkeletonRows /> : rows.map((r) => (
            <TableRow
              key={r.document.id}
              tabIndex={0}
              data-state={selected.has(r.document.id) ? "selected" : undefined}
              className="group/row h-12 cursor-pointer"
              onClick={(e) => isRowClick(e) && onOpenAction(r)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.target === e.currentTarget) {
                  e.preventDefault();
                  onOpenAction(r);
                }
              }}
            >
              <TableCell className="w-10" data-row-control {...stickyColumn("check")}>
                <Checkbox
                  aria-label={tOrg("documents.table.select", { name: r.document.name })}
                  checked={selected.has(r.document.id)}
                  onCheckedChange={() =>
                    setSelected((s) => {
                      const next = new Set(s);
                      if (next.has(r.document.id)) next.delete(r.document.id);
                      else next.add(r.document.id);
                      return next;
                    })
                  }
                />
              </TableCell>
              <TableCell {...stickyColumn("name")}>
                <span className="flex min-w-0 items-center gap-3">
                  <FileTypeTile mimeType={r.document.mimeType} name={r.document.name} />
                  <DocumentName name={r.document.name} />
                  {r.document.signedAt && <Icon icon={SignatureIcon} size="sm" className="size-3.5 shrink-0 text-status-approved-icon" />}
                </span>
              </TableCell>
              <TableCell><PersonCell id={r.personId} name={r.personName} avatarUrl={r.personAvatarUrl} /></TableCell>
              <TableCell><CategoryCell name={r.document.categoryName} /></TableCell>
              <TableCell><ExpiryCell document={r.document} /></TableCell>
              <TableCell>
                <VisibilityCell hidden={r.document.visibility === "HR_ONLY"} label={r.document.visibility === "HR_ONLY" ? t("section.hidden") : t("section.visible")} />
              </TableCell>
              <TableCell className="tabular-nums text-tertiary">{dates.date(r.document.createdAt)}</TableCell>
              <TableCell className="text-right" data-row-control>
                <RowQuickActions
                  document={r.document}
                  onToggleStar={() => void toggleStar(r.document)}
                  onSend={r.mayAsk && isSendable(r.document, r.outForSignature) ? () => onSendAction(r) : undefined}
                  onRequest={r.mayAsk && isFlagged(r.document)
                    ? () => onAskAction(r)
                    : undefined}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </DataTable>
      {documents.hasNextPage && (
        <InfiniteSentinel onReachAction={() => void documents.fetchNextPage()} busy={documents.isFetchingNextPage} label={t("section.loadMore")} />
      )}
    </>
  );
}

/** Download, Star and ⋯ at a row's end; Download and Star show on hover, always on touch, and are not copied into ⋯. */
function RowQuickActions({
  document,
  onToggleStar,
  onSend,
  onRequest,
}: {
  document: DocumentDTO;
  onToggleStar: () => void;
  onSend?: () => void;
  onRequest?: () => void;
}) {
  const tOrg = useTranslations("organization");
  const tCommon = useTranslations("common");
  const url = documentService.getPersonalDocumentDownloadUrl(document.id);
  return (
    <div className="flex items-center justify-end gap-0.5">
      <a
        href={url}
        download
        aria-label={tCommon("actions.download")}
        title={tCommon("actions.download")}
        className="inline-flex size-8 items-center justify-center rounded-control text-secondary opacity-0 hover:bg-mist focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100"
      >
        <Icon icon={Download01Icon} size="sm" />
      </a>
      <button
        type="button"
        onClick={onToggleStar}
        aria-pressed={document.isStarred}
        aria-label={document.isStarred ? tOrg("documents.table.unstar") : tOrg("documents.table.star")}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-control hover:bg-mist focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100",
          !document.isStarred && "opacity-0",
        )}
      >
        <Icon icon={StarIcon} size="sm" className={document.isStarred ? "fill-current text-status-pending-icon" : "text-secondary"} />
      </button>
      {/* Download is the row's own hover action, always visible on touch — never copied in here. */}
      {/* ⋯ on hover too; on touch, and while its menu is open, it stays. */}
      {onSend || onRequest ? (
      <span className="inline-flex opacity-0 group-hover/row:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 touch:opacity-100">
      <RowActionsMenu label={tOrg("documents.table.actions")} stopPropagation>
        {onSend && (
          <SendForSignatureItem onClick={onSend} />
        )}
        {onRequest && (
          <RequestNewItem onClick={onRequest} />
        )}
      </RowActionsMenu>
      </span>
      ) : null}
    </div>
  );
}

/** The endless list's foot: the next page loads when it scrolls into view. */
function InfiniteSentinel({ onReachAction, busy, label }: { onReachAction: () => void; busy: boolean; label: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && !busy && onReachAction());
    observer.observe(el);
    return () => observer.disconnect();
  }, [onReachAction, busy]);
  return (
    <div ref={ref} className="flex justify-center py-3">
      <Button type="button" variant="ghost" size="sm" loading={busy} onClick={onReachAction}>
        {label}
      </Button>
    </div>
  );
}
