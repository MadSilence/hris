import { useQuery } from "@tanstack/react-query";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/services/timeOffRequestsService";
import type { TimeOffDayParts } from "@/api/modules/timeOff/timeOffRequests/dto";

/**
 * The backend's counted duration of a request (working days minus holidays, or calendar days): the number
 * the form shows. Enabled only for a valid range; halves are sent with the dates and counted by the server.
 */
export const useTimeOffRequestDuration = (
  assignmentId: string | undefined,
  startDate: string,
  endDate: string,
  parts: TimeOffDayParts = {},
) => {
  const enabled = Boolean(assignmentId && startDate && endDate && startDate <= endDate);
  return useQuery({
    queryKey: [TIME_OFF_QUERY_KEY, "duration", assignmentId, startDate, endDate, parts.startPart ?? null, parts.endPart ?? null],
    queryFn: () => timeOffRequestsService.previewDuration(assignmentId as string, startDate, endDate, parts),
    enabled,
  });
};
