"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CompanyExportCreateRequest, CompanyExportDTO, CompanyExportsDTO } from "@/api/modules/companyExport/dto";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { saveResponse } from "@/components/ui/ExportDataModal";
import { showError } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { FilterDTO } from "@/models/user/fields";
import { createCompanyExportAction, retryCompanyExportAction } from "./companyExportActions";

const LIST = ["COMPANY_EXPORTS", "list"] as const;

/** While a file is being made the list asks again: the job has nothing to push its end with. */
export const useCompanyExports = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<CompanyExportsDTO>({
    queryKey: LIST,
    queryFn: () => internalApiClient.get<CompanyExportsDTO>("/company-exports"),
    refetchInterval: (query) => (query.state.data?.exports.some((row) => row.status === "RUNNING") ? 2000 : false),
  });
};

/** How many people the filter leaves. */
export const useCompanyExportPeople = (filters: FilterDTO[]) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<{ count: number }>({
    queryKey: ["COMPANY_EXPORTS", "people", filters],
    queryFn: () => internalApiClient.post<{ count: number }>("/company-exports/people", { filters }),
    placeholderData: keepPreviousData,
  });
};

const useListRefresh = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: LIST });
};

export const useCreateCompanyExport = () => {
  const refresh = useListRefresh();
  return useMutation<CompanyExportDTO, Error, CompanyExportCreateRequest>({
    mutationFn: async (request) => unwrapAction(await createCompanyExportAction(request)),
    onSuccess: refresh,
  });
};

export const useRetryCompanyExport = () => {
  const refresh = useListRefresh();
  return useMutation<CompanyExportDTO, Error, string>({
    mutationFn: async (id) => unwrapAction(await retryCompanyExportAction(id)),
    onError: showError,
    onSettled: refresh,
  });
};

export const useDownloadCompanyExport = () => {
  const { internalApiClient } = useAppDataContext();
  const refresh = useListRefresh();
  return useMutation<void, Error, CompanyExportDTO>({
    mutationFn: async (row) =>
      saveResponse(await internalApiClient.fetch(`/company-exports/${row.id}/file`, { method: "GET" }), `export.${row.format.toLowerCase()}`),
    onError: (error) => {
      showError(error);
      void refresh();
    },
  });
};
