import { useMutation } from "@tanstack/react-query";
import type { CreateOfficeActionInput } from "@/components/modules/settings/modules/office/actions/createOfficeAction";
import { createOfficeAction } from "@/components/modules/settings/modules/office/actions/createOfficeAction";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";

export const useCreateOfficeAction = () => {
  const invalidate = useRefreshUnits("offices");

  return useMutation({
    mutationFn: (payload: CreateOfficeActionInput) =>
      createOfficeAction(payload),
    onSuccess: () => {
      invalidate();
    },
  });
};
