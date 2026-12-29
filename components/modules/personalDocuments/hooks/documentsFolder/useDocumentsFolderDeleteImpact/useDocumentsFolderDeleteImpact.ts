"use client";

import { useQuery } from "@tanstack/react-query";

import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { DocumentFolderDeleteImpactDTO } from "@/api/modules/documents/dto";

export const documentsFolderDeleteImpactKey = (userId: string, folderId: string) => [
  "DOCUMENTS_FOLDER_DELETE_IMPACT",
  userId,
  folderId,
];

/**
 * What deleting this folder would touch, asked only while a folder is up for deletion: a count that travelled with the
 * listing may be stale.
 */
export const useDocumentsFolderDeleteImpact = (userId: string, folderId: string | null) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<DocumentFolderDeleteImpactDTO>({
    queryKey: documentsFolderDeleteImpactKey(userId, folderId ?? "none"),
    enabled: Boolean(folderId),
    staleTime: 0,
    retry: 1,
    queryFn: () =>
      internalApiClient.get<DocumentFolderDeleteImpactDTO>(
        `/documents/users/${userId}/folders/${folderId}/delete-impact`
      ),
  });
};
