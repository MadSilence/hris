import { useQuery } from "@tanstack/react-query";
import type { TimeOffRequestDuration } from "@/models/timeOff";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/services/timeOffRequestsService";
import type { TimeOffDayParts, TimeOffOverlapChoice } from "@/api/modules/timeOff/timeOffRequests/dto";

/**
 * The backend's counted duration of a request (working days minus holidays, or calendar days): the number
 * the form shows. Enabled only for a valid range; halves are sent with the dates and counted by the server.
 * With `onOverlap` it also says which of the days are time off already. Changing that choice alone keeps the last answer
 * as a placeholder, so the booked days do not vanish under the pointer while the new count comes. `requestId` is the
 * filed request the days are moved for: they are judged by the rules it was filed under.
 */
export const useTimeOffRequestDuration = (
  assignmentId: string | undefined,
  startDate: string,
  endDate: string,
  parts: TimeOffDayParts = {},
  onOverlap?: TimeOffOverlapChoice,
  requestId?: string,
) => {
  const enabled = Boolean(assignmentId && startDate && endDate && startDate <= endDate);
  const days = [TIME_OFF_QUERY_KEY, "duration", assignmentId, startDate, endDate, parts.startPart ?? null, parts.endPart ?? null, parts.fromHour ?? null, parts.toHour ?? null, requestId ?? null];
  return useQuery({
    queryKey: [...days, onOverlap ?? null],
    queryFn: () => timeOffRequestsService.previewDuration(assignmentId as string, startDate, endDate, parts, onOverlap, requestId),
    enabled,
    placeholderData: (last: TimeOffRequestDuration | undefined, lastQuery) =>
      lastQuery && days.every((part, i) => lastQuery.queryKey[i] === part) ? last : undefined,
  });
};
