import type { TimeOffDayPart } from "./TimeOffDayPart";

/** New dates for a request that has already been filed. */
export interface EditTimeOffRequestRequest {
  startDate: string;
  endDate: string;
  reason: string | null;
  /**
   * The half of the first and the last day. Absent is a whole day — an edit that leaves them out makes a half-day
   * request whole again, so the window always sends what it shows.
   */
  startPart?: TimeOffDayPart;
  endPart?: TimeOffDayPart;
  /** With both parts `HOURS`: whole hours of the one day. */
  fromHour?: number;
  toHour?: number;
  /** An administrator's choice to put the new dates to the approvers; nobody else's edit reads it. */
  requestApprovals?: boolean;
  /** Filing or changing somebody else's leave: tell them. Absent, they are not told. */
  notifyPerson?: boolean;
  /** The sender was shown the rules it breaks, and sends it all the same. */
  askAnyway?: boolean;
}
