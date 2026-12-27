import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  uploadUserAvatarAction,
  UploadUserAvatarActionInput,
} from "@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction";
import { tooLargeToSend } from "@/lib/errors/tooLargeToSend";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useUploadUserAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // The action returns its refusal rather than throwing it: rethrown, the dialog stays open and says why.
    mutationFn: async (payload: UploadUserAvatarActionInput) => {
      const tooLarge = tooLargeToSend(payload.file);
      if (tooLarge) throw new Error(tooLarge);
      const result = await uploadUserAvatarAction(payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
};
