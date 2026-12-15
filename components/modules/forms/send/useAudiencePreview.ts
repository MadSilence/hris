"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { AudiencePreview, FormAudience } from "@/models/forms";
import { previewFormAudienceAction } from "../actions";
import { formsQueryKeys } from "../hooks";

const unwrap = <T,>(result: ActionResult<T>): T => {
  if (result.status !== ActionStatus.SUCCESS) {
    const error = new Error(result.errorMessage ?? result.code ?? "") as Error & { code?: string };
    error.code = result.code;
    throw error;
  }
  return result.data as T;
};

/**
 * "{n} people get the form" for what the window holds now. The previous answer stays while the next is asked, so the
 * count does not blink at every chip.
 */
export const useAudiencePreview = (to: FormAudience, enabled: boolean) =>
  useQuery<AudiencePreview>({
    queryKey: [...formsQueryKeys.root, "AUDIENCE", JSON.stringify(to)],
    queryFn: async () => unwrap(await previewFormAudienceAction(to)),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 30_000,
  });
