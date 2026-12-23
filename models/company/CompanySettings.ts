/** Localization & time settings for a company. Days are java.time.DayOfWeek names (MONDAY…SUNDAY). */
export type CompanySettings = {
  timezone: string;
  workingDays: string[];
  weekStartDay: string;
  /** The language the application speaks to people who did not choose their own — a `Language` code. */
  language: string;
  /** Minutes in a company working day — Attendance's norm for anybody without a personal schedule. */
  dailyNormMinutes?: number;
  /** When a company working day starts, in minutes after midnight — Log hours' presets start here. */
  workdayStartMinutes?: number;
  /** The currency a person's first salary is pre-set to. Null: none chosen. */
  defaultCurrency?: string | null;
  /** The pay cycle: `MONTHLY`, the only one drawn. */
  payCycle?: string;
  /** The day of the month a pay period starts on, 1–28. */
  payPeriodStartDay?: number;
  /** The first pay period that starts on that day, while it is still ahead. Read only. */
  payPeriodStartDayFrom?: string | null;
  /** Attendance as a whole; off, nobody's hours are counted and nothing of it shows. */
  attendanceEnabled?: boolean;
  /** Sent back by the settings form. 0 while the company has no settings row yet. */
  version?: number;
};
