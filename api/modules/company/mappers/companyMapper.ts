import { Company } from "@/models/company/Company";
import { CompanyDTO } from "@/api/modules/company/dto/CompanyDTO";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";

export const companyMapper = {
  mapCompanyDTOtoCompany(dto: CompanyDTO): Company {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      companyLogo: this.resolveBackendAssetUrl(dto.companyLogo),
      description: dto.description ?? null,
      website: dto.website ?? null,
      // The working week rides on this payload rather than on `GET /company/settings`, which needs an administration
      // right: the week is a display primitive, not a setting.
    };
  },

  /** The upload path as a page writes it — relative, on the company's own address. */
  resolveBackendAssetUrl(path?: string | null): string | null {
    return resolveBackendAssetUrl(path);
  },
};
