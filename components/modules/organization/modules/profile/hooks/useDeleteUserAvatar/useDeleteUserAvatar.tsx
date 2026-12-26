import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deleteUserAvatarAction,
  DeleteUserAvatarActionInput,
} from "@/components/modules/organization/modules/profile/actions/deleteUserAvatarAction";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useDeleteUserAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    /*
     * The action returns its failure rather than throwing it. Rethrow, so a failed removal is not taken as a success
     * and the caller's own catch shows the error in the dialog.
     */
    mutationFn: async (payload: DeleteUserAvatarActionInput) => {
      const result = await deleteUserAvatarAction(payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
};
