import { hrisApiCompanyExportClient } from "@/api/modules/companyExport/clients";
import type { CompanyExportCreateRequest, CompanyExportDTO, CompanyExportsDTO } from "@/api/modules/companyExport/dto";
import type { FilterDTO } from "@/models/user/fields";

/** Nothing to map: the list is drawn from the backend's rows as they are. */
export class HrisCompanyExportService {
  public async list(): Promise<CompanyExportsDTO> {
    return hrisApiCompanyExportClient.list();
  }

  public async people(filters: FilterDTO[]): Promise<{ count: number }> {
    return hrisApiCompanyExportClient.people(filters);
  }

  public async create(request: CompanyExportCreateRequest): Promise<CompanyExportDTO> {
    return hrisApiCompanyExportClient.create(request);
  }

  public async retry(id: string): Promise<CompanyExportDTO> {
    return hrisApiCompanyExportClient.retry(id);
  }

  public async file(id: string): Promise<Response> {
    return hrisApiCompanyExportClient.file(id);
  }
}

export const hrisCompanyExportService = new HrisCompanyExportService();
