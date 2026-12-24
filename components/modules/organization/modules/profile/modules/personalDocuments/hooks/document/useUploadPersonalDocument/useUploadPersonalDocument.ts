import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  useInvalidateDocumentsContentQuery
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import {
  uploadPersonalDocumentAction,
  UploadPersonalDocumentActionInput
} from "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/uploadPersonalDocumentAction";

export const useUploadPersonalDocument = () => {
  const invalidateDocuments = useInvalidateDocumentsContentQuery();

  return useMutation({
    mutationFn: async (payload: UploadPersonalDocumentActionInput) => {
      const result = await uploadPersonalDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, variables) => {
      invalidateDocuments(variables.userId);
    },
  });
};
