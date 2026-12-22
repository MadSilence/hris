import type { PlaceAddress } from "@/models/place";

/** A field left out stays as it is; a blank one is cleared. */
export type UpdateOfficeRequest = PlaceAddress & {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  headquarters?: boolean;
  managerUserId?: string;
  clearManager?: boolean;
  /** Present only when the calendar changes; a null calendar takes it off. */
  holidayCalendar?: { calendarId: string | null };
  /** The version the form was opened with. */
  version?: number;
};
