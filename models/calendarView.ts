import type { FilterDTO } from "@/models/user/fields";
import type { CompanyCalendarGrouping } from "@/models/calendar";

/**
 * A saved lens on the company calendar: filters, no period. `grouping` is null for a flat board (absent on old views);
 * read it through `parseCalendarGrouping`, because the payload is stored JSON nothing on the server checks.
 */
export type CalendarViewPayload = {
  filters: FilterDTO[];
  density?: "month" | "week";
  grouping?: CompanyCalendarGrouping | null;
};

export type CalendarView = {
  id: string;
  name: string;
  payload: CalendarViewPayload;
  /** Its place in its owner's row, 0 first — the list comes back in that order. */
  position?: number;
  createdAt?: string;
  updatedAt?: string;
};
