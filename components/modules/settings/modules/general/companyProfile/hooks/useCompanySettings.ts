import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ActionStatus } from "@/components/models/ActionStatus";
import { companySettingsService } from "@/components/modules/settings/modules/general/companyProfile/services/companySettingsService";
import {
  updateCompanyGeneralAction,
  updateCompanySettingsAction,
} from "@/components/modules/settings/modules/general/companyProfile/actions/companyActions";
import type { UpdateCompanyGeneralRequest, UpdateCompanySettingsRequest } from "@/api/modules/company/dto/CompanyDTO";

const COMPANY_SETTINGS_KEY = ["company", "settings"] as const;

export const useCompanySettings = () =>
  useQuery({
    queryKey: COMPANY_SETTINGS_KEY,
    queryFn: () => companySettingsService.get(),
  });

export const useUpdateCompanySettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: UpdateCompanySettingsRequest) => {
      const result = await updateCompanySettingsAction(body);
      if (result.status === ActionStatus.ERROR) {
        throw new Error(result.errorMessage || "Failed to update company settings");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: COMPANY_SETTINGS_KEY });
    },
  });
};

/** The Company page's save. The caller refreshes the company the app shell holds. */
export const useUpdateCompanyGeneral = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: UpdateCompanyGeneralRequest) => {
      const result = await updateCompanyGeneralAction(body);
      if (result.status === ActionStatus.ERROR || !result.data) {
        throw new Error(result.errorMessage || "Failed to update the company");
      }
      return result.data;
    },
    onSuccess: (saved, body) => {
      queryClient.setQueryData(COMPANY_SETTINGS_KEY, saved.settings);
      // Everybody's days off follow the default calendar and the working week.
      if (body.holidayCalendar || body.settings) void queryClient.invalidateQueries();
    },
  });
};
