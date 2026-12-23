import type { CalendarChoices, CountryOption, RegionOption } from "@/models/publicHolidays/holidayCalendars";

export type ListedCountry = { country: CountryOption; regions: RegionOption[]; national: boolean; open: boolean };

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

/**
 * What the list shows for the typed text. A country found by its name comes with all its regions; one found by a
 * region comes with only the regions that match.
 */
export const findCalendars = (choices: CalendarChoices, query: string, opened: string[]) => {
  const typed = fold(query.trim());
  const has = (...words: string[]) => words.some((word) => fold(word).includes(typed));
  const listed = (country: CountryOption): ListedCountry | null => {
    if (!typed) {
      const open = country.regions.length > 0 && opened.includes(country.code);
      return { country, regions: open ? country.regions : [], national: open, open };
    }
    const open = country.regions.length > 0;
    if (has(country.name) || typed === fold(country.code)) return { country, regions: country.regions, national: open, open };
    const regions = country.regions.filter((region) => has(region.name));
    return regions.length ? { country, regions, national: false, open } : null;
  };
  const starts = ({ country, regions }: ListedCountry) =>
    [country.name, ...regions.map((region) => region.name)].some((name) => fold(name).startsWith(typed));
  const matching = choices.countries.map(listed).filter((one) => one !== null);
  // "pol" means Poland before French Polynesia, and Enter takes the first.
  const found = typed ? [...matching.filter(starts), ...matching.filter((one) => !starts(one))] : matching;
  return {
    own: choices.own.filter((calendar) => !typed || has(calendar.name)),
    companyCountry: found.filter((one) => one.country.code === choices.companyCountry),
    countries: found.filter((one) => one.country.code !== choices.companyCountry),
  };
};
