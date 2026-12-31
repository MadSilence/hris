import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  PeopleImportDTO,
  PeopleImportFileResultDTO,
  PeopleImportKind,
  PeopleImportRowDTO,
  PeopleImportRowsEditRequest,
  PeopleImportUpdateRequest,
} from "@/api/modules/peopleImport/dto";

const BASE = "/people-imports";

/** `PeopleImportController` — URLs and DTOs only. */
export class HrisApiPeopleImportClient {
  /** An import somebody left unfinished, or `undefined` when there is none (204). */
  public async getUnfinished(): Promise<PeopleImportDTO | undefined> {
    return hrisApiClient.get<PeopleImportDTO | undefined>(`${BASE}/unfinished`);
  }

  public async rows(id: string, errorsOnly: boolean): Promise<PeopleImportRowDTO[]> {
    return hrisApiClient.get<PeopleImportRowDTO[]>(`${BASE}/${id}/rows?errorsOnly=${errorsOnly}`);
  }

  /** The kinds the caller may run, in move-in order. */
  public async kinds(): Promise<PeopleImportKind[]> {
    return hrisApiClient.get<PeopleImportKind[]>(`${BASE}/kinds`);
  }

  public async editRows(id: string, body: PeopleImportRowsEditRequest): Promise<PeopleImportDTO> {
    return hrisApiClient.post<PeopleImportDTO>(`${BASE}/${id}/rows`, { ...body });
  }

  public async update(id: string, body: PeopleImportUpdateRequest): Promise<PeopleImportDTO> {
    return hrisApiClient.patch<PeopleImportDTO, PeopleImportUpdateRequest>(`${BASE}/${id}`, body);
  }

  /** Whoever opens the page lands on this batch; empty when there is none. */
  public async getCurrentBatch(): Promise<PeopleImportDTO[]> {
    return hrisApiClient.get<PeopleImportDTO[]>(`${BASE}/batches/current`);
  }

  public async getBatch(batchId: string): Promise<PeopleImportDTO[]> {
    return hrisApiClient.get<PeopleImportDTO[]>(`${BASE}/batches/${batchId}`);
  }

  public async uploadToBatch(batchId: string, form: FormData): Promise<PeopleImportFileResultDTO[]> {
    return hrisApiClient.postForm<PeopleImportFileResultDTO[]>(`${BASE}/batches/${batchId}/files`, form);
  }

  public async checkBatch(batchId: string): Promise<PeopleImportDTO[]> {
    return hrisApiClient.post<PeopleImportDTO[]>(`${BASE}/batches/${batchId}/check`);
  }

  public async applyBatch(batchId: string, versions: Record<string, number>): Promise<PeopleImportDTO[]> {
    return hrisApiClient.post<PeopleImportDTO[]>(`${BASE}/batches/${batchId}/apply`, { versions });
  }

  public async discardBatch(batchId: string): Promise<void> {
    await hrisApiClient.post<void>(`${BASE}/batches/${batchId}/discard`);
  }

  public async invite(id: string): Promise<PeopleImportDTO> {
    return hrisApiClient.post<PeopleImportDTO>(`${BASE}/${id}/invite`);
  }

  /** Binary: streamed through untouched, the file name in `Content-Disposition`. */
  public async template(format: "csv" | "xlsx", kind: PeopleImportKind): Promise<Response> {
    return hrisApiClient.fetch(`${BASE}/template?format=${format}&kind=${kind}`, "*/*");
  }

  public async errorFile(id: string, notImported: boolean): Promise<Response> {
    return hrisApiClient.fetch(`${BASE}/${id}/error-file?notImported=${notImported}`, "*/*");
  }
}

export const hrisApiPeopleImportClient = new HrisApiPeopleImportClient();
