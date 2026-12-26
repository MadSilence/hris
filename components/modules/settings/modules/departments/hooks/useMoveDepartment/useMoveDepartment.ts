import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateDepartmentsQuery } from "@/components/modules/settings/modules/departments/hooks/useInvalidateDepartmentsQuery/useInvalidateDepartmentsQuery";
import { moveDepartmentAction } from "@/components/modules/settings/modules/departments/actions/moveDepartmentAction";

export const useMoveDepartment = () => {
  const invalidate = useInvalidateDepartmentsQuery();

  return useMutation({
    mutationFn: async ({ id, parentId }: { id: string; parentId: string | null }) => {
      const result = await moveDepartmentAction(id, { parentId });
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
    // A refusal can mean somebody changed the tree first.
    onError: () => invalidate(),
  });
};
