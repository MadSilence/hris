import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { departmentQueryKeys } from "@/components/modules/settings/modules/departments/utils/departmentQueryKeys";
import { departmentsService } from "@/components/modules/settings/modules/departments/services/departmentsService/departmentsService";

export const useDepartmentTree = (includeArchived = false) => {
  return useQuery({
    queryKey: departmentQueryKeys.tree(includeArchived),
    queryFn: () => departmentsService.tree(true, includeArchived),
    // Turning "Show archived" on or off keeps the chart drawn while the other set loads.
    placeholderData: keepPreviousData,
  });
};
