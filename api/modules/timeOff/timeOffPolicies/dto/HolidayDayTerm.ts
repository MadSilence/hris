/** How long a day given for a holiday on a day off can be used. */
export type HolidayDayTerm = "LAW" | "OWN" | "NO_LIMIT";

/** What the law of a country in the company's calendars asks for at least. */
export type HolidayDayLaw = {
  countryCode: string;
  months: number;
  /** Another calendar gives days too, and no law we know limits those. */
  others: boolean;
};
