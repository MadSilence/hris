import { useMutation } from "@tanstack/react-query";
import type { UpdateLegalEntityActionInput } from "@/components/modules/settings/modules/legalEntity/actions/updateLegalEntityAction";
import { updateLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/actions/updateLegalEntityAction";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";

export const useUpdateLegalEntityAction = () => {
  const invalidate = useRefreshUnits("legal-entities");

  return useMutation({
    mutationFn: (payload: UpdateLegalEntityActionInput) =>
      updateLegalEntityAction(payload),
    onSuccess: () => invalidate(),
  });
};
