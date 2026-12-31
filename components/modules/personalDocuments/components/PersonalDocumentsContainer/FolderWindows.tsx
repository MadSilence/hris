"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { DocumentFolderDTO } from "@/api/modules/documents/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { updateFolderLookAction } from "../../actions/documentsFolder/updateFolderLookAction";
import type { usePersonalDocuments } from "../../hooks/document/usePersonalDocuments";
import { useDocumentsFolderDeleteImpact } from "../../hooks/documentsFolder/useDocumentsFolderDeleteImpact";
import { useRefreshDocuments } from "../../hooks/useRefreshDocuments";
import { DeleteDocumentsFolderModal } from "../modals/DeleteDocumentsFolderModal";
import { FolderLookDialog } from "../modals/FolderLookDialog";
import { RenameDocumentsFolderModal } from "../modals/RenameDocumentsFolderModal";
import { messageOf, runAndClose } from "./windowActions";

export type FolderWindow = { kind: "create" } | { kind: "rename" | "delete" | "look"; folder: DocumentFolderDTO };

type FolderWindowsProps = {
  userId: string;
  docs: ReturnType<typeof usePersonalDocuments>;
  isOwnSpace: boolean;
  ownerName: string;
  open: FolderWindow | null;
  onClose: () => void;
};

/** The windows a folder opens, one at a time. */
export const FolderWindows: React.FC<FolderWindowsProps> = ({ userId, docs, isOwnSpace, ownerName, open, onClose }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const refresh = useRefreshDocuments();
  const folderIn = (kind: FolderWindow["kind"]) => (open && open.kind !== "create" && open.kind === kind ? open.folder : null);
  const renaming = folderIn("rename");
  const deleting = folderIn("delete");
  const looking = folderIn("look");
  // Counted when the window opens, not carried along with the listing: a folder that was empty two
  // minutes ago is not a promise about now.
  const folderImpact = useDocumentsFolderDeleteImpact(userId, deleting?.id ?? null);

  return (
    <>
      {open?.kind === "create" && (
        <FolderLookDialog
          mode="create"
          userId={userId}
          subtitle={isOwnSpace
            ? t("documents.createFolder.inOwn")
            : t("documents.createFolder.inPerson", { name: ownerName || t("documents.root") })}
          onCreateAction={async (name, look) => {
            try {
              const made = (await docs.createFolder(name)) as { data?: { id?: string } } | undefined;
              const id = made?.data?.id;
              if (id && (look.icon || look.color)) {
                const r = await updateFolderLookAction({ userId, folderId: id, icon: look.icon, color: look.color });
                if (r.status !== ActionStatus.SUCCESS) return r.errorMessage ?? null;
              }
              docs.resetCreateFolder();
              refresh.folders(userId);
              return null;
            } catch (e) {
              return messageOf(e) ?? messageOf(docs.createFolderError) ?? "";
            }
          }}
          onCloseAction={() => {
            onClose();
            docs.resetCreateFolder();
          }}
          onSavedAction={onClose}
        />
      )}

      <RenameDocumentsFolderModal
        isOpen={!!renaming}
        isLoading={docs.isRenamingFolder}
        folderName={renaming?.name}
        errorMessage={messageOf(docs.renameFolderError)}
        onCancelAction={() => {
          onClose();
          docs.resetRenameFolder();
        }}
        onConfirmAction={({ name }) => {
          if (!renaming) return;

          void runAndClose(docs.renameFolder(renaming.id, name), () => {
            onClose();
            docs.resetRenameFolder();
          });
        }}
      />

      <DeleteDocumentsFolderModal
        isOpen={!!deleting}
        isLoading={docs.isDeletingFolder}
        folderName={deleting?.name}
        impact={folderImpact.data ?? null}
        isImpactLoading={folderImpact.isLoading}
        isImpactError={folderImpact.isError}
        errorMessage={messageOf(docs.deleteFolderError)}
        onRequestCloseAction={() => {
          onClose();
          docs.resetDeleteFolder();
        }}
        onConfirmAction={(strategy) => {
          if (!deleting) return;

          void runAndClose(docs.deleteFolder(deleting.id, strategy), () => {
            showSuccess(tCommon("deletedToast", { name: deleting.name }));
            onClose();
            docs.resetDeleteFolder();
          });
        }}
      />

      {looking && (
        <FolderLookDialog
          userId={userId}
          folder={looking}
          onCloseAction={onClose}
          onSavedAction={() => {
            onClose();
            refresh.folders(userId);
          }}
        />
      )}
    </>
  );
};
