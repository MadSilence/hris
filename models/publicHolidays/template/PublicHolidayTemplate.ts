import { PublicHolidayTemplateProvider } from "@/api/modules/publicHolidays/templates/dto";

export type PublicHolidayTemplate = {
  id: string;
  provider: PublicHolidayTemplateProvider;
  name: string;
  description: string | null;
  countryCode: string;
  countryName: string;
  regionCode: string | null;
  regionName: string | null;
  languageCode: string;
  regional: boolean;
};
