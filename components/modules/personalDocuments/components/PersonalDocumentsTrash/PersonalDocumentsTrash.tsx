"use client";

import { showSuccess } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { Checkbox } from "@/components/desact/checkbox";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { useAskAboutSelection } from "@/components/modules/assistant";
import { cn } from "@/lib/cn";
import { batchDocumentsAction } from "@/components/modules/personalDocuments/actions/document/batchDocumentsAction";
import { FC, useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowTurnBackwardIcon, Delete02Icon, Folder01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError } from "@/components/clients/exceptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import {
  purgeDocumentAction,
  restoreDocumentAction,
} from "@/components/modules/personalDocuments/actions/document/trashActions";
import { useRefreshDocuments } from "../../hooks/useRefreshDocuments";
import { DOCUMENTS_TRASH_QK } from "@/components/modules/personalDocuments/hooks/document/documentTrashQueryKey";
import { useShortDates } from "@/lib/date";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { DocumentName, FileTypeTile } from "@/components/modules/documents/components/DocumentPieces";
import {
  PurgeDocumentModal,
} from "@/components/modules/personalDocuments/components/modals/PurgeDocumentModal";
import { NodRing } from "@/components/desact/nod";
import { FormError } from "@/components/feedback/FormError";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";

const trashKey = (userId: string) => [DOCUMENTS_TRASH_QK, userId];

/** The person's trashed documents; the container asks only to know whether there are any. */
export const useDocumentTrash = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DocumentDTO[]>({
    queryKey: trashKey(userId),
    queryFn: () => internalApiClient.get<DocumentDTO[]>(`/documents/users/${userId}/trash`),
    enabled,
  });
};

const messageOf = (error: unknown): string | null =>
  error instanceof Error ? error.message : null;

/**
 * Deleted documents are kept — the stored file included — until someone purges them here or the retention period ends.
 * That is what makes "Delete" recoverable and why purging is a separate, confirmed action.
 */
