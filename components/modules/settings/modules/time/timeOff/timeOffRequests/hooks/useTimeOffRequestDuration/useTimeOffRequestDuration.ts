import { useQuery } from "@tanstack/react-query";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/services/timeOffRequestsService";
import type { TimeOffDayParts } from "@/api/modules/timeOff/timeOffRequests/dto";

/**
 * Live preview of a request's counted duration (working days minus holidays, or calendar days) from the
 * backend — the authoritative number the request form should show. Enabled only for a valid range. The halves are
 * asked with the dates: the server counts them (0.5 each), so the window never works out an amount of its own.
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
