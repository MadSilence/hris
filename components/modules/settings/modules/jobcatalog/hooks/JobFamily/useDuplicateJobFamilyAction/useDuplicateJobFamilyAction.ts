import { useMutation } from "@tanstack/react-query";
import type { DuplicateJobFamilyActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/duplicateJobFamilyAction";
import { duplicateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/duplicateJobFamilyAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useDuplicateJobFamilyAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: DuplicateJobFamilyActionInput) => duplicateJobFamilyAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
