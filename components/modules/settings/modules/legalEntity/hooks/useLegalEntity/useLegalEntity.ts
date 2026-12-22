import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { InternalApiClient } from "@/components/clients/apiClient";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { LegalEntity } from "@/models/legalEntity";

export const LEGAL_ENTITIES_QUERY_KEY = "LEGAL_ENTITIES_QUERY_KEY";

const getLegalEntities = async (
  apiClient: InternalApiClient
): Promise<LegalEntity[]> =>
  apiClient.get<LegalEntity[]>("/legal-entity");

export const useLegalEntity = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<LegalEntity[]>({
    queryKey: [LEGAL_ENTITIES_QUERY_KEY],
    queryFn: () => getLegalEntities(internalApiClient),
    enabled,
  });
};

export const useInvalidateLegalEntityQuery = () => {
  const queryClient = useQueryClient();

  /** Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. */
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [LEGAL_ENTITIES_QUERY_KEY] }),
      queryClient.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, "legalEntities"] }),
    ]);
};
