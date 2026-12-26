"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  changeReportPublicationEndAction,
  restoreReportPublicationAction,
} from "@/components/modules/reports/actions";
import { reportQueryKeys } from "./reportQueryKeys";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useChangeReportPublicationEnd = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Parameters<typeof changeReportPublicationEndAction>[0]) =>
      unwrapAction(await changeReportPublicationEndAction(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot }),
  });
};

export const useRestoreReportPublication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (publicationId: string) => unwrapAction(await restoreReportPublicationAction(publicationId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportQueryKeys.publicationsRoot }),
  });
};
