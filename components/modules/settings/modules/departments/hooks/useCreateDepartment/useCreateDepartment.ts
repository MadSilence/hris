import { createDepartmentAction } from "@/components/modules/settings/modules/departments/actions/createDepartmentAction/createDepartmentAction";
import { useUnitMutation } from "@/components/modules/settings/shared/unitLifecycle";

export const useCreateDepartment = () => useUnitMutation("departments", { send: createDepartmentAction });
