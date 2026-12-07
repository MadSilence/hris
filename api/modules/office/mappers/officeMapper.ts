import { OfficeDTO } from "@/api/modules/office/dto";
import { Office } from "@/models/office";

export class OfficeMapper {
  public mapOfficeDtoToOffice(dto: OfficeDTO): Office {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
    };
  }
}

export const officeMapper = new OfficeMapper();
