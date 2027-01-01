import { LIVE_STATUSES } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";
import type { TimeOffRequest } from "@/models/timeOff";

/** Leave that still stands and is not over, the soonest first. */
export const comingUp = <R extends Pick<TimeOffRequest, "status" | "startDate" | "endDate">>(requests: R[], today: string): R[] =>
  requests
    .filter((one) => LIVE_STATUSES.has(one.status) && one.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
