import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import { useInvalidateTimeOffPolicyAssignmentsQuery } from "@/components/modules/timeOff/data/useTimeOffPolicyAssignments";
import {
  createTimeOffPolicyAssignmentAction,
  type CreateTimeOffPolicyAssignmentActionInput,
} from "@/components/modules/timeOff/data/createTimeOffPolicyAssignmentAction";

export const useCreateTimeOffPolicyAssignment = () => {
  const invalidateAssignments = useInvalidateTimeOffPolicyAssignmentsQuery();
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: CreateTimeOffPolicyAssignmentActionInput) => {
      const result = await createTimeOffPolicyAssignmentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_, variables) => {
      invalidateAssignments(variables.policyId);
      // Leave can change policy, or go, with it.
      void invalidateLeave();
    },
  });
};
