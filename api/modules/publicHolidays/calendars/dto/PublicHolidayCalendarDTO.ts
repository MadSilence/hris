import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto/PublicHolidayCalendarStatus";
import { PublicHolidayCalendarSourceType } from "@/api/modules/publicHolidays/calendars/dto/PublicHolidayCalendarSourceType";
import {
  PublicHolidayCalendarWeekendSubstitution
} from "@/api/modules/publicHolidays/calendars/dto/PublicHolidayCalendarWeekendSubstitution";

export interface PublicHolidayCalendarDTO {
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
  /** Years this calendar holds days for, newest first. */
  years: number[];
  /** A year that has ended, opened for one correction on `reopenedOn` only; null when none is. */
  reopenedYear?: number | null;
  /** The company day the reopening lasts — ISO date. */
  reopenedOn?: string | null;
  /** Sent back by every write; a stale one is refused with E00409. */
  version?: number;
}
