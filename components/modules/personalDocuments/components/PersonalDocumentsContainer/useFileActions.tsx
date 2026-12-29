"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { DocumentDTO, DocumentFolderDTO, DocumentVisibility } from "@/api/modules/documents/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useAskAboutSelection } from "@/components/modules/assistant";
import { batchDocumentsAction } from "@/components/modules/personalDocuments/actions/document/batchDocumentsAction";
import { changeDocumentVisibilityAction } from "@/components/modules/personalDocuments/actions/document/changeDocumentVisibilityAction";
import { restoreDocumentAction } from "@/components/modules/personalDocuments/actions/document/trashActions";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";
import { showActionError, showError, showSuccess } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { showUndoToast } from "@/lib/feedback/undoToast";

type Params = {
  userId: string;
  /** The files listed now: only these can be picked. */
  documents: DocumentDTO[];
  ownerFirstName: string | null;
  deleteDocument: (documentId: string) => Promise<unknown>;
};

/** What is done to listed files at once, with no window: one row's or the picked rows', each with its toast and Undo. */
export const useFileActions = ({ userId, documents, ownerFirstName, deleteDocument }: Params) => {
  const t = useTranslations("organization");
  const refresh = useRefreshDocuments();

  /** Delete moves to the trash and can be undone: no dialog asking first, but a toast with Undo. */
  const deleteWithUndo = async (document: DocumentDTO) => {
    try {
      await deleteDocument(document.id);
    } catch (error) {
      showError(error);
      return;
    }
    showUndoToast({
      // One line: the name is cut, "moved to trash" stays whole.
      message: (
        <span className="flex min-w-0 whitespace-pre">
          {t.rich("documents.table.movedToTrash", {
            name: document.name,
            cut: (chunks) => <span className="min-w-0 truncate">{chunks}</span>,
          })}
        </span>
      ),
      onUndo: async () => {
        const result = await restoreDocumentAction({ userId, documentId: document.id });
        unwrapAction(result);
        refresh.filesAndTasks(userId);
      },
    });
  };

  // Bulk selection: the rows picked in the open folder; cleared when the folder or the filter changes.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const visibleIds = useMemo(() => documents.map((d) => d.id), [documents]);
  const selectedIds = useMemo(() => [...selected].filter((id) => visibleIds.includes(id)), [selected, visibleIds]);
  const askAboutSelected = useAskAboutSelection("documents", selectedIds.length);
  const clearSelection = React.useCallback(() => setSelected(new Set()), []);
  const toggleSelected = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAllSelected = () =>
    setSelected((prev) => (visibleIds.every((id) => prev.has(id)) ? new Set() : new Set(visibleIds)));

  const runBatch = async (operation: "delete" | "star" | "move", extra?: { folderId?: string | null }) => {
    const ids = selectedIds;
    const result = await batchDocumentsAction({ operation, ids, targetUserId: userId, starred: true, ...extra });
    if (result.status === ActionStatus.ERROR) {
      showActionError(result);
      return false;
    }
    if (operation === "delete") refresh.filesAndTasks(userId);
    else refresh.lists(userId);
    return ids;
  };

  const batchDelete = async () => {
    const ids = await runBatch("delete");
    if (!ids) return;
    clearSelection();
    showUndoToast({
      message: t("documents.table.movedManyToTrash", { count: ids.length }),
      onUndo: async () => {
        const result = await batchDocumentsAction({ operation: "restore", ids });
        unwrapAction(result);
        refresh.filesAndTasks(userId);
      },
    });
  };

  /** Rows dropped on a folder tile: Move to… without the dialog, and Undo puts each file back where it was. */
  const moveByDrag = async (folder: DocumentFolderDTO, ids: string[]) => {
    const from = new Map(documents.map((d) => [d.id, d.folderId ?? null] as const));
    const moving = ids.filter((id) => from.has(id) && from.get(id) !== folder.id);
    if (moving.length === 0) return;
    const result = await batchDocumentsAction({ operation: "move", ids: moving, targetUserId: userId, folderId: folder.id });
    if (result.status === ActionStatus.ERROR) {
      showActionError(result);
      return;
    }
    clearSelection();
    refresh.lists(userId);
    showUndoToast({
      message: t("documents.table.movedTo", { folder: folder.name }),
      onUndo: async () => {
        const back = new Map<string | null, string[]>();
        moving.forEach((id) => back.set(from.get(id) ?? null, [...(back.get(from.get(id) ?? null) ?? []), id]));
        for (const [folderId, group] of back) {
          const undone = await batchDocumentsAction({ operation: "move", ids: group, targetUserId: userId, folderId });
          unwrapAction(undone);
        }
        refresh.lists(userId);
      },
    });
  };

  const zipUrl = `/api/documents/batch/zip?${new URLSearchParams(selectedIds.map((id) => ["ids", id])).toString()}`;

  const changeVisibility = async (document: DocumentDTO, visibility: DocumentVisibility) => {
    if (visibility === document.visibility) return;
    const result = await changeDocumentVisibilityAction({ documentId: document.id, visibility });
    if (result.status === ActionStatus.ERROR) {
      showActionError(result);
      return;
    }
    // The change says itself — "Visible to Reza" / "Hidden from Reza".
    showSuccess(
      ownerFirstName
        ? visibility === "HR_ONLY" ? t("documents.table.hiddenFrom", { name: ownerFirstName }) : t("documents.table.visibleTo", { name: ownerFirstName })
        : visibility === "HR_ONLY" ? t("documents.table.hidden") : t("documents.table.visible"),
    );
    refresh.files(userId);
  };

  return {
    selected, setSelected, visibleIds, selectedIds, askAboutSelected, clearSelection, toggleSelected, toggleAllSelected,
    deleteWithUndo, runBatch, batchDelete, moveByDrag, zipUrl, changeVisibility,
  };
};
