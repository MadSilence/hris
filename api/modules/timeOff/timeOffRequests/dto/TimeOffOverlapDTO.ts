import type { TimeOffRequestStatus } from "./TimeOffRequestStatus";
import type { TimeOffDayPart } from "./TimeOffDayPart";

/** A colleague already away over a requested range — person and days only, by design. */
export interface TimeOffOverlapDTO {
  userId: string;
  firstName: string;
  lastName: string;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  avatarUrl: string | null;
  startDate: string;
  endDate: string;
  /** The half of the leave's first and last day, so "Also off" can say "morning". */
  startPart: TimeOffDayPart;
  endPart: TimeOffDayPart;
  /** The hours of leave taken by the hour. */
  fromHour?: number | null;
  toHour?: number | null;
  status: TimeOffRequestStatus;
  /** The subject's manager — "your manager" in "Also off". */
  manager?: boolean;
  /** A team the colleague shares with the subject; null for the manager outside it. */
  teamName?: string | null;
  /** How many people the subject's teams hold besides them — the same on every row. */
  teamSize?: number;
}