export const PersonalDocumentsTrash: FC<{
  userId: string;
  /** The toolbar's search — the trash is searched like a folder. */
  search?: string;
  /** Which of these files are the reader's to put back, and to erase. */
  canRestore: (document: DocumentDTO) => boolean;
  canPurge: (document: DocumentDTO) => boolean;
  /** "Documents › Trash", drawn here so the count can sit beside it. */
  trail?: React.ReactNode;
  /** Folder names by id, for "Was in". */
  folderNames?: Map<string, string>;
}> = ({ userId, search = "", canRestore, canPurge, trail, folderNames }) => {
  const t = useTranslations("organization");
  const shortDates = useShortDates();
  const tCommon = useTranslations("common");

  const { data, isLoading, error } = useDocumentTrash(userId);

  const refreshDocuments = useRefreshDocuments();
  const refresh = () => refreshDocuments.filesAndTasks(userId);

  const restore = useMutation({
    mutationFn: async ({ id }: DocumentDTO) => {
      const result = await restoreDocumentAction({ userId, documentId: id });
      unwrapAction(result);
      return result;
    },
    onSuccess: (_, { name }) => {
      showSuccess(t("documents.trash.restored", { name }));
      refresh();
    },
  });

  const purge = useMutation({
    mutationFn: async ({ id }: DocumentDTO) => {
      const result = await purgeDocumentAction({ userId, documentId: id });
      unwrapAction(result);
      return result;
    },
    onSuccess: (_, { name }) => {
      showSuccess(tCommon("deletedToast", { name }));
      refresh();
    },
  });

  // Purging is irreversible, so it is confirmed — and its failure belongs in the dialog that asked,
  // not in a line above a list the reader has already left.
  const [pendingPurge, setPendingPurge] = useState<DocumentDTO | null>(null);

  // Bulk selection in the trash: restore or erase several at once.
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const askAboutPicked = useAskAboutSelection("documents", picked.size);
  const [purgeMany, setPurgeMany] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const clearPicked = useCallback(() => setPicked(new Set()), []);
  const togglePicked = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  // Only the rows on screen, which is what the bar and the dialog count: a pick the search has hidden stays out.
  const batch = async (operation: "restore" | "purge", documents: DocumentDTO[]) => {
    setBatchBusy(true);
    const result = await batchDocumentsAction({ operation, ids: documents.map((d) => d.id) }).finally(() => setBatchBusy(false));
    if (result.status === ActionStatus.ERROR) {
      setBatchError(result.errorMessage ?? t("documents.table.batchFailed"));
      return false;
    }
    setBatchError(null);
    clearPicked();
    const [only] = documents.length === 1 ? documents : [];
    const back = operation === "restore";
    if (only) showSuccess(back ? t("documents.trash.restored", { name: only.name }) : tCommon("deletedToast", { name: only.name }));
    else showSuccess(t(back ? "documents.trash.manyRestored" : "documents.trash.manyDeleted", { count: documents.length }));
    refresh();
    return true;
  };

  const actionError = messageOf(restore.error);
  const isBusy = restore.isPending || purge.isPending;

  if (isLoading) {
    return <div className="flex justify-center py-6"><NodRing size="md" /></div>;
  }

  // Only a 403 is a refusal; an outage or a timeout gets the sentence its code carries, not "no access".
  if (error instanceof ForbiddenError) {
    return <AccessDenied compact/>;
  }

  if (error) {
    return <ErrorState error={error} title={t("documents.trash.unavailable")} compact/>;
  }

  const all = data ?? [];
  const query = search.trim().toLowerCase();
  const rows = query ? all.filter((r) => r.name.toLowerCase().includes(query)) : all;

  if (all.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {trail}
        <EmptyState scene="trash" title={t("documents.trash.emptyTitle")} description={t("documents.trash.emptyDescription")} />
      </div>
    );
  }

  const pickedRows = rows.filter((r) => picked.has(r.id));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          {trail}
          <span className="text-body text-tertiary">{t("documents.folderCard.files", { count: all.length })}</span>
        </div>
        <p className="text-body text-tertiary">{t("documents.trash.hint")}</p>
      </div>
      {pickedRows.length > 0 && (
        <SelectionBar
          count={pickedRows.length}
          onClear={clearPicked}
          onAskNoddo={askAboutPicked}
          actions={[
            ...(pickedRows.every(canRestore)
              ? [{ key: "restore", label: tCommon("actions.restore"), icon: ArrowTurnBackwardIcon, onClick: () => void batch("restore", pickedRows) }]
              : []),
            ...(pickedRows.every(canPurge)
              ? [{
                key: "purge", label: t("documents.trash.deleteForever"), icon: Delete02Icon, danger: true,
                onClick: () => { setBatchError(null); setPurgeMany(true); },
              }]
              : []),
          ]}
        />
      )}
      {actionError && <FormError message={actionError} />}
      {batchError && !purgeMany && <FormError message={batchError} />}

      {rows.length === 0 ? (
        <NoResults title={t("documents.container.noResultsTitle", { query: search.trim() })} hint={t("documents.container.noResultsHint")} />
      ) : (
      <DataTable checkbox fixedWidths={[192, 160, 144]}>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10" {...stickyColumn("check")}>
              <Checkbox
                aria-label={t("documents.table.selectAll")}
                checked={rows.every((r) => picked.has(r.id)) ? true : rows.some((r) => picked.has(r.id)) ? "indeterminate" : false}
                onCheckedChange={() => setPicked(rows.every((r) => picked.has(r.id)) ? new Set() : new Set(rows.map((r) => r.id)))}
              />
            </TableHead>
            <TableHead {...stickyColumn("name")}>{tCommon("fields.name")}</TableHead>
            <TableHead className="w-48">{t("documents.trash.wasIn")}</TableHead>
            <TableHead className="w-40">{t("documents.trash.movedToTrash")}</TableHead>
            <TableHead className="w-36" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((document) => {
            const folder = document.folderId ? folderNames?.get(document.folderId) : undefined;
            return (
              <TableRow
                key={document.id}
                data-row={document.id}
                data-state={picked.has(document.id) ? "selected" : undefined}
                className={cn("group/row h-12", picked.has(document.id) && "bg-accent-subtle")}
              >
                <TableCell className="w-10" {...stickyColumn("check")}>
                  <Checkbox
                    aria-label={t("documents.table.select", { name: document.name })}
                    checked={picked.has(document.id)}
                    onCheckedChange={() => togglePicked(document.id)}
                  />
                </TableCell>
                <TableCell {...stickyColumn("name")}>
                  <div className="flex min-w-0 items-center gap-3">
                    <FileTypeTile mimeType={document.mimeType} name={document.name} />
                    <DocumentName name={document.name} className="group-hover/row:before:bg-transparent group-hover/row:before:shadow-none" />
                  </div>
                </TableCell>
                <TableCell className="text-secondary">
                  {folder ? (
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <Icon icon={Folder01Icon} size="sm" className="text-tertiary" />
                      <span className="truncate">{folder}</span>
                    </span>
                  ) : (
                    <span className="text-tertiary">—</span>
                  )}
                </TableCell>
                <TableCell className="tabular-nums text-tertiary">
                  {/* "30 Nov" — the year only for another year. */}
                  {shortDates.date(document.deletedAt ?? document.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  {/* Restore on hover, and always to the keyboard; Delete in ⋯, confirmed. */}
                  <div className="flex items-center justify-end gap-1">
                    {canRestore(document) && (
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="opacity-0 focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100"
                        disabled={isBusy}
                        onClick={() => restore.mutate(document)}
                      >
                        {tCommon("actions.restore")}
                      </Button>
                    )}
                    {canPurge(document) && (
                      <RowActionsMenu label={t("documents.table.actions")}>
                        <RowActionDestructive
                          icon={<Icon icon={Delete02Icon} size="sm" />}
                          onClick={() => {
                            purge.reset();
                            setPendingPurge(document);
                          }}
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

      {/* Erasing is irreversible: a selection is confirmed like a single file. */}
      <PurgeDocumentModal
        isOpen={purgeMany}
        many
        isLoading={batchBusy}
        errorMessage={batchError}
        documentName={t("documents.moveDocument.nDocuments", { count: pickedRows.length })}
        onRequestCloseAction={() => {
          setPurgeMany(false);
          setBatchError(null);
        }}
        onConfirmAction={() => {
          void batch("purge", pickedRows).then((ok) => ok && setPurgeMany(false));
        }}
      />

      <PurgeDocumentModal
        isOpen={pendingPurge !== null}
        isLoading={purge.isPending}
        documentName={pendingPurge?.name}
        errorMessage={messageOf(purge.error)}
        onRequestCloseAction={() => {
          purge.reset();
          setPendingPurge(null);
        }}
        onConfirmAction={() => {
          if (!pendingPurge) return;
          purge.mutate(pendingPurge, { onSuccess: () => setPendingPurge(null) });
        }}
      />
    </div>
  );
};
