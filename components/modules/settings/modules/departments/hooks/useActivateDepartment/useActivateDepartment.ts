import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import type { UnitPlacement } from "@/models/archive";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useInvalidateDepartmentsQuery } from "@/components/modules/settings/modules/departments/hooks/useInvalidateDepartmentsQuery/useInvalidateDepartmentsQuery";
import { activateDepartmentAction } from "@/components/modules/settings/modules/departments/actions/activateDepartmentAction/activateDepartmentAction";

/** `restoreUnitIds`: the archived sub-units that come back with the department. */
export type ActivateDepartmentInput = { id: string; restoreUnitIds?: string[]; placement?: UnitPlacement };

export const useActivateDepartment = () => {
  const t = useTranslations("structure.departments");
  const invalidate = useInvalidateDepartmentsQuery();

  return useMutation({
    mutationFn: async ({ id, restoreUnitIds, placement }: ActivateDepartmentInput) => {
      const result = await activateDepartmentAction(id, restoreUnitIds, placement);
      if (result.status === ActionStatus.ERROR) {
        throw new Error(result.errorMessage ?? t("errors.activate"));
      }
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
