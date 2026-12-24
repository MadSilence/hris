import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery,
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import {
  unstarPersonalDocumentAction,
  UnstarPersonalDocumentActionInput,
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/unstarPersonalDocumentAction";

export const useUnstarPersonalDocument = () => {
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: UnstarPersonalDocumentActionInput) => {
      const result = await unstarPersonalDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateDocuments();
    },
  });
};
