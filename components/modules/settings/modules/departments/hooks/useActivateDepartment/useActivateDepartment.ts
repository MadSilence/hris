import { useMutation } from "@tanstack/react-query";
import type { UnitPlacement } from "@/models/archive";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateDepartmentsQuery } from "@/components/modules/settings/modules/departments/hooks/useInvalidateDepartmentsQuery/useInvalidateDepartmentsQuery";
import { activateDepartmentAction } from "@/components/modules/settings/modules/departments/actions/activateDepartmentAction/activateDepartmentAction";

/** `restoreUnitIds`: the archived sub-units that come back with the department. */
export type ActivateDepartmentInput = { id: string; restoreUnitIds?: string[]; placement?: UnitPlacement };

export const useActivateDepartment = () => {
  const invalidate = useInvalidateDepartmentsQuery();

  return useMutation({
    mutationFn: async ({ id, restoreUnitIds, placement }: ActivateDepartmentInput) => {
      const result = await activateDepartmentAction(id, restoreUnitIds, placement);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
