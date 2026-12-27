import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useInvalidateTimeOffPolicyApprovalSettingsQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings";
import {
  updateTimeOffPolicyApprovalSettingsAction,
  type UpdateTimeOffPolicyApprovalSettingsActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/actions/updateTimeOffPolicyApprovalSettingsAction";

export const useUpdateTimeOffPolicyApprovalSettings = () => {
  const invalidateApprovalSettings =
    useInvalidateTimeOffPolicyApprovalSettingsQuery();
  const invalidatePolicies = useInvalidateTimeOffPoliciesQuery();

  return useMutation({
    mutationFn: async (
      payload: UpdateTimeOffPolicyApprovalSettingsActionInput
    ) => {
      const result = await updateTimeOffPolicyApprovalSettingsAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_, variables) => {
      // The next save sends the policy's version back.
      invalidatePolicies();
      return invalidateApprovalSettings(variables.policyId);
    },
  });
};
