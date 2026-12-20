import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import type { TimeOffRequest } from "@/models/timeOff";

/** Waiting though its first day has come: its approvers are late, and it still needs their answer. */
export const isOverdueRequest = (request: Pick<TimeOffRequest, "status" | "startDate">, today: string): boolean =>
  request.status === TimeOffRequestStatus.Pending && request.startDate <= today;
