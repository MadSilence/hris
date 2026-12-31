"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { updateCompanyOvertimeAction } from "@/components/modules/salary/actions/salaryActions";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { CompanyOvertime, CompanyOvertimeChange } from "@/models/salary";
import { salaryQueryKeys } from "./salaryQueryKeys";

export const useCompanyOvertime = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<CompanyOvertime>({
    queryKey: salaryQueryKeys.companyOvertime,
    queryFn: () => internalApiClient.get<CompanyOvertime>("/company/overtime-rule"),
  });
};

/** Everybody without terms of their own follows the rule, so every salary read is made again. */
export const useUpdateCompanyOvertime = () => {
  const client = useQueryClient();
  return useMutation<CompanyOvertime, Error, CompanyOvertimeChange>({
    mutationFn: async (input) => unwrapAction(await updateCompanyOvertimeAction(input)),
    onSuccess: (saved) => {
      client.setQueryData(salaryQueryKeys.companyOvertime, saved);
      void client.invalidateQueries({ queryKey: salaryQueryKeys.root });
    },
    // The form keeps what was typed; without the colleague's version every further Save would be refused too.
    onError: (refusal) =>
      isSavedElsewhere(refusal) ? client.invalidateQueries({ queryKey: salaryQueryKeys.companyOvertime }) : undefined,
  });
};
