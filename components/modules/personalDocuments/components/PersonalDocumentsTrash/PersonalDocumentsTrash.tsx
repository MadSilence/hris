"use client";

import type { FC, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

import type { DocumentDTO, DocumentTrashDTO } from "@/api/modules/documents/dto";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { DOCUMENTS_TRASH_QK } from "@/components/modules/personalDocuments/hooks/document/documentTrashQueryKey";
import { useRefreshDocuments } from "../../hooks/useRefreshDocuments";
import { DocumentTrash } from "./DocumentTrash";

/** The person's trashed documents; the container asks only to know whether there are any. */
export const useDocumentTrash = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DocumentTrashDTO>({
    queryKey: [DOCUMENTS_TRASH_QK, userId],
    queryFn: () => internalApiClient.get<DocumentTrashDTO>(`/documents/users/${userId}/trash`),
    enabled,
  });
};

/** One person's trash, on their profile. */
export const PersonalDocumentsTrash: FC<{
  userId: string;
  /** The toolbar's search — the trash is searched like a folder. */
  search?: string;
  /** Which of these files are the reader's to put back, and to erase. */
  canRestore: (document: DocumentDTO) => boolean;
  canPurge: (document: DocumentDTO) => boolean;
  /** "Documents › Trash", drawn here so the count can sit beside it. */
  trail?: ReactNode;
  onBackAction: () => void;
}> = ({ userId, onBackAction, ...rest }) => {
  const trash = useDocumentTrash(userId);
  const refresh = useRefreshDocuments();
  return (
    <DocumentTrash
      trash={trash}
      onChangedAction={() => refresh.filesAndTasks(userId)}
      onBackAction={onBackAction}
      {...rest}
    />
  );
};
