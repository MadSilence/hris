import { useQuery } from "@tanstack/react-query";
import type { SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { getTimeOffPolicyChangeImpactQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

/** What saving the policy as edited would touch. Read again each time: somebody may file leave meanwhile. */
export const useTimeOffPolicyChangeImpact = (policyId: string, edited: SaveTimeOffPolicyRequest) =>
  useQuery({
    queryKey: getTimeOffPolicyChangeImpactQueryKey(policyId, JSON.stringify(edited)),
    queryFn: () => timeOffPoliciesService.changeImpact(policyId, edited),
    staleTime: 0,
  });
