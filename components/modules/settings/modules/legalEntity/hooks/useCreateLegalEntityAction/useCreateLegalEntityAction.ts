import { useMutation } from "@tanstack/react-query";
import type { CreateLegalEntityActionInput } from "@/components/modules/settings/modules/legalEntity/actions/createLegalEntityAction";
import { createLegalEntityAction, } from "@/components/modules/settings/modules/legalEntity/actions/createLegalEntityAction";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";

export const useCreateLegalEntityAction = () => {
  const invalidate = useRefreshUnits("legal-entities");

  return useMutation({
    mutationFn: (payload: CreateLegalEntityActionInput) =>
      createLegalEntityAction(payload),
    onSuccess: () => {
      invalidate();
    },
  });
};
