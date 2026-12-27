import { UNIT_LIST } from "@/components/modules/settings/shared/unitLifecycle";

export const departmentQueryKeys = {
  tree: (includeArchived: boolean) =>
    [UNIT_LIST.departments, "tree", includeArchived] as const,
};
