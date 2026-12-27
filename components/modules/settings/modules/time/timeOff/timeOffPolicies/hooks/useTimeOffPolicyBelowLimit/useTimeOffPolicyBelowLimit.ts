import { useQuery } from "@tanstack/react-query";
import { getTimeOffPolicyBelowLimitQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

/** Asked each time the page opens: a request may have been decided since. */
export const useTimeOffPolicyBelowLimit = (policyId: string) =>
  useQuery({
    queryKey: getTimeOffPolicyBelowLimitQueryKey(policyId),
    queryFn: () => timeOffPoliciesService.belowLimit(policyId),
    staleTime: 0,
  });
