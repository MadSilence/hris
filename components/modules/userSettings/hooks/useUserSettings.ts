"use client";

import { useQuery } from "@tanstack/react-query";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { useAppDataContext } from "@/components/providers/AppDataProvider";

export const USER_SETTINGS_QK = ["USER_SETTINGS"];

/** The signed-in person's own preferences. */
export const useUserSettings = () => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<UserSettingsDTO>({
    queryKey: USER_SETTINGS_QK,
    queryFn: () => internalApiClient.get<UserSettingsDTO>("/me/settings"),
    staleTime: 5 * 60 * 1000,
  });
};
