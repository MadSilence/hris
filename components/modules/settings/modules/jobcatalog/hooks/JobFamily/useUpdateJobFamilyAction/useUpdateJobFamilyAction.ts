import { useMutation } from "@tanstack/react-query";
import type { UpdateJobFamilyActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/updateJobFamilyAction";
import { updateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/updateJobFamilyAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useUpdateJobFamilyAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: UpdateJobFamilyActionInput) => updateJobFamilyAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
