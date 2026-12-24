import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import {
  renameDocumentAction,
  RenameDocumentActionInput
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/renameDocumentAction";

export const useRenameDocument = () => {
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: RenameDocumentActionInput) => {
      const result = await renameDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, variables) => {
      invalidateDocuments(variables.userId);
    },
  });
};
