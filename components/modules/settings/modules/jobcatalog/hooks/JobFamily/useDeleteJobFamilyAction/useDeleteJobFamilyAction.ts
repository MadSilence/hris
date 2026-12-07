import { useMutation } from "@tanstack/react-query";
import type { DeleteJobFamilyActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/deleteJobFamilyAction";
import { deleteJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/deleteJobFamilyAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useDeleteJobFamilyAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: DeleteJobFamilyActionInput) => deleteJobFamilyAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
