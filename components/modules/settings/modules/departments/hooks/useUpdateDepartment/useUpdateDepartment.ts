import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateDepartmentsQuery } from "@/components/modules/settings/modules/departments/hooks/useInvalidateDepartmentsQuery/useInvalidateDepartmentsQuery";
import {
  updateDepartmentAction,
  type UpdateDepartmentActionInput,
} from "@/components/modules/settings/modules/departments/actions/updateDepartmentAction/updateDepartmentAction";

export const useUpdateDepartment = () => {
  const invalidate = useInvalidateDepartmentsQuery();

  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: string } & UpdateDepartmentActionInput) => {
      const result = await updateDepartmentAction(id, payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
    // A refusal can mean somebody else saved first: what is typed keeps the version it started from, and the next edit
    // starts from the current one.
    onError: () => invalidate(),
  });
};
