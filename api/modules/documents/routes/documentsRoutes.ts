import { streamBinary } from "@/api/utils/exportResponse";
import { hrisDocumentsService } from "@/api/modules/documents/services/hrisDocumentsService";

export class DocumentsRoutes {
  public async getRootDocuments(req: Request, userId: string) {
    const all = new URL(req.url).searchParams.get("all") === "true";
    const data = await hrisDocumentsService.getRootDocuments(userId, all);
    return Response.json(data);
  }

  public async getFolderContent(_req: Request, userId: string, folderId: string) {
    const data = await hrisDocumentsService.getFolderContent(userId, folderId);
    return Response.json(data);
  }

  public async getFolderDeleteImpact(_req: Request, userId: string, folderId: string) {
    const data = await hrisDocumentsService.getFolderDeleteImpact(userId, folderId);
    return Response.json(data);
  }

  public async getCategories() {
    const data = await hrisDocumentsService.getCategories();
    return Response.json(data);
  }

  public async getCategoryStarters() {
    const data = await hrisDocumentsService.getCategoryStarters();
    return Response.json(data);
  }

  /** What deleting a category touches, read by the dialog before it asks. */
  public async getCategoryDeleteImpact(id: string) {
    const data = await hrisDocumentsService.getCategoryDeleteImpact(id);
    return Response.json(data);
  }

  /** The selection as one zip; the ids ride the query, as a browser navigation sends them. */
  public async downloadZip(req: Request) {
    const ids = new URL(req.url).searchParams.getAll("ids");
    const backendResponse = await hrisDocumentsService.downloadZip(ids);
    return streamBinary(backendResponse, { fallbackName: "documents.zip" });
  }

  public async downloadDocument(_req: Request, documentId: string) {
    const backendResponse = await hrisDocumentsService.downloadDocument(documentId);
    return streamBinary(backendResponse);
  }
}

export const documentsRoutes = new DocumentsRoutes();
