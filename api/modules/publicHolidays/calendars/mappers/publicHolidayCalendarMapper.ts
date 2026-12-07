import { PublicHolidayCalendarDTO } from "@/api/modules/publicHolidays/calendars/dto";
import { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";

export class PublicHolidayCalendarMapper {
  public mapPublicHolidayCalendarDTO(
    dto: PublicHolidayCalendarDTO
  ): PublicHolidayCalendar {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      autoFillEnabled: dto.autoFillEnabled ?? true,
      holidayCount: dto.holidayCount ?? 0,
      years: dto.years ?? [],
    };
  }

  public mapPublicHolidayCalendarDTOs(
    dtos: PublicHolidayCalendarDTO[]
  ): PublicHolidayCalendar[] {
    return dtos.map((dto) => this.mapPublicHolidayCalendarDTO(dto));
  }
}

export const publicHolidayCalendarMapper = new PublicHolidayCalendarMapper();
