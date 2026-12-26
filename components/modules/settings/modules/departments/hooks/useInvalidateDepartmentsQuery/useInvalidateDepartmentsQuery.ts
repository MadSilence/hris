import { useQueryClient } from "@tanstack/react-query";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { DEPARTMENTS_QUERY_KEY } from "@/components/modules/settings/modules/departments/utils/departmentQueryKeys";

export const useInvalidateDepartmentsQuery = () => {
  const queryClient = useQueryClient();
  /** Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. */
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [DEPARTMENTS_QUERY_KEY] }),
      queryClient.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, "departments"] }),
    ]);
};
