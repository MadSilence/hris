import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateDepartmentsQuery } from "@/components/modules/settings/modules/departments/hooks/useInvalidateDepartmentsQuery/useInvalidateDepartmentsQuery";
import {
  createDepartmentAction,
  type CreateDepartmentActionInput,
} from "@/components/modules/settings/modules/departments/actions/createDepartmentAction/createDepartmentAction";

export const useCreateDepartment = () => {
  const invalidate = useInvalidateDepartmentsQuery();

  return useMutation({
    mutationFn: async (payload: CreateDepartmentActionInput) => {
      const result = await createDepartmentAction(payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
