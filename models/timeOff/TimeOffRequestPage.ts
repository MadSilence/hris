export type { TimeOffRequestLineDTO as TimeOffRequestLine, TimeOffRequestPageDTO as TimeOffRequestPage } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestPageDTO";

export interface TimeOffRequestListFilters {
  status?: string | null;
  policyId?: string | null;
  /** Part of a person's name. */
  q?: string;
  /** With a policy: only what waits on it and goes lower than it lets a balance go. */
  belowLimit?: boolean;
}
