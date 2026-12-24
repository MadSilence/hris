"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  chooseOverviewNumbersAction,
  copyReadyReportAction,
  createReportAction,
  deleteReportAction,
  duplicateReportAction,
  publishReportAction,
  revokeReportPublicationAction,
  shareReportAction,
  updateReportAction,
  updateReportShareAction,
} from "@/components/modules/reports/actions";
import { reportQueryKeys } from "./reportQueryKeys";

export const useCreateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Parameters<typeof createReportAction>[0]) => unwrapAction(await createReportAction(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.list }),
  });
};

/** A changed definition refreshes the report, its runs and the list. */
export const useUpdateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Parameters<typeof updateReportAction>[0]) => unwrapAction(await updateReportAction(input)),
    onSuccess: (report) => {
      queryClient.setQueryData(reportQueryKeys.report(report.id), report);
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.savedRuns(report.id) });
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.list });
    },
  });
};

/** A deleted report's own queries are dropped, not refetched — they would only answer "not found". */
export const useDeleteReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => unwrapAction(await deleteReportAction(id)),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: reportQueryKeys.report(id) });
      queryClient.removeQueries({ queryKey: reportQueryKeys.savedRuns(id) });
      queryClient.removeQueries({ queryKey: reportQueryKeys.shares(id) });
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.list });
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot });
    },
  });
};

/** "Duplicate" or "Save a copy": the copy is the caller's, and the answer is the copy. */
export const useDuplicateReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => unwrapAction(await duplicateReportAction(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.list }),
  });
};

/** A ready report saved as the caller's own — the copy Share and publishing work on. The answer is the copy itself. */
export const useCopyReadyReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (key: string) => unwrapAction(await copyReadyReportAction(key)),
    onSuccess: (copy) => {
      queryClient.setQueryData(reportQueryKeys.report(copy.id), copy);
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.list });
    },
  });
};

/** The answer carries the new four already counted, so it replaces the plaque's read. */
export const useChooseOverviewNumbers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Parameters<typeof chooseOverviewNumbersAction>[0]) =>
      unwrapAction(await chooseOverviewNumbersAction(input)),
    onSuccess: (overview) => queryClient.setQueryData(reportQueryKeys.overview, overview),
  });
};

/** Sharing changes the share list, the report's `shared` mark and the recipients' lists. */
const useInvalidateShares = () => {
  const queryClient = useQueryClient();
  return (id: string) => {
    void queryClient.invalidateQueries({ queryKey: reportQueryKeys.shares(id) });
    void queryClient.invalidateQueries({ queryKey: reportQueryKeys.report(id) });
    void queryClient.invalidateQueries({ queryKey: reportQueryKeys.list });
  };
};

export const useShareReport = () => {
  const invalidate = useInvalidateShares();
  return useMutation({
    mutationFn: async (input: Parameters<typeof shareReportAction>[0]) => unwrapAction(await shareReportAction(input)),
    onSuccess: (_data, input) => invalidate(input.id),
  });
};

export const useUpdateReportShare = () => {
  const invalidate = useInvalidateShares();
  return useMutation({
    mutationFn: async (input: Parameters<typeof updateReportShareAction>[0]) =>
      unwrapAction(await updateReportShareAction(input)),
    onSuccess: (_data, input) => invalidate(input.id),
  });
};

/** The answer carries the link's token, shown once — the caller keeps it for the screen that shows it. */
export const usePublishReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Parameters<typeof publishReportAction>[0]) => unwrapAction(await publishReportAction(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot }),
  });
};

export const useRevokeReportPublication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (publicationId: string) => unwrapAction(await revokeReportPublicationAction(publicationId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot }),
  });
};
