import type { PersonPurpose } from "@/api/modules/provider/providerService";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { SharedProvider } from "@/models/identity";

type RoundTrip = {
  purpose: PersonPurpose;
  provider: SharedProvider;
  returnTo: string;
  /** Where a failed round trip comes back to, when that is another page. */
  backTo?: string;
};

/** Leaves the page for Google or Microsoft. Rejects, and stays, when the round trip cannot be started. */
export const useLeaveForProvider = () => {
  const { internalApiClient } = useAppDataContext();
  return async (trip: RoundTrip): Promise<void> => {
    const { redirectUrl } = await internalApiClient.post<{ redirectUrl: string }>("/auth/provider/person", trip);
    window.location.assign(redirectUrl);
  };
};
