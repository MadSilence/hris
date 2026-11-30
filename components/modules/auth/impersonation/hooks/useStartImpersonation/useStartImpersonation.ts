import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { internalApiClient } from "@/components/clients/apiClient";
import { clearPermissionsStorage } from "@/components/auth/permissionsStorage";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { withStepUp } from "@/components/modules/mfa/stepUp";

type StartResponse = {
  ok: boolean;
  impersonating: boolean;
  actorId: string;
  subjectId: string;
};

export function useStartImpersonation() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setIdentity, clearCurrentUserCache } = useCurrentUser();

  return useMutation({
    mutationFn: async ({ targetUserId }: { targetUserId: string }) => {
      // No password to log in as somebody (O3, QA24): the server asks "confirm it is you" only when the person is a
      // protected account, and `withStepUp` answers that one case and replays the start.
      return withStepUp(() => internalApiClient.post<StartResponse>("/auth/impersonate/start", { targetUserId }));
    },

    onSuccess: (result) => {
      clearPermissionsStorage();
      void queryClient.invalidateQueries();
      clearCurrentUserCache();

      setIdentity({
        id: result.subjectId,
        impersonating: true,
        actorId: result.actorId,
        subjectId: result.subjectId,
      });

      router.push("/organization/people");
      router.refresh();
    },
  });
}
