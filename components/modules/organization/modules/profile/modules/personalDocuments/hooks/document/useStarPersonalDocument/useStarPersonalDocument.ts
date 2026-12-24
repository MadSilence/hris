import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery,
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import {
  starPersonalDocumentAction,
  StarPersonalDocumentActionInput,
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/starPersonalDocumentAction";

export const useStarPersonalDocument = () => {
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: StarPersonalDocumentActionInput) => {
      const result = await starPersonalDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateDocuments();
    },
  });
};
