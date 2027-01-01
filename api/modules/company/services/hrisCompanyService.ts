import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { companyMapper } from "@/api/modules/company/mappers/companyMapper";
import { Company } from "@/models/company/Company";
import { CompanySettings } from "@/models/company/CompanySettings";
import {
  CompanyDTO,
  CompanySettingsDTO,
  CompanyGeneralDTO,
  UpdateCompanyGeneralRequest,
  UpdateCompanySettingsRequest,
} from "@/api/modules/company/dto/CompanyDTO";

const BASE_PATH = "/company";

export class HrisApiCompanyService {
  public async getCompany(): Promise<Company> {
    const dto = await hrisApiClient.get<CompanyDTO>(BASE_PATH);
    return companyMapper.mapCompanyDTOtoCompany(dto);
  }

  public async updateGeneral(body: UpdateCompanyGeneralRequest): Promise<{ company: Company; settings: CompanySettings }> {
    const dto = await hrisApiClient.put<CompanyGeneralDTO, UpdateCompanyGeneralRequest>(`${BASE_PATH}/general`, body);
    return { company: companyMapper.mapCompanyDTOtoCompany(dto.company), settings: dto.settings };
  }

  public async getSettings(): Promise<CompanySettings> {
    return hrisApiClient.get<CompanySettingsDTO>(`${BASE_PATH}/settings`);
  }

  public async updateSettings(body: UpdateCompanySettingsRequest): Promise<CompanySettings> {
    return hrisApiClient.put<CompanySettingsDTO, UpdateCompanySettingsRequest>(
      `${BASE_PATH}/settings`,
      body,
    );
  }
}

export const hrisApiCompanyService = new HrisApiCompanyService();
