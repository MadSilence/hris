import { hrisApiPeopleImportClient } from "@/api/modules/peopleImport/clients";
import type {
  PeopleImportDTO,
  PeopleImportKind,
  PeopleImportRowDTO,
  PeopleImportRowsEditRequest,
  PeopleImportUpdateRequest,
} from "@/api/modules/peopleImport/dto";

/**
 * People import — the seam every transport meets at. Nothing to map: the page reads the backend's
 * import as it is, because every step's screen is drawn from it.
 */
export class HrisPeopleImportService {
  public async getCurrent(): Promise<PeopleImportDTO | null> {
    return (await hrisApiPeopleImportClient.getCurrent()) ?? null;
  }

  public async getUnfinished(): Promise<PeopleImportDTO | null> {
    return (await hrisApiPeopleImportClient.getUnfinished()) ?? null;
  }

  public async get(id: string): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.get(id);
  }

  public async rows(id: string, errorsOnly: boolean): Promise<PeopleImportRowDTO[]> {
    return hrisApiPeopleImportClient.rows(id, errorsOnly);
  }

  public async upload(form: FormData, kind: PeopleImportKind): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.upload(form, kind);
  }

  public async kinds(): Promise<PeopleImportKind[]> {
    return hrisApiPeopleImportClient.kinds();
  }

  public async editRows(id: string, body: PeopleImportRowsEditRequest): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.editRows(id, body);
  }

  public async update(id: string, body: PeopleImportUpdateRequest): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.update(id, body);
  }

  public async check(id: string): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.check(id);
  }

  public async apply(id: string, version: number): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.apply(id, version);
  }

  public async invite(id: string): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.invite(id);
  }

  public async discard(id: string): Promise<PeopleImportDTO> {
    return hrisApiPeopleImportClient.discard(id);
  }

  public async template(format: "csv" | "xlsx", kind: PeopleImportKind): Promise<Response> {
    return hrisApiPeopleImportClient.template(format, kind);
  }

  public async errorFile(id: string, notImported: boolean): Promise<Response> {
    return hrisApiPeopleImportClient.errorFile(id, notImported);
  }
}

export const hrisPeopleImportService = new HrisPeopleImportService();
