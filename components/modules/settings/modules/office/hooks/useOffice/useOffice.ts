import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { InternalApiClient } from "@/components/clients/apiClient";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { Office } from "@/models/office";

export const OFFICES_QUERY_KEY = "OFFICES_QUERY_KEY";

const getOffices = async (
  apiClient: InternalApiClient
): Promise<Office[]> =>
  apiClient.get<Office[]>("/office");

export const useOffice = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<Office[]>({
    queryKey: [OFFICES_QUERY_KEY],
    queryFn: () => getOffices(internalApiClient),
    enabled,
  });
};

export const useInvalidateOfficeQuery = () => {
  const queryClient = useQueryClient();

  /** Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. */
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [OFFICES_QUERY_KEY] }),
      queryClient.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, "offices"] }),
    ]);
};
