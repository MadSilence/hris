"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import { useCallback, useState, type ReactNode } from "react";
import { ZIP_FILES, zipDownload } from "@/components/modules/documents/zipDownload";
import { useTranslations } from "next-intl";
import { useMutation, type UseQueryResult } from "@tanstack/react-query";
import { ArrowTurnBackwardIcon, Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons";

import type { DocumentDTO, DocumentTrashDTO, DocumentTrashRowDTO } from "@/api/modules/documents/dto";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useAskAboutSelection } from "@/components/modules/assistant";
import { DocumentName, FileTypeTile } from "@/components/modules/documents/components/DocumentPieces";
import { PersonCell } from "@/components/modules/documents/components/DocumentsSection/sectionPieces";
import { batchDocumentsAction } from "@/components/modules/personalDocuments/actions/document/batchDocumentsAction";
import { purgeDocumentAction, restoreDocumentAction } from "@/components/modules/personalDocuments/actions/document/trashActions";
import { PurgeDocumentModal } from "@/components/modules/personalDocuments/components/modals/PurgeDocumentModal";
import { documentService } from "@/components/modules/personalDocuments/services/documentService";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { FolderGlyph } from "../PersonalDocumentsFolderCard/PersonalDocumentsFolderCard";

/** Tighter than drawn, so that the actions of a 1440 screen stay in sight. */
const WIDTHS = { person: 236, wasIn: 184, moved: 144, days: 112, actions: 112 };
/** The most files the server takes at once. */
const BATCH = 200;
/** Shown on hover, and always to the keyboard and on touch. */
const ON_HOVER = "opacity-0 focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100";

const messageOf = (error: unknown): string | null => (error ? messageForError(error) : null);
const anyone = () => true;

/**
 * Deleted files, kept until somebody deletes them here or their days run out: one person's on their profile, or
 * everybody's on the Documents page, which adds whose each one is.
 */
