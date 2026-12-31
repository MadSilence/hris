import { useQuery } from "@tanstack/react-query";
import {
  assertTimeOffId,
  getTimeOffRequestsByUserQueryKey,
} from "@/components/modules/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/timeOff/requests/services/timeOffRequestsService";

type UseTimeOffRequestsByUserArgs = {
  userId: string;
  /** Only requests touching this year. */
  year?: number | null;
  /** Only requests in this status. */
  status?: string | null;
};

export const useTimeOffRequestsByUser = ({
  userId,
  year = null,
  status = null,
}: UseTimeOffRequestsByUserArgs) => {
  return useQuery({
    queryKey: getTimeOffRequestsByUserQueryKey(userId, { year, status }),
    queryFn: () => {
      assertTimeOffId(userId, "userId");
      return timeOffRequestsService.listByUserId(userId, { year, status });
    },
    enabled: Boolean(userId && userId !== "undefined"),
  });
};
