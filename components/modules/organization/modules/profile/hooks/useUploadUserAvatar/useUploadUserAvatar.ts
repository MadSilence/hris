import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  uploadUserAvatarAction,
  UploadUserAvatarActionInput,
} from "@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction";

export const useUploadUserAvatar = () => {
  const t = useTranslations("organization");
  const queryClient = useQueryClient();

  return useMutation({
    // The action returns its refusal rather than throwing it: rethrown, the dialog stays open and says why.
    mutationFn: async (payload: UploadUserAvatarActionInput) => {
      const result = await uploadUserAvatarAction(payload);
      if (result.status !== ActionStatus.SUCCESS) {
        throw new Error(result.errorMessage ?? t("profile.avatar.uploadFailed"));
      }
      return result;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
};
