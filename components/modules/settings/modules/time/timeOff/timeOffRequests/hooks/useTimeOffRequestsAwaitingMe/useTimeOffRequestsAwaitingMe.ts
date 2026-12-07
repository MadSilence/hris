import { useQuery } from "@tanstack/react-query";
import { getTimeOffRequestsAwaitingMeQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/services/timeOffRequestsService";

/** What is waiting for my decision, findable even after the approver clears their inbox. */
export const useTimeOffRequestsAwaitingMe = () => {
  return useQuery({
    queryKey: getTimeOffRequestsAwaitingMeQueryKey(),
    queryFn: () => timeOffRequestsService.listAwaitingMe(),
    staleTime: 30 * 1000,
  });
};
