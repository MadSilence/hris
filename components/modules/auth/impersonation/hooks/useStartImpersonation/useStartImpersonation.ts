import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { internalApiClient } from "@/components/clients/apiClient";
import { accessQueryKeys } from "@/components/auth/accessQueryKeys";
import { clearPermissionsStorage } from "@/components/auth/permissionsStorage";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";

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
    mutationFn: ({ targetUserId }: { targetUserId: string }) =>
      internalApiClient.post<StartResponse>("/auth/impersonate/start", { targetUserId }),

    onSuccess: async (result) => {
      clearPermissionsStorage();
      clearCurrentUserCache();

      setIdentity({
        id: result.subjectId,
        impersonating: true,
        actorId: result.actorId,
        subjectId: result.subjectId,
      });

      // The new person's rights first: refetched together with the rest, the screens still ask for what only the
      // account's own rights allow, and each refusal lands in the log as an attempt.
      queryClient.removeQueries({ type: "inactive" });
      await queryClient.invalidateQueries({ queryKey: accessQueryKeys.meAccess() });
      // The rights reach the screens a task later, and only then do they stop asking.
      await new Promise((resolve) => setTimeout(resolve, 0));

      router.push("/organization/people");
      router.refresh();
      await queryClient.invalidateQueries();
    },
  });
}
