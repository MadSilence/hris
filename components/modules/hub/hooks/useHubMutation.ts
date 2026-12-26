"use client";

import { useMutation } from "@tanstack/react-query";
import type { ActionResult } from "@/lib/errors/withActionError";
import { useInvalidateHub } from "./useHubQueries";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/**
 * One server action as a mutation. On success the whole hub is refreshed (`invalidate: false` for a write whose
 * answer the caller keeps itself — the editor's autosave).
 */
export const useHubMutation = <I, T>(action: (input: I) => Promise<ActionResult<T>>, options: { invalidate?: boolean } = {}) => {
  const invalidate = useInvalidateHub();
  return useMutation<T, Error, I>({
    mutationFn: async (input: I) => unwrapAction(await action(input)),
    onSuccess: () => {
      if (options.invalidate !== false) void invalidate();
    },
  });
};
