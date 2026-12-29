import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";
import {
  uploadPersonalDocumentAction,
  UploadPersonalDocumentActionInput
} from "@/components/modules/personalDocuments/actions/document/uploadPersonalDocumentAction";

export const useUploadPersonalDocument = () => {
  const refresh = useRefreshDocuments();

  return useMutation({
    mutationFn: async (payload: UploadPersonalDocumentActionInput) => {
      const result = await uploadPersonalDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, { userId }) => refresh.filesAndTasks(userId),
  });
};
