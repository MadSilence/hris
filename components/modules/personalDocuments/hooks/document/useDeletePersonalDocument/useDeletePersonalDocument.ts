import { useMutation } from "@tanstack/react-query";
import {
  deletePersonalDocumentAction,
  DeletePersonalDocumentActionInput
} from "@/components/modules/personalDocuments/actions/document/deletePersonalDocumentAction";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";

export const useDeletePersonalDocument = () => {
  const refresh = useRefreshDocuments();

  return useMutation({
    mutationFn: async (payload: DeletePersonalDocumentActionInput) => {
      const result = await deletePersonalDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, { userId }) => refresh.filesAndTasks(userId),
  });
};
