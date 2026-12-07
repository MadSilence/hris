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
   * `lib/date` (`useCompanyDateStyle`), never by a component; nobody chooses it.
   */
  dateStyle?: "US" | "EUROPEAN";

  /** The company row's version, sent back by the profile form. Versions the profile fields only. */
  version?: number;
};
