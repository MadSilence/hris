import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery } from "@tanstack/react-query";
import { InternalApiClient } from "@/components/clients/apiClient";
import { UNIT_LIST } from "@/components/modules/settings/shared/unitLifecycle";
import { Office } from "@/models/office";

const getOffices = async (
  apiClient: InternalApiClient
): Promise<Office[]> =>
  apiClient.get<Office[]>("/office");

export const useOffice = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<Office[]>({
    queryKey: [UNIT_LIST.offices],
    queryFn: () => getOffices(internalApiClient),
    enabled,
  });
};
