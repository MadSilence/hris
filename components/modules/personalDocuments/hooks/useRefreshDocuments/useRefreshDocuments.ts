"use client";

import { useMemo } from "react";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useSWRConfig } from "swr";
import { SIGNING_QUERY_KEY, useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { PERSONAL_DOCUMENTS_QUERY_KEY } from "../../utils";
import { DOCUMENTS_TRASH_QK } from "../document/documentTrashQueryKey";

/** What to read again after a change to one person's documents, from the least touched to the most. */
export const useRefreshDocuments = () => {
  const client = useQueryClient();
  const { mutate } = useSWRConfig();
  const invalidateSigning = useInvalidateSigning();

  return useMemo(() => {
    const read = (...keys: QueryKey[]) => keys.forEach((queryKey) => void client.invalidateQueries({ queryKey }));
    /** Their folders. */
    const folders = (userId: string) => read([PERSONAL_DOCUMENTS_QUERY_KEY, userId]);
    /** A star, a date, another folder: every list a file stands in. */
    const lists = (userId: string) => {
      folders(userId);
      read([SIGNING_QUERY_KEY]);
    };
    /** A file's name or who sees it: the trash too, and the person, whose document fields name their files. */
    const files = (userId: string) => {
      lists(userId);
      read([DOCUMENTS_TRASH_QK, userId]);
      void mutate(`/api/users/${userId}`);
    };
    /** A file came or went: a task may have been waiting for it. */
    const filesAndTasks = (userId: string) => {
      files(userId);
      void invalidateSigning();
    };
    return { folders, lists, files, filesAndTasks };
  }, [client, mutate, invalidateSigning]);
};
