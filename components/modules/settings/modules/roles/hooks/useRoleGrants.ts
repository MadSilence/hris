import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { rolesQueryKeys } from "@/components/modules/settings/modules/roles/utils/rolesQueryKeys";
import { useInvalidateAccessQuery } from "@/components/auth/useAccess";
import { UnauthorizedError } from "@/components/clients/exceptions";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { withStepUp } from "@/components/modules/mfa/stepUp";

/** One of a role's two grids: loaded, and saved as a full replace. */
export function useRoleGrants<Grants, Save extends object>(roleId: string, path: string, queryKey: QueryKey) {
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  const invalidateAccess = useInvalidateAccessQuery();

  const query = useQuery<Grants>({
    queryKey,
    enabled: Boolean(roleId),
    queryFn: async () => internalApiClient.get<Grants>(`/roles/${roleId}/${path}`),
  });

  const mutation = useMutation<void, Error, Save>({
    // Changing who administers, or a sensitive field, asks "confirm it is you" first.
    mutationFn: async (payload) =>
      withStepUp(() => internalApiClient.put<void, Save>(`/roles/${roleId}/${path}`, payload)),
    onSuccess: async () => {
      // The save bumped the role's version, which both grids and the roles list carry — refetch all
      // three, or the next save from any of them would send the old number and be refused.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rolesQueryKeys.rolePermissions(roleId) }),
        queryClient.invalidateQueries({ queryKey: rolesQueryKeys.roleFieldAccess(roleId) }),
        queryClient.invalidateQueries({ queryKey: rolesQueryKeys.roles(), exact: true }),
      ]);
      // The saver's own access may have changed. This also drops the cached ETag, or the refetch
      // would answer 304 and keep the old access.
      await invalidateAccess();
    },
    onError: async (error) => {
      // A 401 here means our own snapshot is stale, not that the session died: the route already
      // swapped the token cookie. Re-read access; the API client decides whether a 401 is a logout.
      if (error instanceof UnauthorizedError) {
        await invalidateAccess();
      }
      // The page keeps what was changed and needs what the colleague saved.
      if (isSavedElsewhere(error)) await queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    ...query,
    save: mutation.mutateAsync,
    saving: mutation.isPending,
    saveError: mutation.error,
  };
}
