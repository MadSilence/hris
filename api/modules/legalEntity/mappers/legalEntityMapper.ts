import { LegalEntityDTO } from "@/api/modules/legalEntity/dto";
import { LegalEntity } from "@/models/legalEntity";

export class LegalEntityMapper {
  public mapLegalEntityDtoToLegalEntity(dto: LegalEntityDTO): LegalEntity {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
    }
  }
}

export const legalEntityMapper = new LegalEntityMapper();
