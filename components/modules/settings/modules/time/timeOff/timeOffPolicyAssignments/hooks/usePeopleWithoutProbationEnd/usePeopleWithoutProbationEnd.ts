import { useQuery } from "@tanstack/react-query";
import { getPeopleWithoutProbationEndQueryKey } from "@/components/modules/timeOff/utils";
import { timeOffPolicyAssignmentsService } from "@/components/modules/timeOff/data/services/timeOffPolicyAssignmentsService";

export const usePeopleWithoutProbationEnd = (policyId: string) =>
  useQuery({
    queryKey: getPeopleWithoutProbationEndQueryKey(policyId),
    queryFn: () => timeOffPolicyAssignmentsService.withoutProbationEnd(policyId),
    enabled: Boolean(policyId),
  });
