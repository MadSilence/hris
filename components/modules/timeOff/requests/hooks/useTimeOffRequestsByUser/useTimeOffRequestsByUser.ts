import { useQuery } from "@tanstack/react-query";
import {
  assertTimeOffId,
  getTimeOffRequestsByUserQueryKey,
} from "@/components/modules/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/timeOff/requests/services/timeOffRequestsService";

export const useTimeOffRequestsByUser = ({ userId }: { userId: string }) => {
  return useQuery({
    queryKey: getTimeOffRequestsByUserQueryKey(userId),
    queryFn: () => {
      assertTimeOffId(userId, "userId");
      return timeOffRequestsService.listByUserId(userId);
    },
    enabled: Boolean(userId && userId !== "undefined"),
  });
};
