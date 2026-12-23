import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";

export type CompanyDTO = {
  id: string;
  name: string;
  subdomain: string;
  companyLogo: string | null;
  description: string | null;
  website: string | null;
  /** See `models/company/Company.ts` for why the working week rides on the app-shell read. */
  workingDays?: string[];
  weekStartDay?: string;
  /** `US` or `EUROPEAN`, from the company's country — see `models/company/Company.ts`. */
  dateStyle?: "US" | "EUROPEAN";
  /** The company's IANA time zone — see `models/company/Company.ts`. */
  timeZone?: string;
  /** The company row's version — the profile fields only; the working week has its own, on settings. */
  version?: number;
};

export type CompanySettingsDTO = {
  timezone: string;
  workingDays: string[];
  weekStartDay: string;
  language: string;
  dailyNormMinutes?: number;
  /** When a working day starts, in minutes after midnight (540 = 09:00). */
  workdayStartMinutes?: number;
  /** The currency a person's first salary is pre-set to; null: none chosen. */
  defaultCurrency?: string | null;
  /** The pay cycle — `MONTHLY`, the only one drawn. Read only. */
  payCycle?: string;
  /** The day of the month a pay period starts on, 1–28. */
  payPeriodStartDay?: number;
  /** The first pay period that starts on that day, while it is still ahead. Read only. */
  payPeriodStartDayFrom?: string | null;
  /** Attendance as a whole; off, nobody's hours are counted and nothing of it shows. */
  attendanceEnabled?: boolean;
  /** 0 for a company whose settings row has not been written yet. */
  version?: number;
};

/** The Company page's one save; a part left out stays as it is. */
export type UpdateCompanyGeneralRequest = {
  company?: UpdateCompanyRequest;
  settings?: UpdateCompanySettingsRequest;
  /** Needs the right to change calendars. */
  holidayCalendar?: CalendarChoice;
};

export type CompanyGeneralDTO = { company: CompanyDTO; settings: CompanySettingsDTO };

export type UpdateCompanyRequest = {
  name: string;
  website: string | null;
  /** The version the form was opened with; a stale one is refused with E00409. */
  version?: number;
};

export type UpdateCompanySettingsRequest = {
  timezone: string;
  workingDays: string[];
  weekStartDay: string;
  /** A `Language` code. Left out, the stored language stays — the attendance forms do not carry it. */
  language?: string | null;
  /** Minutes in a company working day. Left out, the stored value stays — the Company form does not carry it. */
  dailyNormMinutes?: number | null;
  /** When a working day starts, in minutes after midnight. Left out, the stored value stays. */
  workdayStartMinutes?: number | null;
  /**
   * The company's default currency, one of `GET /currencies`. Left out, the stored value stays — no form carries it
   * yet; an empty string clears it.
   */
  defaultCurrency?: string | null;
  /** 1–28. Left out, the stored day stays. */
  payPeriodStartDay?: number | null;
  /** Left out, the stored switch stays. */
  attendanceEnabled?: boolean | null;
  /** The version the form was opened with; a stale one is refused with E00409. */
  version?: number;
};
