import type {
  PublicHolidayTemplateDTO,
  PublicHolidayTemplatePreviewDTO,
  PublicHolidayTemplatePreviewItemDTO,
} from "@/api/modules/publicHolidays/templates/dto";
import type {
  PublicHolidayTemplate,
  PublicHolidayTemplatePreview,
  PublicHolidayTemplatePreviewItem,
} from "@/models/publicHolidays/template";

export class PublicHolidayTemplateMapper {
  public mapPublicHolidayTemplateDTO(
    dto: PublicHolidayTemplateDTO
  ): PublicHolidayTemplate {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
    };
  }

  public mapPublicHolidayTemplateDTOs(
    dtos: PublicHolidayTemplateDTO[]
  ): PublicHolidayTemplate[] {
    return dtos.map((dto) => this.mapPublicHolidayTemplateDTO(dto));
  }

  public mapPublicHolidayTemplatePreviewDTO(
    dto: PublicHolidayTemplatePreviewDTO
  ): PublicHolidayTemplatePreview {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      regionCode: dto.regionCode ?? null,
      holidays: this.mapPublicHolidayTemplatePreviewItemDTOs(dto.holidays),
    };
  }

  private mapPublicHolidayTemplatePreviewItemDTOs(
    dtos: PublicHolidayTemplatePreviewItemDTO[]
  ): PublicHolidayTemplatePreviewItem[] {
    return dtos.map((dto) => ({
      sourceEventId: dto.sourceEventId,
      name: dto.name,
      holidayDate: dto.holidayDate,
      endDate: dto.endDate ?? dto.holidayDate,
      type: dto.type,
    }));
  }
}

export const publicHolidayTemplateMapper = new PublicHolidayTemplateMapper();
