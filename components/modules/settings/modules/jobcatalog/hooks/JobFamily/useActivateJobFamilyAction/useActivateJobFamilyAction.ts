import { useMutation } from "@tanstack/react-query";
import type { ActivateJobFamilyActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/activateJobFamilyAction";
import { activateJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/activateJobFamilyAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useActivateJobFamilyAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: ActivateJobFamilyActionInput) => activateJobFamilyAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
