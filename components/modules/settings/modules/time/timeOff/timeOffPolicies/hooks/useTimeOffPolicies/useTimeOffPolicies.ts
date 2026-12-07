import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getTimeOffPoliciesQueryKey,
  TIME_OFF_QUERY_KEY,
} from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

export const useTimeOffPolicies = () => {
  return useQuery({
    queryKey: getTimeOffPoliciesQueryKey(),
    queryFn: () => timeOffPoliciesService.list(),
    // The profile's Time Off tab mounts three observers of this key; with a staleTime of 0 each would refetch.
    staleTime: 5 * 60 * 1000,
  });
};

export const useInvalidateTimeOffPoliciesQuery = () => {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({
      queryKey: [TIME_OFF_QUERY_KEY, "policies"],
    });
  };
};
