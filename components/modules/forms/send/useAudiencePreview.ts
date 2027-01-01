"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { AudiencePreview, FormAudience } from "@/models/forms";
import { previewFormAudienceAction } from "../actions";
import { formsQueryKeys } from "@/lib/queryKeys/forms";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/**
 * "{n} people get the form" for what the window holds now. The previous answer stays while the next is asked, so the
 * count does not blink at every chip.
 */
export const useAudiencePreview = (to: FormAudience, enabled: boolean) =>
  useQuery<AudiencePreview>({
    queryKey: [...formsQueryKeys.root, "AUDIENCE", JSON.stringify(to)],
    queryFn: async () => unwrapAction(await previewFormAudienceAction(to)),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 30_000,
  });
