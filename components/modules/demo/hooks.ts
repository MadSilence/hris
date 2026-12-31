"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { CompanyState, GoLivePreview, GoLiveStatus, TrialView } from "@/models/demo";

export const demoQueryKeys = {
  state: ["COMPANY_STATE"] as const,
  goLive: ["GO_LIVE"] as const,
  preview: ["GO_LIVE_PREVIEW"] as const,
  trial: ["TRIAL"] as const,
};

/** Whether the company is a demo, in its trial, read-only — for the banner and the demo's limits. */
export const useCompanyState = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<CompanyState>({
    queryKey: demoQueryKeys.state,
    queryFn: () => internalApiClient.get<CompanyState>("/company/state"),
    staleTime: 60_000,
  });
};

/** True only once the state says so: an unknown state shows no demo limits. */
export const useIsDemo = (): boolean => useCompanyState().data?.isDemo === true;

/** Where going live stands: read often while the job runs, and now and then while it waits, which may take days. */
export const useGoLiveStatus = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<GoLiveStatus | null>({
    queryKey: demoQueryKeys.goLive,
    queryFn: async () => (await internalApiClient.get<GoLiveStatus | null>("/go-live")) ?? null,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "ACTIVATED" || status === "RUNNING") return 3_000;
      return status === "REQUESTED" ? 60_000 : false;
    },
  });
};

export const useGoLivePreview = (enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<GoLivePreview>({
    queryKey: demoQueryKeys.preview,
    queryFn: () => internalApiClient.get<GoLivePreview>("/go-live/preview"),
    enabled,
  });
};

/**
 * The trial as an admin who may manage billing sees it — Settings › Subscription and the banner's ask. Off for
 * everyone else: the backend refuses them, and they see nothing of the trial.
 */
export const useTrial = (enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TrialView | null>({
    queryKey: demoQueryKeys.trial,
    queryFn: async () => (await internalApiClient.get<TrialView | null>("/billing/trial")) ?? null,
    enabled,
    staleTime: 60_000,
  });
};

export const useInvalidateDemo = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: demoQueryKeys.state }),
      queryClient.invalidateQueries({ queryKey: demoQueryKeys.goLive }),
      queryClient.invalidateQueries({ queryKey: demoQueryKeys.preview }),
      queryClient.invalidateQueries({ queryKey: demoQueryKeys.trial }),
    ]);
};
