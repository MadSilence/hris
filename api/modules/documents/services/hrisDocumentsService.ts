import { hrisApiDocumentsClient, type DocumentBatchOperation } from "@/api/modules/documents/clients/hrisApiDocumentsClient";
import {
  CreateDocumentFolderRequest,
  DocumentDTO,
  DocumentTrashDTO,
  DocumentVisibility,
  DocumentFolderDeleteImpactDTO,
  DocumentFolderDeleteStrategy,
  DocumentFolderContentDTO,
  DocumentCategoryDTO,
  DocumentCategoryDeleteImpactDTO,
  DocumentCategoryStarterDTO,
  DeleteDocumentCategoryRequest,
  MoveDocumentRequest,
  RenameDocumentFolderRequest,
  RenameDocumentRequest,
  SaveDocumentCategoryRequest,
  UpdateDocumentCategoryRequest,
  UploadDocumentArgs,
} from "@/api/modules/documents/dto";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";

export class HrisDocumentsService {
  public async getRootDocuments(userId: string, all = false): Promise<DocumentFolderContentDTO> {
    return hrisApiDocumentsClient.getRootDocuments(userId, all);
  }

  public async updateFolderLook(userId: string, folderId: string, body: { icon: string | null; color: string | null }) {
    return hrisApiDocumentsClient.updateFolderLook(userId, folderId, body);
  }

  public async getFolderContent(
    userId: string,
    folderId: string
  ): Promise<DocumentFolderContentDTO> {
    return hrisApiDocumentsClient.getFolderContent(userId, folderId);
  }

  public async createFolder(
    userId: string,
    body: CreateDocumentFolderRequest
  ): Promise<CreateResponse> {
    return hrisApiDocumentsClient.createFolder(userId, body);
  }

  public async renameFolder(
    userId: string,
    folderId: string,
    body: RenameDocumentFolderRequest
  ): Promise<UpdateResponse> {
    return hrisApiDocumentsClient.renameFolder(userId, folderId, body);
  }

  public async getFolderDeleteImpact(
    userId: string,
    folderId: string
  ): Promise<DocumentFolderDeleteImpactDTO> {
    return hrisApiDocumentsClient.getFolderDeleteImpact(userId, folderId);
  }

  public async deleteFolder(
    userId: string,
    folderId: string,
    strategy: DocumentFolderDeleteStrategy
  ): Promise<void> {
    return hrisApiDocumentsClient.deleteFolder(userId, folderId, strategy);
  }

  public async starDocument(documentId: string): Promise<void> {
    return hrisApiDocumentsClient.starDocument(documentId);
  }

  public async unstarDocument(documentId: string): Promise<void> {
    return hrisApiDocumentsClient.unstarDocument(documentId);
  }

  public async deleteDocument(documentId: string): Promise<void> {
    return hrisApiDocumentsClient.deleteDocument(documentId);
  }

  public async moveDocument(
    documentId: string,
    body: MoveDocumentRequest
  ): Promise<void> {
    return hrisApiDocumentsClient.moveDocument(documentId, body);
  }

  public async renameDocument(
    documentId: string,
    body: RenameDocumentRequest
  ): Promise<void> {
    return hrisApiDocumentsClient.renameDocument(documentId, body);
  }

  public async changeVisibility(documentId: string, visibility: DocumentVisibility): Promise<void> {
    return hrisApiDocumentsClient.changeVisibility(documentId, visibility);
  }

  public async listTrash(userId: string): Promise<DocumentTrashDTO> {
    return hrisApiDocumentsClient.listTrash(userId);
  }

  public async restoreDocument(documentId: string): Promise<void> {
    return hrisApiDocumentsClient.restoreDocument(documentId);
  }

  public async purgeDocument(documentId: string): Promise<void> {
    return hrisApiDocumentsClient.purgeDocument(documentId);
  }

  public async getCategories(): Promise<DocumentCategoryDTO[]> {
    return hrisApiDocumentsClient.getCategories();
  }

  public async getCategoryStarters(): Promise<DocumentCategoryStarterDTO[]> {
    return hrisApiDocumentsClient.getCategoryStarters();
  }

  public async addCategoryStarters(keys: string[]): Promise<void> {
    return hrisApiDocumentsClient.addCategoryStarters(keys);
  }

  public async createCategory(body: SaveDocumentCategoryRequest): Promise<CreateResponse> {
    return hrisApiDocumentsClient.createCategory(body);
  }

  public async updateCategory(
    id: string,
    body: UpdateDocumentCategoryRequest
  ): Promise<UpdateResponse> {
    return hrisApiDocumentsClient.updateCategory(id, body);
  }

  public async getCategoryDeleteImpact(id: string): Promise<DocumentCategoryDeleteImpactDTO> {
    return hrisApiDocumentsClient.getCategoryDeleteImpact(id);
  }

  public async deleteCategory(id: string, body?: DeleteDocumentCategoryRequest): Promise<void> {
    return hrisApiDocumentsClient.deleteCategory(id, body);
  }

  public async batch(
    operation: DocumentBatchOperation,
    body: { ids: string[]; folderId?: string | null; targetUserId?: string; starred?: boolean },
  ): Promise<void> {
    return hrisApiDocumentsClient.batch(operation, body);
  }

  public async downloadZip(ids: string[]): Promise<Response> {
    return hrisApiDocumentsClient.downloadZip(ids);
  }

  public async downloadDocument(documentId: string): Promise<Response> {
    return hrisApiDocumentsClient.downloadDocument(documentId);
  }

  public async uploadDocument(
    userId: string,
    payload: UploadDocumentArgs
  ): Promise<DocumentDTO> {
    return hrisApiDocumentsClient.uploadDocument(userId, payload);
  }
}

export const hrisDocumentsService = new HrisDocumentsService();
