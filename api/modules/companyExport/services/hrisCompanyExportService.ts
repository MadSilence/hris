import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CompanyExportCreateRequest, CompanyExportDTO, CompanyExportsDTO } from "@/api/modules/companyExport/dto";
import type { FilterDTO } from "@/models/user/fields";

const BASE = "/company-exports";

/** Nothing to map: the list is drawn from the backend's rows as they are. */
export class HrisCompanyExportService {
  public async list(): Promise<CompanyExportsDTO> {
    return hrisApiClient.get<CompanyExportsDTO>(BASE);
  }

  public async people(filters: FilterDTO[]): Promise<{ count: number }> {
    return hrisApiClient.post<{ count: number }>(`${BASE}/people`, { filters });
  }

  public async create(request: CompanyExportCreateRequest): Promise<CompanyExportDTO> {
    return hrisApiClient.post<CompanyExportDTO>(BASE, request);
  }

  public async retry(id: string): Promise<CompanyExportDTO> {
    return hrisApiClient.post<CompanyExportDTO>(`${BASE}/${id}/retry`);
  }

  /** Binary: streamed through untouched, the file name in `Content-Disposition`. */
  public async file(id: string): Promise<Response> {
    return hrisApiClient.fetch(`${BASE}/${id}/file`, "*/*");
  }
}

export const hrisCompanyExportService = new HrisCompanyExportService();
