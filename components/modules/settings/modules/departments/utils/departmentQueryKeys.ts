import { UNIT_LIST } from "@/lib/queryKeys/units";

export const departmentQueryKeys = {
  tree: (includeArchived: boolean) =>
    [UNIT_LIST.departments, "tree", includeArchived] as const,
};
