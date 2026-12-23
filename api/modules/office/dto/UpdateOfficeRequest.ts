import type { PlaceAddress } from "@/models/place";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";

/** A field left out stays as it is; a blank one is cleared. */
export type UpdateOfficeRequest = PlaceAddress & {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  headquarters?: boolean;
  managerUserId?: string;
  clearManager?: boolean;
  /** Present only when the calendar changes. Needs the right to change calendars. */
  holidayCalendar?: CalendarChoice;
  /** The version the form was opened with. */
  version?: number;
};
