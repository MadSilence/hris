import { Company } from "@/models/company/Company";
import { CompanySettings } from "@/models/company/CompanySettings";
import {
  UpdateCompanyGeneralRequest,
  UpdateCompanySettingsRequest,
} from "@/api/modules/company/dto/CompanyDTO";
import { hrisApiCompanyClient } from "@/api/modules/company/clients/hrisApiCompanyClient";

export class HrisApiCompanyService {
  public async getCompany(): Promise<Company> {
    return hrisApiCompanyClient.getCompany();
  }

  public async updateGeneral(body: UpdateCompanyGeneralRequest): Promise<{ company: Company; settings: CompanySettings }> {
    return hrisApiCompanyClient.updateGeneral(body);
  }

  public async getSettings(): Promise<CompanySettings> {
    return hrisApiCompanyClient.getSettings();
  }

  public async updateSettings(body: UpdateCompanySettingsRequest): Promise<CompanySettings> {
    return hrisApiCompanyClient.updateSettings(body);
  }
}

export const hrisApiCompanyService = new HrisApiCompanyService();
