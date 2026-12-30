"use client";

import * as React from "react";
import type { DocumentCategoryDTO, DocumentDTO } from "@/api/modules/documents/dto";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { useIsDemo } from "@/components/modules/demo";
import { EditExpiryDialog } from "@/components/modules/documents/components/ExpiryPieces";
import { RequestDocumentsDialog } from "@/components/modules/documents/components/RequestDocumentsDialog";
import { RequestDocumentsWindow } from "@/components/modules/documents/components/RequestDocumentsWindow";
import { SendForSignatureDialog, stepsFrom } from "@/components/modules/signing/components/SendForSignatureDialog";
import { CancelSigningButton, SigningPanel } from "@/components/modules/signing/components/SigningPanel";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { showError } from "@/lib/errors/errorToast";
import type { User } from "@/models/user/User";
import type { usePersonalDocuments } from "../../hooks/document/usePersonalDocuments";
import { useRefreshDocuments } from "../../hooks/useRefreshDocuments";
import { documentService } from "../../services/documentService/documentService";
import { MoveDocumentModal } from "../modals/MoveDocumentModal";
import { PreviewDocumentModal } from "../modals/PreviewDocumentModal";
import { RenameDocumentModal } from "../modals/RenameDocumentModal";
import { messageOf, runAndClose } from "./windowActions";

export type FileWindow =
  | { kind: "preview" | "move" | "rename" | "expiry" | "signing" | "requestNew"; document: DocumentDTO }
  /** `again` is the signing whose title and signers the window starts with. */
  | { kind: "send"; document: DocumentDTO; again: EnvelopeDTO | null }
  | { kind: "requestAny" };

type FileWindowsProps = {
  userId: string;
  owner: User | undefined;
  ownerName: string;
  ownerFirstName: string | null;
  docs: ReturnType<typeof usePersonalDocuments>;
  signingByDocument: Map<string, EnvelopeDTO>;
  folderOptions: React.ComponentProps<typeof MoveDocumentModal>["folders"];
  categories: DocumentCategoryDTO[] | undefined;
  isOwnSpace: boolean;
  asksOwner: boolean;
  showVisibility: boolean;
  canChange: (document: DocumentDTO) => boolean;
  onNewFolder?: () => void;
  onTrash: (document: DocumentDTO) => void;
  open: FileWindow | null;
  onOpen: (next: FileWindow) => void;
  onClose: () => void;
};

