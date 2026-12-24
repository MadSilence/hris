import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import {
  moveDocumentAction,
  MoveDocumentActionInput
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/moveDocumentAction";

export const useMoveDocument = () => {
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: MoveDocumentActionInput) => {
      const result = await moveDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, variables) => {
      invalidateDocuments(variables.userId);
    },
  });
};
