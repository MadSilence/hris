import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { sectionKeys } from "@/components/modules/documents/hooks/useDocumentsSection";
import { starPersonalDocumentAction } from "@/components/modules/personalDocuments/actions/document/starPersonalDocumentAction";
import { unstarPersonalDocumentAction } from "@/components/modules/personalDocuments/actions/document/unstarPersonalDocumentAction";
import { useInvalidateDocumentsContentQuery } from "@/components/modules/personalDocuments/hooks/document/useDocumentsContent";
import { showError } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** Stars a document or takes the star off, on a person's Documents and in the company's section alike. */
export const useToggleStar = () => {
  const queryClient = useQueryClient();
  const invalidateDocuments = useInvalidateDocumentsContentQuery();
  const { mutate } = useMutation({
    mutationFn: async ({ id, isStarred }: Pick<DocumentDTO, "id" | "isStarred">) =>
      unwrapAction(await (isStarred ? unstarPersonalDocumentAction : starPersonalDocumentAction)({ documentId: id })),
    onSuccess: () => {
      invalidateDocuments();
      void queryClient.invalidateQueries({ queryKey: sectionKeys.all });
    },
    onError: showError,
  });
  return mutate;
};
