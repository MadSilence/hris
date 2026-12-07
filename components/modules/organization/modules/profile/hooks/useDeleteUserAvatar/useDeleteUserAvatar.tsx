import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  deleteUserAvatarAction,
  DeleteUserAvatarActionInput,
} from "@/components/modules/organization/modules/profile/actions/deleteUserAvatarAction";

export const useDeleteUserAvatar = () => {
  const t = useTranslations("organization");
  const queryClient = useQueryClient();

  return useMutation({
    /*
     * The action returns its failure rather than throwing it. Rethrow, so a failed removal is not taken as a success
     * and the caller's own catch shows the error in the dialog.
     */
    mutationFn: async (payload: DeleteUserAvatarActionInput) => {
      const result = await deleteUserAvatarAction(payload);
      if (result.status !== ActionStatus.SUCCESS) {
        throw new Error(result.errorMessage ?? t("profile.avatar.removeFailed"));
      }
      return result;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
};
