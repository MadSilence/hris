"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useImpersonationContext } from "@/components/providers/ImpersonationProvider";
import type { SignInOverviewDTO } from "@/api/modules/identity/services";
import type { IdentityConnectionDTO, IdpGroupDTO, ScimTokenDTO } from "@/api/modules/identity/dto";

export const identityQueryKeys = {
  connection: () => ["IDENTITY_CONNECTION"] as const,
  tokens: () => ["IDENTITY_SCIM_TOKENS"] as const,
  groups: () => ["IDENTITY_GROUPS"] as const,
};

export const SIGN_IN_OVERVIEW_QK = ["ME", "SIGN_IN"] as const;

/** The person's own ways to log in. Somebody acting as them sees none. */
export const useSignInOverview = () => {
  const { internalApiClient } = useAppDataContext();
  const { isImpersonating } = useImpersonationContext();
  return useQuery<SignInOverviewDTO>({
    queryKey: SIGN_IN_OVERVIEW_QK,
    queryFn: () => internalApiClient.get<SignInOverviewDTO>("/me/sign-in"),
    enabled: !isImpersonating,
  });
};

export const useIdentityConnection = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<IdentityConnectionDTO>({
    queryKey: identityQueryKeys.connection(),
    queryFn: () => internalApiClient.get<IdentityConnectionDTO>("/settings/identity/connection"),
    enabled,
  });
};

export const useScimTokens = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ScimTokenDTO[]>({
    queryKey: identityQueryKeys.tokens(),
    queryFn: () => internalApiClient.get<ScimTokenDTO[]>("/settings/identity/scim-tokens"),
    enabled,
  });
};

export const useIdpGroups = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<IdpGroupDTO[]>({
    queryKey: identityQueryKeys.groups(),
    queryFn: () => internalApiClient.get<IdpGroupDTO[]>("/settings/identity/groups"),
    enabled,
  });
};

export const useInvalidateIdentity = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: identityQueryKeys.connection() }),
      queryClient.invalidateQueries({ queryKey: identityQueryKeys.tokens() }),
      queryClient.invalidateQueries({ queryKey: identityQueryKeys.groups() }),
    ]);
};
