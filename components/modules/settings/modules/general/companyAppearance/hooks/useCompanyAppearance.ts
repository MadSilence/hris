import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { applyAccent } from "@/lib/theme/accent";
import { companyAppearanceService } from "@/components/modules/settings/modules/general/companyAppearance/services/companyAppearanceService";
import { updateCompanyAppearanceAction } from "@/components/modules/settings/modules/general/companyAppearance/actions/companyAppearanceActions";
import {
  deleteCompanyLogoAction,
  uploadCompanyLogoAction,
} from "@/components/modules/settings/modules/general/companyAppearance/actions/companyLogoActions";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import type { CompanyAppearance } from "@/models/company/CompanyAppearance";
import type { UpdateCompanyAppearanceRequest } from "@/api/modules/company/modules/appearance/dto";
import { ActionError } from "@/lib/errors/ActionError";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const COMPANY_APPEARANCE_QUERY_KEY = ["company", "appearance"] as const;

/** A file the backend will not take as a logo — its kind, size or bytes (CL00001–CL00005), not a failure of ours. */
export const isRefusedFile = (error: unknown): boolean =>
  error instanceof ActionError && /^CL0000[1-5]$/.test(error.code ?? "");

export const useCompanyAppearance = () =>
  useQuery({
    queryKey: COMPANY_APPEARANCE_QUERY_KEY,
    queryFn: () => companyAppearanceService.get(),
  });

const useInvalidateCompanyAppearance = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: COMPANY_APPEARANCE_QUERY_KEY });
};

/**
 * Saves the colour and the background. The accent is put on `<html>` by the root layout on the server, so the saved
 * colour has to be pushed into the live document: `applyAccent` sets it on that element directly instead of
 * `router.refresh()`, which would refetch the entire route tree to change one attribute.
 */
export const useUpdateCompanyAppearance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: UpdateCompanyAppearanceRequest): Promise<CompanyAppearance | undefined> => {
      const result = await updateCompanyAppearanceAction(body);
      unwrapAction(result);
      return result.data;
    },
    onSuccess: (data) => {
      if (!data) {
        void queryClient.invalidateQueries({ queryKey: COMPANY_APPEARANCE_QUERY_KEY });
        return;
      }
      queryClient.setQueryData(COMPANY_APPEARANCE_QUERY_KEY, data);
      applyAccent(document.documentElement, data.accent);
    },
    // The page keeps what was picked and needs what the colleague saved.
    onError: (refusal) =>
      isSavedElsewhere(refusal) ? queryClient.invalidateQueries({ queryKey: COMPANY_APPEARANCE_QUERY_KEY }) : undefined,
  });
};

/**
 * The company logo, uploaded or removed at once (no Save). The company is re-read so the sidebar shows the new logo,
 * and the appearance too: the server took the logo's colours on upload.
 */
export const useUploadCompanyLogo = () => {
  const { refreshCompany } = useCompanyData();
  const invalidate = useInvalidateCompanyAppearance();

  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.set("file", file);
      const result = await uploadCompanyLogoAction(form);
      unwrapAction(result);
    },
    onSuccess: async () => {
      await Promise.all([refreshCompany(), invalidate()]);
    },
  });
};

export const useDeleteCompanyLogo = () => {
  const { refreshCompany } = useCompanyData();
  const invalidate = useInvalidateCompanyAppearance();

  return useMutation({
    mutationFn: async () => {
      const result = await deleteCompanyLogoAction();
      unwrapAction(result);
    },
    onSuccess: async () => {
      await Promise.all([refreshCompany(), invalidate()]);
    },
  });
};
