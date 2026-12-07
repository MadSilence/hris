import type { CompanyCalendarAbsence } from "./CompanyCalendar";

/**
 * One person's absence today and their next one, for the profile header. Disclosed by the board's rule: a policy the
 * reader may not see comes with no name and no colour ("Away"). Null when there is none the reader may see — also for
 * a person outside the reader's calendar scope. `requestStartDate` / `requestEndDate` are the request's own dates, unclipped.
 */
export type CompanyCalendarAbsenceSpan = CompanyCalendarAbsence & {
  requestStartDate?: string;
  requestEndDate?: string;
};

export interface CompanyCalendarAbsenceSummary {
  current: CompanyCalendarAbsenceSpan | null;
  next: CompanyCalendarAbsenceSpan | null;
}
