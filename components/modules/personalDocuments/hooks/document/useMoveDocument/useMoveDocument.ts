import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";
import {
  moveDocumentAction,
  MoveDocumentActionInput
} from "@/components/modules/personalDocuments/actions/document/moveDocumentAction";

export const useMoveDocument = () => {
  const refresh = useRefreshDocuments();

  return useMutation({
    mutationFn: async (payload: MoveDocumentActionInput) => {
      const result = await moveDocumentAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: (_data, { userId }) => refresh.lists(userId),
  });
};
