import {
  updateDepartmentAction,
  type UpdateDepartmentActionInput,
} from "@/components/modules/settings/modules/departments/actions/updateDepartmentAction/updateDepartmentAction";
import { useUnitMutation } from "@/components/modules/settings/shared/unitLifecycle";

/** After a refusal what is typed keeps the version it started from, and the next edit starts from the current one. */
export const useUpdateDepartment = () =>
  useUnitMutation("departments", {
    send: ({ id, ...payload }: { id: string } & UpdateDepartmentActionInput) => updateDepartmentAction(id, payload),
    rereadOnRefusal: true,
  });
