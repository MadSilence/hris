import type { CountryOption } from "@/models/publicHolidays/holidayCalendars";

/** The country's own holidays beside its regions' codes. */
export const NATIONAL = "";

/** What is ticked: by country, {@link NATIONAL} and the codes of its regions. */
export type Picks = Record<string, string[]>;

export const allAdded = (country: CountryOption) => country.added && country.regions.every((region) => region.added);

export const toggleCountry = (picks: Picks, country: CountryOption): Picks => {
  if (picks[country.code]) {
    const { [country.code]: _gone, ...rest } = picks;
    return rest;
  }
  return { ...picks, [country.code]: country.added ? [] : [NATIONAL] };
};

/** The first region takes the place of the national holidays the country started with; both can still be ticked. */
export const setRegions = (picks: Picks, countryCode: string, next: string[]): Picks => {
  const before = picks[countryCode] ?? [];
  const startedNational = before.length === 1 && before[0] === NATIONAL;
  return { ...picks, [countryCode]: startedNational && next.length > 1 ? next.filter((code) => code !== NATIONAL) : next };
};

export const placesOf = (picks: Picks): { countryCode: string; regionCode?: string }[] =>
  Object.entries(picks).flatMap(([countryCode, codes]) =>
    codes.map((code) => (code === NATIONAL ? { countryCode } : { countryCode, regionCode: code })),
  );

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

/** The countries that match, those where people live apart, most people first. A region's name finds its country. */
export const findCountries = (countries: CountryOption[], query: string) => {
  const typed = fold(query.trim());
  const found = countries.filter(
    (country) =>
      !typed || fold(country.name).includes(typed) || country.regions.some((region) => fold(region.name).includes(typed)),
  );
  return {
    live: found.filter((country) => country.people > 0).sort((a, b) => b.people - a.people),
    rest: found.filter((country) => country.people === 0),
  };
};
