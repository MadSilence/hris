"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import {
  Delete02Icon,
  Download01Icon,
  FileImportIcon,
  Folder01Icon,
  FolderTransferIcon,
  HourglassIcon,
  PencilEdit02Icon,
  SignatureIcon,
  SquareLock02Icon,
  StarIcon,
  Tick02Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { TagChip } from "@/components/ui/TagChip";
import { Checkbox } from "@/components/desact/checkbox";
import { cn } from "@/lib/cn";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/desact/table";
import {
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/desact/dropdown-menu";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import type { DocumentDTO, DocumentVisibility } from "@/api/modules/documents/dto";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { SigningPill } from "@/components/modules/signing/components/SigningPanel";
import { ExpiryCell } from "@/components/modules/signing/components/ExpiryPieces";
import {
  DocumentName,
  FileTypeTile,
  SortHeader,
  VisibilityCell,
  isRowClick,
} from "@/components/modules/signing/components/DocumentPieces";
import type {
  DocumentSort,
  DocumentSortField,
} from "../../hooks/document/usePersonalDocuments/usePersonalDocuments";
import { formatBytes } from "../../utils/formatBytes";
import { DOCUMENTS_DRAG_TYPE } from "../../utils/documentDrag";
import { useShortDates } from "@/lib/date";
import { Button } from "@/components/desact/button";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { useFittedTable, type ColumnFit, type TableColumn } from "@/components/ui/FittedColumns";

type PersonalDocumentsFilesTableProps = {
  documents: DocumentDTO[];
  sort: DocumentSort;
  onSortChange: (sort: DocumentSort) => void;
  onToggleStar: (document: DocumentDTO) => Promise<void> | void;
  /** Handlers take the whole document — the confirm dialogs need its name, not just an id. */
  onDelete?: (document: DocumentDTO) => void;
  /** Whether this file is the reader's to rename, move, re-date or delete; every one is when absent. */
  canChange?: (document: DocumentDTO) => boolean;
  onMove?: (document: DocumentDTO) => void;
  onRename?: (document: DocumentDTO) => void;
  onPreview?: (document: DocumentDTO) => void;
  /** Bulk selection: the ids picked, and how to toggle one or all. Absent, the table has no checkboxes. */
  selectedIds?: Set<string>;
  onToggleSelected?: (id: string) => void;
  onToggleAllSelected?: () => void;
  /** Only for those who manage documents: HR only, or the person too. */
  onChangeVisibility?: (document: DocumentDTO, visibility: DocumentVisibility) => void;
  /** The person's first name, for "Hidden from Reza" / "Visible to Reza". */
  personFirstName?: string | null;
  getDownloadUrl: (documentId: string) => string;
  /** The latest signing of a file, for its pill and its menu. */
  signingOf?: (document: DocumentDTO) => EnvelopeDTO | undefined;
  /** Only for those who may send a person's documents for signature; a PDF only. */
  onSendForSignature?: (document: DocumentDTO) => void;
  onOpenSigning?: (document: DocumentDTO) => void;
  /** "Request the new one" on a file that is expiring or expired. */
  onRequestNew?: (document: DocumentDTO) => void;
  /** The Expiring view: "Request the new one" is also a button at the row's end on hover, not only an item in the ⋯. */
  requestNewOnRow?: boolean;
  /** Edit expiry date; not on a signed file. */
  onEditExpiry?: (document: DocumentDTO) => void;
  /** Columns this reader hid: "category", "visibility", "expires", "size", "uploaded". The name always stays. */
  hiddenColumns?: string[];
  /** The picker at the end of the header row. */
  columnPicker?: React.ReactNode;
  /** Who can see — not shown to the person on their own tab. */
  showVisibility?: boolean;
  /** Starred: a Folder column after the name — the folder's name, or "—". */
  folderNames?: Map<string, string>;
  /**
   * All documents: the rows grouped under folder headings — files in no folder first, then each
   * folder by name. The map names each folder; absent, the list is not grouped.
   */
  groupByFolder?: { names: Map<string, string>; looseLabel: string };
  /** Rows may be dragged onto a folder tile — the selection together when the row is part of it. */
  draggableToFolders?: boolean;
};

/** The columns the picker may hide, in the table's order: Category · Expires · Who can see · Size · Uploaded. */
export const DOCUMENT_COLUMNS = ["category", "expires", "visibility", "size", "uploaded"] as const;

/** Size is off until somebody turns it on. */
export const DOCUMENT_COLUMNS_HIDDEN_BY_DEFAULT = ["size"];

/** Rows in order, each carrying the heading to draw above it when it starts a group. */
const grouped = (
  documents: DocumentDTO[],
  by: PersonalDocumentsFilesTableProps["groupByFolder"],
): { document: DocumentDTO; heading: string | null }[] => {
  if (!by) return documents.map((document) => ({ document, heading: null }));
  const nameOf = (d: DocumentDTO) => (d.folderId ? by.names.get(d.folderId) ?? "" : "");
  // A stable sort keeps the table's own order inside each folder.
  const ordered = [...documents].sort((a, b) => {
    if (!a.folderId !== !b.folderId) return a.folderId ? 1 : -1;
    return nameOf(a).localeCompare(nameOf(b));
  });
  return ordered.map((document, i) => {
    const key = document.folderId ?? "";
    const startsGroup = i === 0 || (ordered[i - 1].folderId ?? "") !== key;
    return { document, heading: startsGroup ? (document.folderId ? nameOf(document) : by.looseLabel) : null };
  });
};

const Head: React.FC<{
  field: DocumentSortField;
  label: string;
  sort: DocumentSort;
  onSortChange: (sort: DocumentSort) => void;
  style?: React.CSSProperties;
  /** The Name column: held still when the table scrolls sideways. */
  sticky?: boolean;
}> = ({ field, label, sort, onSortChange, style, sticky = false }) => {
  const active = sort.field === field;
  return (
    <TableHead style={style} {...(sticky ? stickyColumn("name") : {})}>
      <SortHeader
        label={label}
        active={active}
        ascending={sort.dir === "asc"}
        onClick={() => onSortChange({ field, dir: active && sort.dir === "asc" ? "desc" : "asc" })}
      />
    </TableHead>
  );
};

/*
 * Every column fits its content: the name as People's Name, the dates whole, the rest short; the checkbox and the
 * row's hover actions keep their own width. No column goes under its whole title; past that the table scrolls
 * sideways with the name held.
 */
const NAME_FIT: ColumnFit = { cap: 360, least: 240, guess: 280 };
const FOLDER_FIT: ColumnFit = { cap: 200, least: 100, guess: 160 };
const CATEGORY_FIT: ColumnFit = { cap: 200, least: 100, guess: 144 };
const EXPIRES_FIT: ColumnFit = { cap: 220, least: 100, guess: 160, whole: true };
const VISIBILITY_FIT: ColumnFit = { cap: 160, least: 90, guess: 140 };
const SIZE_FIT: ColumnFit = { cap: 120, least: 64, guess: 96 };
const UPLOADED_FIT: ColumnFit = { cap: 140, least: 90, guess: 110, whole: true };
const CHECK = 40;
const ACTIONS = 112;
const ACTIONS_WIDE = 248;

export const PersonalDocumentsFilesTable: React.FC<PersonalDocumentsFilesTableProps> = ({
  documents,
  sort,
  onSortChange,
  onToggleStar,
  onDelete,
  canChange = () => true,
  onMove,
  onRename,
  onPreview,
  selectedIds,
  onToggleSelected,
  onToggleAllSelected,
  onChangeVisibility,
  personFirstName,
  getDownloadUrl,
  signingOf,
  onSendForSignature,
  onOpenSigning,
  onRequestNew,
  requestNewOnRow = false,
  onEditExpiry,
  hiddenColumns = [],
  columnPicker,
  showVisibility = true,
  folderNames,
  groupByFolder,
  draggableToFolders = false,
}) => {
  const shows = (key: (typeof DOCUMENT_COLUMNS)[number]) =>
    !hiddenColumns.includes(key) && (key !== "visibility" || showVisibility);
  const tSigning = useTranslations("signing");
  const t = useTranslations("organization");
  const shortDates = useShortDates();
  const wideActions = requestNewOnRow && Boolean(onRequestNew);
  const tCommon = useTranslations("common");
  const [dragging, setDragging] = React.useState<{ ids: Set<string>; first: DocumentDTO } | null>(null);
  const ghostRef = React.useRef<HTMLDivElement>(null);

  // Each column's place in the row, as drawn: a column switched off has none.
  const order: string[] = [
    ...(selectedIds ? ["check"] : []),
    "name",
    ...(folderNames ? ["folder"] : []),
    ...DOCUMENT_COLUMNS.filter(shows),
    "actions",
  ];
  const FITS: Record<string, TableColumn> = {
    check: CHECK,
    name: NAME_FIT,
    folder: FOLDER_FIT,
    category: CATEGORY_FIT,
    expires: EXPIRES_FIT,
    visibility: VISIBILITY_FIT,
    size: SIZE_FIT,
    uploaded: UPLOADED_FIT,
    actions: wideActions ? ACTIONS_WIDE : ACTIONS,
  };
  const fit = useFittedTable(order.map((key) => FITS[key]), documents, [documents, selectedIds]);
  const head = (key: string) => fit.head(order.indexOf(key));
  const nameAt = order.indexOf("name");

  if (!documents.length) return null;

  const startDrag = (event: React.DragEvent, document: DocumentDTO) => {
    if (!event.dataTransfer) return;
    const ids = selectedIds?.has(document.id) ? documents.filter((d) => selectedIds.has(d.id)).map((d) => d.id) : [document.id];
    event.dataTransfer.setData(DOCUMENTS_DRAG_TYPE, JSON.stringify(ids));
    event.dataTransfer.effectAllowed = "move";
    // The ghost must hold this drag's words before the browser takes its picture of it.
    flushSync(() => setDragging({ ids: new Set(ids), first: document }));
    if (ghostRef.current) event.dataTransfer.setDragImage(ghostRef.current, 12, 18);
  };

  const hiddenLabel = personFirstName ? t("documents.table.hiddenFrom", { name: personFirstName }) : t("documents.table.hidden");
  const visibleLabel = personFirstName ? t("documents.table.visibleTo", { name: personFirstName }) : t("documents.table.visible");

  return (
    <>
    <DataTable
      checkbox={Boolean(selectedIds)}
      scrollRef={fit.frameRef}
      nameMin={fit.least[nameAt]}
      fixedWidths={fit.least.slice(nameAt + 1)}
    >
      <TableHeader>
        <TableRow>
          {selectedIds && (
            <TableHead className="w-10" style={head("check")} {...stickyColumn("check")}>
              <Checkbox
                aria-label={t("documents.table.selectAll")}
                checked={
                  documents.length > 0 && documents.every((d) => selectedIds.has(d.id))
                    ? true
                    : documents.some((d) => selectedIds.has(d.id))
                      ? "indeterminate"
                      : false
                }
                onCheckedChange={() => onToggleAllSelected?.()}
              />
            </TableHead>
          )}
          <Head field="name" label={tCommon("fields.name")} sort={sort} onSortChange={onSortChange} style={head("name")} sticky/>
          {folderNames && <TableHead style={head("folder")}>{t("documents.table.folder")}</TableHead>}
          {shows("category") && <Head style={head("category")} field="category" label={t("documents.table.category")} sort={sort} onSortChange={onSortChange}/>}
          {shows("expires") && <Head style={head("expires")} field="expiresOn" label={tSigning("expiry.expires")} sort={sort} onSortChange={onSortChange}/>}
          {shows("visibility") && <Head style={head("visibility")} field="visibility" label={t("documents.table.whoCanSee")} sort={sort} onSortChange={onSortChange}/>}
          {shows("size") && <Head style={head("size")} field="size" label={t("documents.table.size")} sort={sort} onSortChange={onSortChange}/>}
          {shows("uploaded") && <Head style={head("uploaded")} field="createdAt" label={t("documents.table.uploaded")} sort={sort} onSortChange={onSortChange}/>}
          <TableHead className="text-right" style={head("actions")}>{columnPicker}</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {grouped(documents, groupByFolder).map(({ document, heading }) => {
          const signing = signingOf?.(document);
          const out = signing?.status === "SENT";
          return (
          <React.Fragment key={document.id}>
          {heading !== null && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={99} className="pt-4 text-label font-medium text-secondary">{heading}</TableCell>
            </TableRow>
          )}
          <TableRow
            // One click opens the preview, Enter on the focused row too; the checkbox, the quick actions and the menu keep
            // their own clicks.
            tabIndex={0}
            data-state={selectedIds?.has(document.id) ? "selected" : undefined}
            className={cn(
              "group/row h-12 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              selectedIds?.has(document.id) && "bg-accent-subtle",
              dragging?.ids.has(document.id) && "opacity-40",
            )}
            draggable={(draggableToFolders && canChange(document)) || undefined}
            onDragStart={draggableToFolders ? (event) => startDrag(event, document) : undefined}
            onDragEnd={draggableToFolders ? () => setDragging(null) : undefined}
            onClick={(event) => {
              if (onPreview && isRowClick(event)) onPreview(document);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && event.target === event.currentTarget && onPreview) {
                // The preview takes focus onto its Close button; left alone, this same Enter then clicks it and the
                // preview shuts the moment it opens.
                event.preventDefault();
                onPreview(document);
              }
            }}
          >
            {selectedIds && (
              <TableCell className="w-10" data-row-control {...stickyColumn("check")}>
                <Checkbox
                  aria-label={t("documents.table.select", { name: document.name })}
                  checked={selectedIds.has(document.id)}
                  onCheckedChange={() => onToggleSelected?.(document.id)}
                />
              </TableCell>
            )}
            <TableCell {...stickyColumn("name")}>
              <div className="flex min-w-0 items-center gap-3">
                <FileTypeTile mimeType={document.mimeType} name={document.name} />
                <DocumentName name={document.name} />
                {/* A signed copy carries the green mark; a file out for signature, its pill. */}
                {document.signedAt && <Icon icon={SignatureIcon} size="sm" className="size-3.5 shrink-0 text-status-approved-icon" />}
                {signing && !document.signedAt && <SigningPill envelope={signing} />}
              </div>
            </TableCell>

            {folderNames && (
              <TableCell className="text-body text-secondary">
                {document.folderId && folderNames.get(document.folderId) ? (
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Icon icon={Folder01Icon} size="sm" className="text-tertiary" />
                    <span className="truncate">{folderNames.get(document.folderId)}</span>
                  </span>
                ) : (
                  <span className="text-tertiary">—</span>
                )}
              </TableCell>
            )}

            {shows("category") && (
              <TableCell>
                {document.categoryName
                  ? <TagChip color={null} size="sm">{document.categoryName}</TagChip>
                  : <span className="text-tertiary">—</span>}
              </TableCell>
            )}

            {shows("expires") && <TableCell><ExpiryCell document={document} /></TableCell>}

            {shows("visibility") && (
              <TableCell>
                <VisibilityCell
                  hidden={document.visibility === "HR_ONLY"}
                  label={document.visibility === "HR_ONLY" ? t("documents.table.hidden") : t("documents.table.visible")}
                />
              </TableCell>
            )}

            {shows("size") && <TableCell className="tabular-nums text-tertiary">{formatBytes(document.sizeBytes)}</TableCell>}

            {shows("uploaded") && (
              <TableCell className="tabular-nums text-tertiary">{/* "30 Nov" — the year only for another year (QA9). */}
                {shortDates.date(document.createdAt)}</TableCell>
            )}

            {/* Quick actions on hover: Download, Star, then the menu, always reachable by keyboard. */}
            <TableCell className="text-right" data-row-control>
              <div className="flex items-center justify-end gap-0.5">
              {wideActions && onRequestNew && (document.expiryState === "EXPIRING" || document.expiryState === "EXPIRED") && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mr-1 opacity-0 focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100"
                  onClick={() => onRequestNew(document)}
                >
                  {tSigning("requests.newOne")}
                </Button>
              )}
              <a
                href={getDownloadUrl(document.id)}
                download
                aria-label={tCommon("actions.download")}
                title={tCommon("actions.download")}
                className="inline-flex h-8 w-8 items-center justify-center rounded-control text-secondary opacity-0 hover:bg-mist focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100"
              >
                <Icon icon={Download01Icon} size="sm" />
              </a>
              <button
                type="button"
                onClick={() => onToggleStar(document)}
                aria-label={document.isStarred ? t("documents.table.unstar") : t("documents.table.star")}
                aria-pressed={document.isStarred}
                title={document.isStarred ? t("documents.table.unstar") : t("documents.table.star")}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-control hover:bg-mist focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100",
                  !document.isStarred && "opacity-0",
                )}
              >
                <Icon
                  icon={StarIcon}
                  size="sm"
                  className={document.isStarred ? "fill-current text-status-pending-icon" : "text-secondary"}
                />
              </button>
              {/* Each item below has its own condition; the ⋯ is drawn only when one of them can show. */}
              {(onRename && canChange(document) && !document.signedAt && !out) ||
              (onEditExpiry && canChange(document) && !document.signedAt) ||
              (onSendForSignature && document.mimeType === "application/pdf" && !document.signedAt && !out) ||
              (onOpenSigning && signing) ||
              (onRequestNew && (document.expiryState === "EXPIRING" || document.expiryState === "EXPIRED")) ||
              (onMove && canChange(document)) ||
              onChangeVisibility ||
              (onDelete && canChange(document)) ? (
              // ⋯ on hover too, like Download and Star; on touch, and while its menu is open, it stays.
              <span className="inline-flex opacity-0 group-hover/row:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 touch:opacity-100">
              <RowActionsMenu label={t("documents.table.actions")} className="min-w-[230px]" stopPropagation>
                {/*
                  The menu: Rename · Edit expiry date · Send for signature · Move to… · Who can see › · — Move to trash.
                  Download is the row's hover action, always visible on touch, and is not copied in here.
                */}
                {onRename && canChange(document) && !document.signedAt && !out ? (
                  <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={() => onRename(document)}>
                    {tCommon("actions.rename")}
                  </RowAction>
                ) : null}
                {onEditExpiry && canChange(document) && !document.signedAt ? (
                  <RowAction icon={<Icon icon={HourglassIcon} size="sm" />} onClick={() => onEditExpiry(document)}>
                    {tSigning("expiry.edit")}
                  </RowAction>
                ) : null}
                {/* Signing: Send for a PDF not out and not signed; the Signing panel when there is one. */}
                {onSendForSignature && document.mimeType === "application/pdf" && !document.signedAt && !out ? (
                  <RowAction icon={<Icon icon={SignatureIcon} size="sm" />} onClick={() => onSendForSignature(document)}>
                    {tSigning("menu.send")}
                  </RowAction>
                ) : null}
                {onOpenSigning && signing ? (
                  <RowAction icon={<Icon icon={SignatureIcon} size="sm" />} onClick={() => onOpenSigning(document)}>
                    {tSigning("menu.open")}
                  </RowAction>
                ) : null}
                {onRequestNew && (document.expiryState === "EXPIRING" || document.expiryState === "EXPIRED") ? (
                  <RowAction icon={<Icon icon={FileImportIcon} size="sm" />} onClick={() => onRequestNew(document)}>
                    {tSigning("requests.newOne")}
                  </RowAction>
                ) : null}
                {onMove && canChange(document) ? (
                  <RowAction icon={<Icon icon={FolderTransferIcon} size="sm" />} onClick={() => onMove(document)}>
                    {t("documents.table.moveTo")}
                  </RowAction>
                ) : null}
                {onChangeVisibility ? (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Icon icon={SquareLock02Icon} size="sm" />
                      {t("documents.table.whoCanSee")}
                    </DropdownMenuSubTrigger>
                    {/* Plain items, not a radio group (a radio group's live pick changed nothing) — each calls the change itself. */}
                    <DropdownMenuSubContent className="min-w-[230px]" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem className="cursor-pointer" onSelect={() => onChangeVisibility(document, "HR_ONLY")}>
                        <Icon icon={ViewOffSlashIcon} size="sm" />
                        <span className="flex-1">{hiddenLabel}</span>
                        {document.visibility === "HR_ONLY" && <Icon icon={Tick02Icon} size="sm" className="text-accent-text" />}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer" onSelect={() => onChangeVisibility(document, "VISIBLE_TO_EMPLOYEE")}>
                        <Icon icon={ViewIcon} size="sm" />
                        <span className="flex-1">{visibleLabel}</span>
                        {document.visibility !== "HR_ONLY" && <Icon icon={Tick02Icon} size="sm" className="text-accent-text" />}
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                ) : null}
                {onDelete && canChange(document) ? (
                  <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => onDelete(document)}>
                    {t("documents.table.moveToTrash")}
                  </RowActionDestructive>
                ) : null}
              </RowActionsMenu>
              </span>
              ) : null}
              </div>
            </TableCell>
          </TableRow>
          </React.Fragment>
          );
        })}
      </TableBody>
    </DataTable>
    {draggableToFolders && (
      // Off screen: the browser draws it under the pointer while a row is dragged.
      <div
        ref={ghostRef}
        aria-hidden
        className="pointer-events-none fixed -top-40 left-0 flex max-w-72 items-center gap-2.5 rounded-control bg-card py-2 pr-3.5 pl-2.5 text-body font-medium text-primary shadow-drag"
      >
        {dragging ? (
          <>
            <FileTypeTile mimeType={dragging.first.mimeType} name={dragging.first.name} size="sm" />
            <span className="min-w-0 truncate">
              {dragging.ids.size > 1 ? t("documents.folderCard.files", { count: dragging.ids.size }) : dragging.first.name}
            </span>
          </>
        ) : null}
      </div>
    )}
    </>
  );
};
