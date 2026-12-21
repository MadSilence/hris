import {
  PublicHolidayCalendarSourceType,
  PublicHolidayCalendarStatus,
  PublicHolidayCalendarWeekendSubstitution,
} from "@/api/modules/publicHolidays/calendars/dto";

/**
 * A holiday calendar is a place — "Poland", "Germany — Bavaria" — not a year. The years it covers
 * live on its days and come back in `years`.
 */
export interface PublicHolidayCalendar {
  id: string;
  name: string;
  status: PublicHolidayCalendarStatus;
  sourceType: PublicHolidayCalendarSourceType;
  sourceExternalId: string | null;
  sourceCountryCode: string | null;
  sourceRegionCode: string | null;
  weekendSubstitution: PublicHolidayCalendarWeekendSubstitution;
  autoFillEnabled: boolean;
  archivedAt: string | null;
  archivedBy: string | null;
  holidayCount: number;
  /** Newest first. Empty for a calendar nobody has filled yet. */
  years: number[];
  /** A year that has ended, opened for one correction on `reopenedOn` only; null when none is. */
  reopenedYear?: number | null;
  /** The company day the reopening lasts — ISO date. */
  reopenedOn?: string | null;
  /** Sent back by every write, so a colleague's change in between is refused, not overwritten. */
  version?: number;
}

/** What deleting a calendar takes with it, shown before Delete is pressed. */
export type PublicHolidayCalendarDeleteImpact = {
  name: string;
  /** People who lose the calendar; their leave from today on is re-priced. */
  peopleAssigned: number;
  /** Holiday days deleted with it. */
  holidayDays: number;
  /** Subscription links that stop working. */
  feedLinks: number;
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
  /** Live flows whose steps give or take it; paused with the delete. */
  automations: string[];
};
