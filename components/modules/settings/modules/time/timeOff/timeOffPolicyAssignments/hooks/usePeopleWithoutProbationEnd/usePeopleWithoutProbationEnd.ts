import { useQuery } from "@tanstack/react-query";
import { getPeopleWithoutProbationEndQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPolicyAssignmentsService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/services/timeOffPolicyAssignmentsService";

export const usePeopleWithoutProbationEnd = (policyId: string) =>
  useQuery({
    queryKey: getPeopleWithoutProbationEndQueryKey(policyId),
    queryFn: () => timeOffPolicyAssignmentsService.withoutProbationEnd(policyId),
    enabled: Boolean(policyId),
  });
