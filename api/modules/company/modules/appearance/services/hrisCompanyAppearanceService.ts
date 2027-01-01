import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { companyMapper } from "@/api/modules/company/mappers/companyMapper";
import { CompanyAppearance } from "@/models/company/CompanyAppearance";
import type { PublicCompanyAppearance } from "@/models/company/PublicCompanyAppearance";
import {
  CompanyAppearanceDTO,
  PublicCompanyAppearanceDTO,
  UpdateCompanyAppearanceRequest,
} from "@/api/modules/company/modules/appearance/dto/CompanyAppearanceDTO";

const BASE_PATH = "/company/appearance";

const toModel = (dto: CompanyAppearanceDTO): CompanyAppearance => {
  return {
    accent: dto.accent ?? null,
    background: dto.background === "LIGHT" ? "LIGHT" : "COLOR",
    backgroundChosen: dto.backgroundChosen ?? false,
    logoColors: dto.logoColors ?? [],
    // This mapper lists its fields: without `version`, every save would skip the stale check silently.
    version: dto.version,
  };
};

/**
 * The convergence point for every transport that touches appearance: the settings route handler, the
 * save server action, and the root layout's server-side read that paints the brand before first render.
 */
export class HrisCompanyAppearanceService {
  public async getAppearance(): Promise<CompanyAppearance> {
    return toModel(await hrisApiClient.get<CompanyAppearanceDTO>(BASE_PATH));
  }

  public async updateAppearance(body: UpdateCompanyAppearanceRequest): Promise<CompanyAppearance> {
    return toModel(
      await hrisApiClient.put<CompanyAppearanceDTO, UpdateCompanyAppearanceRequest>(BASE_PATH, body),
    );
  }

  /** Without a session: the login page of the company at this address. No Bearer travels with it. */
  public async getPublicAppearance(subdomain: string): Promise<PublicCompanyAppearance> {
    const dto = await hrisApiClient.get<PublicCompanyAppearanceDTO>(
      `/public/company-appearance/${encodeURIComponent(subdomain)}`,
    );
    return {
      accent: dto?.accent ?? null,
      background: dto?.background === "LIGHT" ? "LIGHT" : "COLOR",
      logoColors: dto?.logoColors ?? [],
      logoUrl: companyMapper.resolveBackendAssetUrl(dto?.logoUrl),
      language: dto?.language ?? null,
      name: dto?.name ?? null,
    };
  }
}

export const hrisCompanyAppearanceService = new HrisCompanyAppearanceService();
