import {
  PublicHolidayDayPart,
  PublicHolidayOrigin,
  PublicHolidayType,
  type PublicHolidayDTO,
  type PublicHolidayOverrideDTO,
} from "@/api/modules/publicHolidays/holidays/dto";
import { PublicHoliday, PublicHolidayOverride } from "@/models/publicHolidays/holiday";

export class PublicHolidayMapper {
  public mapPublicHolidayDTO(dto: PublicHolidayDTO): PublicHoliday {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      endDate: dto.endDate ?? dto.holidayDate,
      observedDate: dto.observedDate ?? null,
      origin: dto.origin ?? PublicHolidayOrigin.Manual,
      sourceEventId: dto.sourceEventId ?? null,
      dayPart: dto.dayPart ?? PublicHolidayDayPart.FullDay,
      type: dto.type ?? PublicHolidayType.Public,
    };
  }

  public mapPublicHolidayDTOs(dtos: PublicHolidayDTO[]): PublicHoliday[] {
    return dtos.map((dto) => this.mapPublicHolidayDTO(dto));
  }

  public mapPublicHolidayOverrideDTO(dto: PublicHolidayOverrideDTO): PublicHolidayOverride {
    return {
      ...dto,
      holidayId: dto.holidayId ?? null,
      providerName: dto.providerName ?? null,
      providerHolidayDate: dto.providerHolidayDate ?? null,
      providerEndDate: dto.providerEndDate ?? dto.providerHolidayDate ?? null,
      providerType: dto.providerType ?? null,
    };
  }

  public mapPublicHolidayOverrideDTOs(dtos: PublicHolidayOverrideDTO[]): PublicHolidayOverride[] {
    return dtos.map((dto) => this.mapPublicHolidayOverrideDTO(dto));
  }
}

export const publicHolidayMapper = new PublicHolidayMapper();