/** The windows one file opens, one at a time: from the preview or a signing the next one takes its place. */
export const FileWindows: React.FC<FileWindowsProps> = ({
  userId,
  owner,
  ownerName,
  ownerFirstName,
  docs,
  signingByDocument,
  folderOptions,
  categories,
  isOwnSpace,
  asksOwner,
  showVisibility,
  canChange,
  onNewFolder,
  onTrash,
  open,
  onOpen,
  onClose,
}) => {
  const isDemo = useIsDemo();
  const refresh = useRefreshDocuments();
  const invalidateSigning = useInvalidateSigning();
  const fileIn = (kind: FileWindow["kind"]) => (open && open.kind !== "requestAny" && open.kind === kind ? open.document : null);
  const moving = fileIn("move");
  const renaming = fileIn("rename");
  const dating = fileIn("expiry");
  const asking = fileIn("requestNew");
  const signingOf = fileIn("signing");
  const previewed = fileIn("preview");
  const sending = open?.kind === "send" ? open : null;

  const categoryOf = (id: string | null | undefined) => (id ? categories?.find((c) => c.id === id) ?? null : null);
  // The signed copy's card at the foot of a completed signing, and opening it.
  const signedCopyOf = (envelope: EnvelopeDTO) => {
    const copy = envelope.signedDocumentId ? docs.documents.find((d) => d.id === envelope.signedDocumentId) : undefined;
    return copy ? { name: copy.name, folderName: copy.folderId ? docs.folderNames.get(copy.folderId) ?? null : null } : null;
  };
  const openSigned = (documentId: string) => {
    const copy = docs.documents.find((d) => d.id === documentId);
    if (copy) onOpen({ kind: "preview", document: copy });
  };

  return (
    <>
      <MoveDocumentModal
        isOpen={!!moving}
        isLoading={docs.isMovingDocument}
        documentName={moving?.name}
        folders={folderOptions}
        currentFolderId={moving?.folderId ?? undefined}
        errorMessage={messageOf(docs.moveDocumentError)}
        onNewFolderAction={onNewFolder}
        onCancelAction={() => {
          onClose();
          docs.resetMoveDocument();
        }}
        onConfirmAction={({ folderId }) => {
          if (!moving) return;

          void runAndClose(docs.moveDocument(moving.id, folderId ?? null), () => {
            onClose();
            docs.resetMoveDocument();
          });
        }}
      />

      <RenameDocumentModal
        isOpen={!!renaming}
        isLoading={docs.isRenamingDocument}
        documentName={renaming?.name}
        errorMessage={messageOf(docs.renameDocumentError)}
        onCancelAction={() => {
          onClose();
          docs.resetRenameDocument();
        }}
        onConfirmAction={(name) => {
          if (!renaming) return;

          void runAndClose(docs.renameDocument(renaming.id, name), () => {
            onClose();
            docs.resetRenameDocument();
          });
        }}
      />

      {dating && (
        <EditExpiryDialog
          document={dating}
          personName={ownerFirstName ?? ownerName}
          remindDaysBefore={categoryOf(dating.categoryId)?.remindDaysBefore ?? null}
          onCloseAction={onClose}
          onSavedAction={() => {
            onClose();
            refresh.lists(userId);
          }}
        />
      )}

      {asking ? (
        <RequestDocumentsDialog
          open
          person={{ id: userId, name: ownerName }}
          replacing={asking}
          onCloseAction={onClose}
          onSentAction={onClose}
        />
      ) : open?.kind === "requestAny" ? (
        <RequestDocumentsWindow
          person={{ id: userId, name: ownerName }}
          onCloseAction={onClose}
          onSentAction={onClose}
        />
      ) : null}

      {sending && (
        <SendForSignatureDialog
          open
          documentId={sending.document.id}
          fileName={sending.document.name}
          person={{ id: userId, name: ownerName }}
          manager={owner?.manager ?? null}
          demo={isDemo}
          initialSteps={sending.again ? stepsFrom(sending.again) : undefined}
          initialTitle={sending.again?.title}
          onCloseAction={onClose}
          onSentAction={() => {
            onClose();
            void invalidateSigning();
          }}
        />
      )}

      <Dialog open={!!signingOf} onOpenChange={(next) => !next && onClose()}>
        <DialogContent aria-describedby={undefined} size="sm">
          <DialogTitle className="sr-only">{signingOf?.name ?? ""}</DialogTitle>
          {signingOf && signingByDocument.get(signingOf.id) && (
            <SigningPanel
              envelope={signingByDocument.get(signingOf.id)!}
              canSend={asksOwner}
              managerId={owner?.manager?.id ?? null}
              signedCopy={signedCopyOf(signingByDocument.get(signingOf.id)!)}
              onOpenSignedAction={openSigned}
              onChangedAction={() => void invalidateSigning()}
              onSendAgainAction={() => {
                const again = signingByDocument.get(signingOf.id) ?? null;
                onOpen({ kind: "send", document: signingOf, again });
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* The preview: rename in place, star, Move to trash, and the signing panel in its right column. */}
      <PreviewDocumentModal
        isOpen={!!previewed}
        document={previewed}
        getDownloadUrl={documentService.getPersonalDocumentDownloadUrl}
        fetchDocument={documentService.fetchPersonalDocument}
        onCloseAction={onClose}
        showVisibility={showVisibility}
        personFirstName={isOwnSpace ? null : ownerFirstName}
        folderName={previewed?.folderId ? docs.folderNames.get(previewed.folderId) ?? null : null}
        footerAction={previewed && signingByDocument.get(previewed.id)?.status === "SENT" && asksOwner ? (
          <CancelSigningButton envelope={signingByDocument.get(previewed.id)!} onDoneAction={() => void invalidateSigning()} />
        ) : undefined}
        onRenameAction={previewed && canChange(previewed) && !previewed.signedAt && signingByDocument.get(previewed.id)?.status !== "SENT"
          ? async (name) => {
            try {
              await docs.renameDocument(previewed.id, name);
              onOpen({ kind: "preview", document: { ...previewed, name } });
              return true;
            } catch (e) {
              showError(e);
              return false;
            }
          }
          : undefined}
        onToggleStarAction={previewed ? () => {
          void docs.toggleStar(previewed);
          onOpen({ kind: "preview", document: { ...previewed, isStarred: !previewed.isStarred } });
        } : undefined}
        onTrashAction={previewed && canChange(previewed) ? () => {
          const doc = previewed;
          onClose();
          onTrash(doc);
        } : undefined}
        aside={previewed && signingByDocument.get(previewed.id) ? (
          <SigningPanel
            envelope={signingByDocument.get(previewed.id)!}
            canSend={asksOwner}
            cancelInFooter
            managerId={owner?.manager?.id ?? null}
            signedCopy={signedCopyOf(signingByDocument.get(previewed.id)!)}
            onOpenSignedAction={openSigned}
            onChangedAction={() => void invalidateSigning()}
            onSendAgainAction={() => {
              const again = signingByDocument.get(previewed.id) ?? null;
              const doc = previewed;
              onOpen({ kind: "send", document: doc, again });
            }}
          />
        ) : undefined}
      />
    </>
  );
};
