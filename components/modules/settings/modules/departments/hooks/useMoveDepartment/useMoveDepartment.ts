import { moveDepartmentAction } from "@/components/modules/settings/modules/departments/actions/moveDepartmentAction";
import { useUnitMutation } from "@/components/modules/settings/shared/unitLifecycle";

export const useMoveDepartment = () =>
  useUnitMutation("departments", {
    send: ({ id, parentId }: { id: string; parentId: string | null }) => moveDepartmentAction(id, { parentId }),
    rereadOnRefusal: true,
  });