export function DocumentTrash({
  trash,
  search = "",
  people = false,
  canRestore = anyone,
  canPurge = anyone,
  trail,
  toolbar,
  onChangedAction,
  onBackAction,
}: {
  trash: Pick<UseQueryResult<DocumentTrashDTO>, "data" | "isLoading" | "error" | "refetch">;
  search?: string;
  /** The files are of many people: say whose, and offer a copy of what cannot go back. */
  people?: boolean;
  canRestore?: (document: DocumentDTO) => boolean;
  canPurge?: (document: DocumentDTO) => boolean;
  /** "Documents › Trash", drawn here so the count can sit beside it. */
  trail?: ReactNode;
  /** The page's search, left out when there is nothing to search. */
  toolbar?: ReactNode;
  onChangedAction: (rows: DocumentTrashRowDTO[]) => void;
  onBackAction: () => void;
}) {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const askAboutPicked = useAskAboutSelection("documents", picked.size);
  // Asked in a window, and its failure belongs there too.
  const [deleting, setDeleting] = useState<DocumentTrashRowDTO | null>(null);
  const [deletingMany, setDeletingMany] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const clearPicked = useCallback(() => setPicked(new Set()), []);

  const restore = useMutation({
    mutationFn: async ({ document }: DocumentTrashRowDTO) => unwrapAction(await restoreDocumentAction({ documentId: document.id })),
    onSuccess: (_, row) => {
      showSuccess(t("documents.trash.restored", { name: row.document.name }));
      onChangedAction([row]);
    },
  });
  const purge = useMutation({
    mutationFn: async ({ document }: DocumentTrashRowDTO) => unwrapAction(await purgeDocumentAction({ documentId: document.id })),
    onSuccess: (_, row) => {
      showSuccess(tCommon("deletedToast", { name: row.document.name }));
      setDeleting(null);
      onChangedAction([row]);
    },
  });

  const batch = async (operation: "restore" | "purge", rows: DocumentTrashRowDTO[]) => {
    setBatchBusy(true);
    setBatchError(null);
    let done = 0;
    try {
      for (; done < rows.length; done += BATCH) {
        const ids = rows.slice(done, done + BATCH).map((r) => r.document.id);
        unwrapAction(await batchDocumentsAction({ operation, ids }));
      }
    } catch (error) {
      setBatchError(messageOf(error) ?? t("documents.table.batchFailed"));
      if (done > 0) onChangedAction(rows.slice(0, done));
      return;
    } finally {
      setBatchBusy(false);
    }
    const back = operation === "restore";
    if (rows.length === 1) {
      const { name } = rows[0].document;
      showSuccess(back ? t("documents.trash.restored", { name }) : tCommon("deletedToast", { name }));
    } else {
      showSuccess(t(back ? "documents.trash.manyRestored" : "documents.trash.manyDeleted", { count: rows.length }));
    }
    setDeletingMany(false);
    clearPicked();
    onChangedAction(rows);
  };

  // Only a 403 is a refusal; an outage or a timeout gets the sentence its code carries, not "no access".
  if (trash.error instanceof ForbiddenError) return <AccessDenied compact={!people} />;

  const { data } = trash;
  if (data && data.total === 0) {
    return (
      <div className="flex flex-col gap-6">
        {trail}
        <EmptyState
          scene="trash"
          title={t("documents.trash.emptyTitle")}
          description={t("documents.trash.hint", { count: data.retentionDays })}
          action={<Button type="button" onClick={onBackAction}>{t("documents.trash.back")}</Button>}
        />
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const rows = (data?.rows ?? []).filter((r) => r.document.name.toLowerCase().includes(query));
  // Only the rows on screen, which is what the bar and the window count: a pick the search has hidden stays out.
  const chosen = rows.filter((r) => picked.has(r.document.id));
  const goesBack = (r: DocumentTrashRowDTO) => r.personId !== null && canRestore(r.document);
  const pickAll = () => setPicked(new Set(rows.map((r) => r.document.id)));
  const toggle = (id: string) =>
    setPicked((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const failure = messageOf(restore.error) ?? (deletingMany ? null : batchError);

  return (
    <div className="flex flex-col gap-4">
      {toolbar}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {trail}
          {data && <span className="text-body text-tertiary">{t("documents.folderCard.files", { count: data.total })}</span>}
        </div>
        {data && <p className="text-body text-tertiary">{t("documents.trash.hint", { count: data.retentionDays })}</p>}
        {trash.isLoading && <span className="flex h-5 items-center" aria-hidden><Skeleton className="h-2.5 w-80" /></span>}
      </div>
      {chosen.length > 0 && (
        <SelectionBar
          count={chosen.length}
          onClear={clearPicked}
          onAskNoddo={people ? undefined : askAboutPicked}
          extra={chosen.length < rows.length ? (
            <Button type="button" variant="ghost" size="sm" onClick={pickAll}>
              {t("documents.container.selectAll", { count: rows.length })}
            </Button>
          ) : undefined}
          actions={[
            ...(chosen.every(goesBack)
              ? [{ key: "restore", label: tCommon("actions.restore"), icon: ArrowTurnBackwardIcon, onClick: () => void batch("restore", chosen) }]
              : []),
            ...(chosen.every((r) => canPurge(r.document))
              ? [
                zipDownload(chosen.map((r) => r.document.id), { label: tCommon("actions.download"), tooMany: tCommon("selection.zipLimit", { count: ZIP_FILES }) }),
                {
                  key: "purge", label: t("documents.trash.deleteForever"), icon: Delete02Icon, danger: true,
                  onClick: () => { setBatchError(null); setDeletingMany(true); },
                },
              ]
              : []),
          ]}
        />
      )}
      {failure && <FormError message={failure} />}

      {trash.error ? (
        <ErrorState
          error={trash.error}
          title={t("documents.trash.failed")}
          message={t("documents.container.loadFailedBody")}
          onRetry={() => void trash.refetch()}
        />
      ) : data && rows.length === 0 ? (
        <NoResults title={t("documents.container.noResultsTitle", { query: search.trim() })} hint={t("documents.trash.noResultsHint")} />
      ) : (
        <DataTable checkbox fixedWidths={[...(people ? [WIDTHS.person] : []), WIDTHS.wasIn, WIDTHS.moved, WIDTHS.days, WIDTHS.actions]}>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10" {...stickyColumn("check")}>
                <Checkbox
                  aria-label={t("documents.table.selectAll")}
                  checked={chosen.length === 0 ? false : chosen.length === rows.length ? true : "indeterminate"}
                  onCheckedChange={() => (chosen.length === rows.length ? clearPicked() : pickAll())}
                />
              </TableHead>
              <TableHead {...stickyColumn("name")}>{tCommon("fields.name")}</TableHead>
              {people && <TableHead style={{ width: WIDTHS.person }}>{t("documents.trash.person")}</TableHead>}
              <TableHead style={{ width: WIDTHS.wasIn }}>{t("documents.trash.wasIn")}</TableHead>
              <TableHead style={{ width: WIDTHS.moved }}>{t("documents.trash.movedToTrash")}</TableHead>
              <TableHead style={{ width: WIDTHS.days }}>{t("documents.trash.daysLeft")}</TableHead>
              <TableHead style={{ width: WIDTHS.actions }} />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!data ? <LoadingRows people={people} /> : rows.map((row) => {
              const { document } = row;
              const isPicked = picked.has(document.id);
              return (
                <TableRow
                  key={document.id}
                  data-row={document.id}
                  data-state={isPicked ? "selected" : undefined}
                  className={cn("group/row h-12", isPicked && "bg-accent-subtle")}
                >
                  <TableCell className="w-10" {...stickyColumn("check")}>
                    <Checkbox
                      aria-label={t("documents.table.select", { name: document.name })}
                      checked={isPicked}
                      onCheckedChange={() => toggle(document.id)}
                    />
                  </TableCell>
                  <TableCell {...stickyColumn("name")}>
                    <div className="flex min-w-0 items-center gap-3">
                      <FileTypeTile mimeType={document.mimeType} name={document.name} />
                      <DocumentName name={document.name} className="group-hover/row:before:bg-transparent group-hover/row:before:shadow-none" />
                    </div>
                  </TableCell>
                  {people && (
                    <TableCell>
                      {row.personId ? (
                        <PersonCell id={row.personId} name={row.personName} avatarUrl={row.personAvatarUrl} />
                      ) : (
                        <span className="text-tertiary">{t("documents.trash.deletedProfile")}</span>
                      )}
                    </TableCell>
                  )}
                  <TableCell className="text-secondary">
                    {row.folderName ? (
                      <span className="flex min-w-0 items-center gap-1.5">
                        <FolderGlyph folder={{ icon: row.folderIcon, color: null }} className="size-3.5 flex-none text-tertiary" />
                        <span className="truncate">{row.folderName}</span>
                      </span>
                    ) : (
                      <span className="text-tertiary">—</span>
                    )}
                  </TableCell>
                  <TableCell className="tabular-nums text-tertiary">{dates.date(document.deletedAt ?? document.createdAt)}</TableCell>
                  <TableCell className="tabular-nums text-primary">{t("documents.trash.days", { count: row.daysLeft })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {goesBack(row) ? (
                        <Button type="button" variant="link" size="sm" className={ON_HOVER} loading={restore.isPending && restore.variables === row} onClick={() => restore.mutate(row)}>
                          {tCommon("actions.restore")}
                        </Button>
                      ) : row.personId === null && canPurge(document) ? (
                        <a
                          href={documentService.getPersonalDocumentDownloadUrl(document.id)}
                          download
                          aria-label={tCommon("actions.download")}
                          title={tCommon("actions.download")}
                          className={cn("inline-flex size-8 items-center justify-center rounded-control text-secondary hover:bg-mist", ON_HOVER)}
                        >
                          <Icon icon={Download01Icon} size="sm" />
                        </a>
                      ) : null}
                      {canPurge(document) && (
                        <RowActionsMenu label={t("documents.table.actions")}>
                          <RowActionDestructive
                            icon={<Icon icon={Delete02Icon} size="sm" />}
                            onClick={() => { purge.reset(); setDeleting(row); }}
                          >
                            {t("documents.trash.deleteForever")}
                          </RowActionDestructive>
                        </RowActionsMenu>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </DataTable>
      )}

      <PurgeDocumentModal
        isOpen={deletingMany}
        many={chosen.length}
        isLoading={batchBusy}
        errorMessage={batchError}
        onRequestCloseAction={() => { setDeletingMany(false); setBatchError(null); }}
        onConfirmAction={() => void batch("purge", chosen)}
      />
      <PurgeDocumentModal
        isOpen={deleting !== null}
        isLoading={purge.isPending}
        documentName={deleting?.document.name}
        errorMessage={messageOf(purge.error)}
        onRequestCloseAction={() => { purge.reset(); setDeleting(null); }}
        onConfirmAction={() => deleting && purge.mutate(deleting)}
      />
    </div>
  );
}

function LoadingRows({ people }: { people: boolean }) {
  const bar = (width: string) => <TableCell><Skeleton className={cn("h-2.5", width)} /></TableCell>;
  return Array.from({ length: 6 }, (_, i) => (
    <TableRow key={i} className="h-12 hover:bg-transparent" aria-hidden>
      <TableCell><Skeleton className="size-4 rounded-glyph" /></TableCell>
      <TableCell>
        <span className="flex items-center gap-3">
          <Skeleton className="size-7 rounded-control" />
          <Skeleton className="h-2.5 w-44" />
        </span>
      </TableCell>
      {people && bar("w-30")}
      {bar("w-20")}
      {bar("w-14")}
      {bar("w-13")}
      <TableCell />
    </TableRow>
  ));
}
