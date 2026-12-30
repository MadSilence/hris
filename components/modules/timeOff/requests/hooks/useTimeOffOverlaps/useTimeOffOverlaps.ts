import { useQuery } from "@tanstack/react-query";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/timeOff/requests/services/timeOffRequestsService";

/**
 * Colleagues already away over the picked range — the person's teams and manager, or with `department` their whole
 * department. A soft signal, never a blocker; the coverage rules on the policy are what actually decide.
 */
export const useTimeOffOverlaps = (
  userId: string | undefined,
  startDate: string,
  endDate: string,
  department = false,
) => {
  const enabled = Boolean(userId && startDate && endDate && startDate <= endDate);
  return useQuery({
    queryKey: [TIME_OFF_QUERY_KEY, "overlaps", userId, startDate, endDate, department],
    queryFn: () => timeOffRequestsService.listOverlaps(userId as string, startDate, endDate, department),
    enabled,
  });
};
