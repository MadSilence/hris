"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { USER_SETTINGS_QK, useUserSettings } from "@/components/modules/userSettings/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { isSavedReportId } from "./readyReports";

/** The server keeps no more than this. */
export const MAX_PINS = 24;

const READY_KEY = /^report\.[a-z0-9-]{1,80}$/;

/** What the server accepts as a pin; anything else an old browser list holds is dropped on the way in. */
export const isPinnable = (id: string): boolean => READY_KEY.test(id) || isSavedReportId(id);

const NONE: string[] = [];

/** Shown at once and saved behind it; a refusal puts the list back and says so. */
const savePins = async (queryClient: QueryClient, next: string[]) => {
  const before = queryClient.getQueryData<UserSettingsDTO>(USER_SETTINGS_QK);
  if (before) queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, { ...before, reportPins: next });
  const result = await updateUserSettingsAction({ reportPins: next });
  if (result.status === ActionStatus.SUCCESS && result.data) {
    queryClient.setQueryData(USER_SETTINGS_QK, result.data);
  } else if (result.status !== ActionStatus.SUCCESS) {
    if (before) queryClient.setQueryData(USER_SETTINGS_QK, before);
    showActionError(result);
  }
};

/** The lists this browser kept before the server held them, by signed-in person. */
const legacyKeys = (userId: string) => ({
  pins: `noddo.reports.pinned.${userId}`,
  numbers: `noddo.reports.numbers.${userId}`,
});

const migrated = new Set<string>();

const readLegacyPins = (key: string): string[] => {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
};

/**
 * Once per person and browser: pins kept in this browser join the server's, after them, and the browser's lists are
 * cleared. The browser's numbers are dropped: the server keeps and counts its own four.
 */
const useLegacyPinsMigration = (settings: UserSettingsDTO | undefined) => {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!settings || !userId || migrated.has(userId) || typeof window === "undefined") return;
    migrated.add(userId);
    const keys = legacyKeys(userId);
    if (window.localStorage.getItem(keys.pins) === null && window.localStorage.getItem(keys.numbers) === null) return;
    const local = readLegacyPins(keys.pins);
    const server = settings.reportPins ?? [];
    const merged = [...new Set([...server, ...local.filter(isPinnable)])].slice(0, MAX_PINS);
    const clear = () => {
      window.localStorage.removeItem(keys.pins);
      window.localStorage.removeItem(keys.numbers);
    };
    if (merged.length === server.length) {
      clear();
      return;
    }
    void updateUserSettingsAction({ reportPins: merged }).then((result) => {
      if (result.status !== ActionStatus.SUCCESS) return;
      if (result.data) queryClient.setQueryData(USER_SETTINGS_QK, result.data);
      clear();
    });
  }, [settings, userId, queryClient]);
};

/** The reports kept on top of Overview, on every device: a ready report's key or a saved report's id, in pin order. */
export const usePinnedReports = () => {
  const queryClient = useQueryClient();
  const { data: settings } = useUserSettings();
  useLegacyPinsMigration(settings);
  const pins = settings?.reportPins ?? NONE;
  const pinned = useMemo(() => new Set(pins), [pins]);

  const current = useCallback(
    () => queryClient.getQueryData<UserSettingsDTO>(USER_SETTINGS_QK)?.reportPins ?? NONE,
    [queryClient],
  );
  const pin = useCallback(
    (id: string) => {
      const now = current();
      if (!now.includes(id)) void savePins(queryClient, [...now, id]);
    },
    [queryClient, current],
  );
  const unpin = useCallback(
    (id: string) => {
      const now = current();
      if (now.includes(id)) void savePins(queryClient, now.filter((p) => p !== id));
    },
    [queryClient, current],
  );
  const isPinned = useCallback((id: string) => pinned.has(id), [pinned]);
  return { pins, isPinned, pin, unpin };
};
