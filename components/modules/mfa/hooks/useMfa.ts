"use client";

import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { MfaStatusDTO, SecuritySettingsDTO, TwoStepCoveragePageDTO, TwoStepCoveredPersonDTO } from "@/api/modules/mfa/dto";

export const MFA_STATUS_QK = ["MFA_STATUS"] as const;
export const SECURITY_SETTINGS_QK = ["SECURITY_SETTINGS"] as const;
export const SECURITY_COVERAGE_QK = ["SECURITY_COVERAGE"] as const;

/** The reader's own two-step sign-in. */
export const useMfaStatus = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<MfaStatusDTO>({
    queryKey: MFA_STATUS_QK,
    queryFn: () => internalApiClient.get<MfaStatusDTO>("/auth/mfa"),
    enabled,
  });
};

export const useInvalidateMfaStatus = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MFA_STATUS_QK });
};

/** Settings → Security. */
export const useSecuritySettings = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SecuritySettingsDTO>({
    queryKey: SECURITY_SETTINGS_QK,
    queryFn: () => internalApiClient.get<SecuritySettingsDTO>("/company/security-settings"),
  });
};

/**
 * Who the two-step requirement covers, and whether each has a factor (B3) — a roster, paged by first name, searched
 * by `q` (debounced by the caller). The same data as the People table's Two-step login column.
 */
export const useSecurityCoverage = (q: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  const query = useInfiniteQuery<TwoStepCoveragePageDTO>({
    queryKey: [...SECURITY_COVERAGE_QK, q],
    placeholderData: keepPreviousData,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => {
      const search = new URLSearchParams();
      if (q) search.set("q", q);
      if (pageParam) search.set("cursor", pageParam as string);
      search.set("limit", "100");
      return internalApiClient.get<TwoStepCoveragePageDTO>(`/company/security-settings/coverage?${search.toString()}`);
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled,
  });
  const items: TwoStepCoveredPersonDTO[] = query.data?.pages.flatMap((p) => p.items) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;
  const limited = query.data?.pages[0]?.limited ?? false;
  return { ...query, items, total, limited };
};
