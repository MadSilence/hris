import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";
import {
  renameDocumentAction,
  RenameDocumentActionInput
} from "@/components/modules/personalDocuments/actions/document/renameDocumentAction";

export const useRenameDocument = () => {
  const refresh = useRefreshDocuments();

  return useMutation({
    mutationFn: async (payload: RenameDocumentActionInput) => {
      const result = await renameDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, { userId }) => refresh.files(userId),
  });
};
