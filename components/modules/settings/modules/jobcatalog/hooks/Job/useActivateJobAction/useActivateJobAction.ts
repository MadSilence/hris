import { useMutation } from "@tanstack/react-query";
import type { ActivateJobActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/Job/activateJobAction";
import { activateJobAction } from "@/components/modules/settings/modules/jobcatalog/actions/Job/activateJobAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useActivateJobAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: ActivateJobActionInput) => activateJobAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
