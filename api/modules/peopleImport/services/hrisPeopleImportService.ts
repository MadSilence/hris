import { hrisApiPeopleImportClient } from "@/api/modules/peopleImport/clients";
import type {
  PeopleImportDTO,
  PeopleImportFileResultDTO,
  PeopleImportKind,
  PeopleImportRowDTO,
  PeopleImportRowsEditRequest,
  PeopleImportUpdateRequest,
} from "@/api/modules/peopleImport/dto";

/**
 * The import — the seam every transport meets at. A step on one file answers with its whole batch, checked again: a
 * department renamed in one file is a department not found in the next.
 */
export class HrisPeopleImportService {
  public async getCurrentBatch(): Promise<PeopleImportDTO[]> {
    return hrisApiPeopleImportClient.getCurrentBatch();
  }

  public async getBatch(batchId: string): Promise<PeopleImportDTO[]> {
    return hrisApiPeopleImportClient.getBatch(batchId);
  }

  public async getUnfinished(): Promise<PeopleImportDTO | null> {
    return (await hrisApiPeopleImportClient.getUnfinished()) ?? null;
  }

  public async rows(id: string, errorsOnly: boolean): Promise<PeopleImportRowDTO[]> {
    return hrisApiPeopleImportClient.rows(id, errorsOnly);
  }

  public async uploadToBatch(batchId: string, form: FormData): Promise<PeopleImportFileResultDTO[]> {
    return hrisApiPeopleImportClient.uploadToBatch(batchId, form);
  }

  public async kinds(): Promise<PeopleImportKind[]> {
    return hrisApiPeopleImportClient.kinds();
  }

  public async checkBatch(batchId: string): Promise<PeopleImportDTO[]> {
    return hrisApiPeopleImportClient.checkBatch(batchId);
  }

  public async editRows(batchId: string, id: string, body: PeopleImportRowsEditRequest): Promise<PeopleImportDTO[]> {
    await hrisApiPeopleImportClient.editRows(id, body);
    return hrisApiPeopleImportClient.checkBatch(batchId);
  }

  public async update(batchId: string, id: string, body: PeopleImportUpdateRequest): Promise<PeopleImportDTO[]> {
    await hrisApiPeopleImportClient.update(id, body);
    return hrisApiPeopleImportClient.checkBatch(batchId);
  }

  public async applyBatch(batchId: string, versions: Record<string, number>): Promise<PeopleImportDTO[]> {
    return hrisApiPeopleImportClient.applyBatch(batchId, versions);
  }

  public async invite(batchId: string, id: string): Promise<PeopleImportDTO[]> {
    await hrisApiPeopleImportClient.invite(id);
    return hrisApiPeopleImportClient.getBatch(batchId);
  }

  public async discardBatch(batchId: string): Promise<void> {
    return hrisApiPeopleImportClient.discardBatch(batchId);
  }

  public async template(format: "csv" | "xlsx", kind: PeopleImportKind): Promise<Response> {
    return hrisApiPeopleImportClient.template(format, kind);
  }

  public async errorFile(id: string, notImported: boolean): Promise<Response> {
    return hrisApiPeopleImportClient.errorFile(id, notImported);
  }
}

export const hrisPeopleImportService = new HrisPeopleImportService();
