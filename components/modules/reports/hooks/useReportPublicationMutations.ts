"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import {
  changeReportPublicationEndAction,
  restoreReportPublicationAction,
} from "@/components/modules/reports/actions";
import { reportQueryKeys } from "./reportQueryKeys";

const unwrap = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) {
    const error = new Error(result.errorMessage ?? "") as Error & { code?: string };
    error.code = result.code;
    throw error;
  }
  return result.data as T;
};

export const useChangeReportPublicationEnd = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Parameters<typeof changeReportPublicationEndAction>[0]) =>
      unwrap(await changeReportPublicationEndAction(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot }),
  });
};

export const useRestoreReportPublication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (publicationId: string) => unwrap(await restoreReportPublicationAction(publicationId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot }),
  });
};
