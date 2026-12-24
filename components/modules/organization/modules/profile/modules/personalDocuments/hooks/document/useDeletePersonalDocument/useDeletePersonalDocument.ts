import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deletePersonalDocumentAction,
  DeletePersonalDocumentActionInput
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/deletePersonalDocumentAction";
import { DOCUMENTS_TRASH_QK } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/documentTrashQueryKey";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";

export const useDeletePersonalDocument = () => {
  const queryClient = useQueryClient();
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: DeletePersonalDocumentActionInput) => {
      const result = await deletePersonalDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateDocuments();
      // The last document gone leaves the trash as the only thing there, and the way to it depends on this list.
      void queryClient.invalidateQueries({ queryKey: [DOCUMENTS_TRASH_QK] });
    },
  });
};
