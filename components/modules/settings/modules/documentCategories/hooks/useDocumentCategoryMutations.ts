"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { DocumentCategoryStarterDTO } from "@/api/modules/documents/dto";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import {
  addDocumentCategoryStartersAction,
  deleteDocumentCategoryAction,
  saveDocumentCategoryAction,
  type SaveDocumentCategoryInput,
} from "@/components/modules/settings/modules/documentCategories/actions/documentCategoryActions";

const CATEGORIES_KEY = ["DOCUMENT_CATEGORIES"];

export const useSaveDocumentCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SaveDocumentCategoryInput) => {
      const result = await saveDocumentCategoryAction(payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
    // The list is held fresh for five minutes: after a refusal (E00409 above all) refetch, so a reopened
    // dialog does not start from the same stale version. An open dialog keeps the row it was opened with.
    onError: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
  });
};

export const useDocumentCategoryStarters = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DocumentCategoryStarterDTO[]>({
    queryKey: ["DOCUMENT_CATEGORY_STARTERS"],
    queryFn: () => internalApiClient.get<DocumentCategoryStarterDTO[]>("/documents/categories/starters"),
  });
};

export const useAddDocumentCategoryStarters = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (keys: string[]) => unwrapAction(await addDocumentCategoryStartersAction(keys)),
    // Refused, the company has categories by now: the list has to show them.
    onSettled: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
  });
};

export const useDeleteDocumentCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, strategy, targetCategoryId }: {
      id: string;
      strategy: "KEEP" | "MOVE";
      targetCategoryId?: string | null;
    }) => {
      const result = await deleteDocumentCategoryAction(id, { strategy, targetCategoryId });
      unwrapAction(result);
      return result;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
  });
};
