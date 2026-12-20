export type Company = {
  id: string;
  name: string;
  subdomain: string;
  companyLogo: string | null;
  description: string | null;
  website: string | null;

  /**
   * The company's working week, e.g. `["MONDAY", …, "FRIDAY"]`. On the app-shell payload rather than behind
   * `GET /company/settings` (`SETTINGS.GENERAL VIEW`): every calendar has to shade non-working days.
   * Optional because the provider can be mid-flight; callers fall back to Mon–Fri.
   */
  workingDays?: string[];
  weekStartDay?: string;
  /**
   * How the company writes a date, from its country: `US` (month first) or `EUROPEAN` (day first). Read through
   * `lib/date` (`useDateStyle`), never by a component; a person may lay their own format over it.
   */
  dateStyle?: "US" | "EUROPEAN";
  /**
   * The company's time zone (IANA), the one its days are counted in — a screen showing a moment beside a count by day
   * shows both in it. Optional: the provider can be mid-flight, and a page outside it reads the browser's zone.
   */
  timeZone?: string;

  /** The company row's version, sent back by the profile form. Versions the profile fields only. */
  version?: number;
};
