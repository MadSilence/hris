import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import type { EntityStatus } from "@/components/ui/StatusBadge";

/** A calendar's status as the shared badge names it. */
export const calendarStatus = (status: PublicHolidayCalendarStatus): EntityStatus => {
  switch (status) {
    case PublicHolidayCalendarStatus.Active:
      return "active";
    case PublicHolidayCalendarStatus.Archived:
      return "archived";
    default:
      return "inactive";
  }
};
