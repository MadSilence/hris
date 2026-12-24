import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DOCUMENTS_TRASH_QK } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/documentTrashQueryKey";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import {
  deleteDocumentsFolderAction,
  DeleteDocumentsFolderActionInput
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/documentsFolder/deleteDocumentsFolderAction";

export const useDeleteDocumentsFolder = () => {
  const queryClient = useQueryClient();
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: DeleteDocumentsFolderActionInput) => {
      const result = await deleteDocumentsFolderAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, variables) => {
      invalidateDocuments(variables.userId);
      void queryClient.invalidateQueries({ queryKey: [DOCUMENTS_TRASH_QK, variables.userId] });
    },
  });
};
