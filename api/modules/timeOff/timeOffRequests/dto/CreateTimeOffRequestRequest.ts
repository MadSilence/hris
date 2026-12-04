import type { TimeOffDayPart } from "./TimeOffDayPart";

export interface CreateTimeOffRequestRequest {
  assignmentId: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  /** The half of the first and the last day; absent is a whole day (TIME_OFF.md § "Half days" 3). */
  startPart?: TimeOffDayPart;
  endPart?: TimeOffDayPart;
}
