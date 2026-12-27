import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery } from "@tanstack/react-query";
import { InternalApiClient } from "@/components/clients/apiClient";
import { UNIT_LIST } from "@/components/modules/settings/shared/unitLifecycle";
import { LegalEntity } from "@/models/legalEntity";

const getLegalEntities = async (
  apiClient: InternalApiClient
): Promise<LegalEntity[]> =>
  apiClient.get<LegalEntity[]>("/legal-entity");

export const useLegalEntity = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<LegalEntity[]>({
    queryKey: [UNIT_LIST["legal-entities"]],
    queryFn: () => getLegalEntities(internalApiClient),
    enabled,
  });
};
