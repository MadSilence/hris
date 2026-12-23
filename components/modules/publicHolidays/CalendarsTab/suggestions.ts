import type { Office } from "@/models/office";
import type { CalendarChoices, CountryOption } from "@/models/publicHolidays/holidayCalendars";

export type Suggestion = { country: CountryOption; companys: boolean; offices: string[] };

/** The countries that fit a company without calendars: its own first, then its offices'. */
export const suggestCountries = (choices: CalendarChoices, offices: Office[]): Suggestion[] => {
  const standing = offices.filter((office) => !office.archived);
  const codes = [choices.companyCountry, ...standing.map((office) => office.country)];
  return [...new Set(codes)].flatMap((code) => {
    const country = choices.countries.find((one) => one.code === code);
    if (!country || country.added) return [];
    return [{
      country,
      companys: code === choices.companyCountry,
      offices: standing.filter((office) => office.country === code).map((office) => office.name),
    }];
  });
};
