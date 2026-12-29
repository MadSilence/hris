import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";
import {
  deleteDocumentsFolderAction,
  DeleteDocumentsFolderActionInput
} from "@/components/modules/personalDocuments/actions/documentsFolder/deleteDocumentsFolderAction";

export const useDeleteDocumentsFolder = () => {
  const refresh = useRefreshDocuments();

  return useMutation({
    mutationFn: async (payload: DeleteDocumentsFolderActionInput) => {
      const result = await deleteDocumentsFolderAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, { userId }) => refresh.filesAndTasks(userId),
  });
};
