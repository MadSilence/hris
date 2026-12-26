import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { automationQueryKeys } from "@/components/modules/automations/hooks";
import { formsQueryKeys } from "@/components/modules/forms/hooks/useFormsQueries";
import { USER_FIELDS_QK } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { ATTRIBUTE_GROUPS_QUERY_KEY } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { ProfileFields, ProfileFieldsRequest } from "@/models/attribute/profileFields";
import { saveProfileFieldsAction } from "../actions/profileFieldsActions";

export const PROFILE_FIELDS_QK = ["PROFILE_FIELDS"] as const;

export const useProfileFields = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ProfileFields>({
    queryKey: PROFILE_FIELDS_QK,
    queryFn: () => internalApiClient.get<ProfileFields>("/profile-fields"),
  });
};

export const useSaveProfileFields = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProfileFieldsRequest) => unwrapAction(await saveProfileFieldsAction(input)),
    onSuccess: (page) => {
      client.setQueryData(PROFILE_FIELDS_QK, page);
      // The profile and the people table are laid out by what was just saved.
      void client.invalidateQueries({ queryKey: [ATTRIBUTE_GROUPS_QUERY_KEY] });
      void client.invalidateQueries({ queryKey: USER_FIELDS_QK });
      void client.invalidateQueries({ queryKey: formsQueryKeys.profileFields });
      void client.invalidateQueries({ queryKey: automationQueryKeys.catalog });
    },
    // A refusal can mean a colleague saved first. The draft keeps its own copy, so Cancel then shows what they saved.
    onError: () => void client.invalidateQueries({ queryKey: PROFILE_FIELDS_QK }),
  });
};
