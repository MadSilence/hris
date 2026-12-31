import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getLeaveTypesQueryKey,
  TIME_OFF_QUERY_KEY,
} from "@/components/modules/timeOff/utils";
import { leaveTypesService } from "@/components/modules/timeOff/data/services/leaveTypesService";

export const useLeaveTypes = () => {
  return useQuery({
    queryKey: getLeaveTypesQueryKey(),
    queryFn: () => leaveTypesService.list(),
  });
};

export const useInvalidateLeaveTypesQuery = () => {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({
      queryKey: [TIME_OFF_QUERY_KEY, "leaveTypes"],
    });
  };
};
