import { useQuery } from "@tanstack/react-query";
import { departmentQueryKeys } from "@/components/modules/settings/modules/departments/utils/departmentQueryKeys";
import { departmentsService } from "@/components/modules/settings/modules/departments/services/departmentsService/departmentsService";

/**
 * The archived sub-units that could come back with the department. Asked only once Unarchive is pressed and always
 * fresh, so nothing is kept in the cache: the reader decides on what is true now.
 */
export const useDepartmentRestoreImpact = (id: string | null) =>
  useQuery({
    queryKey: departmentQueryKeys.restoreImpact(id),
    queryFn: () => departmentsService.restoreImpact(id as string),
    enabled: id !== null,
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  });
