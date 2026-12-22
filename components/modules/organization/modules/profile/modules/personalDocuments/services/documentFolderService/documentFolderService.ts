import { internalApiClient } from "@/components/clients/apiClient";
import type { DocumentFolderContentDTO } from "@/api/modules/documents/dto";

export class DocumentFolderService {
  public async getFolderContent(
    userId: string,
    folderId: string
  ): Promise<DocumentFolderContentDTO> {
    return internalApiClient.get<DocumentFolderContentDTO>(
      `/documents/users/${userId}/folders/${folderId}/content`,
    );
  }

  /** Every document of the person, the root's folders beside them (the tab's views, documents-tab). */
  public async getRootDocuments(userId: string): Promise<DocumentFolderContentDTO> {
    return internalApiClient.get<DocumentFolderContentDTO>(
      `/documents/users/${userId}/folders/root?all=true`,
    );
  }
}

export const documentFolderService = new DocumentFolderService();
