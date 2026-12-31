"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import type { UpdateUserSettingsRequest, UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";

/**
 * Saves how the reader keeps Home and the inbox: the arrangement, the header, the order of skipped cards, the view.
 * The cache is written with the answer, so the page shows the new state without a second read.
 */
export const useSaveUserSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: Pick<UpdateUserSettingsRequest, "homeLayout" | "homeHeader" | "homeSkipped" | "inboxView">) =>
      unwrapAction(await updateUserSettingsAction(request)),
    onSuccess: (settings: UserSettingsDTO) => {
      queryClient.setQueryData(USER_SETTINGS_QK, settings);
    },
  });
};
