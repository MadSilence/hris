import type { TimeOffDayPart } from "./TimeOffDayPart";
import type { TimeOffOverlapChoice } from "./TimeOffOverlapChoice";

export interface CreateTimeOffRequestRequest {
  assignmentId: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  /** The half of the first and the last day; absent is a whole day. */
  startPart?: TimeOffDayPart;
  endPart?: TimeOffDayPart;
  /** With both parts `HOURS`: whole hours of the one day. */
  fromHour?: number;
  toHour?: number;
  /** What to do with days already booked; absent, a request over such days is refused. */
  onOverlap?: TimeOffOverlapChoice;
  /** Filing or changing somebody else's leave: tell them. Absent, they are not told. */
  notifyPerson?: boolean;
  /** The sender was shown the rules it breaks, and sends it all the same. */
  askAnyway?: boolean;
}
