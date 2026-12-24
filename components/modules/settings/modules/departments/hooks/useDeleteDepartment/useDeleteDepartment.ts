import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateDepartmentsQuery } from "@/components/modules/settings/modules/departments/hooks/useInvalidateDepartmentsQuery/useInvalidateDepartmentsQuery";
import { deleteDepartmentAction } from "@/components/modules/settings/modules/departments/actions/deleteDepartmentAction/deleteDepartmentAction";

export const useDeleteDepartment = () => {
  const invalidate = useInvalidateDepartmentsQuery();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const result = await deleteDepartmentAction(id);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
