"use client";

import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { USER_SETTINGS_QK, useUserSettings } from "@/components/modules/userSettings/hooks";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";

/*
 * The People table's columns as this person last arranged them — which are shown and in what order — kept in their
 * settings, so the table opens their way on every device. A view or a link still sets its own.
 */

/**
 * The shown columns in order, Name first, or `null` when this person never arranged them; `settled` is false while
 * the settings load, and stays true once they answered or failed. `save` shows the new arrangement at once and keeps it
 * behind, and a refusal puts the old one back and says so.
 */
export function usePeopleColumnsPreference(nameId: string) {
  const queryClient = useQueryClient();
  const { data: settings, isPending } = useUserSettings();
  const stored = settings?.peopleColumns;
  const savedShown = useMemo(
    () => (stored && stored.length > 0 ? [nameId, ...stored.filter((id) => id !== nameId)] : null),
    [stored, nameId],
  );

  const save = useCallback(
    async (shownIds: string[]) => {
      const before = queryClient.getQueryData<UserSettingsDTO>(USER_SETTINGS_QK);
      if (before) queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, { ...before, peopleColumns: shownIds });
      const result = await updateUserSettingsAction({ peopleColumns: shownIds });
      if (result.status === ActionStatus.SUCCESS) {
        if (result.data) queryClient.setQueryData(USER_SETTINGS_QK, result.data);
      } else {
        if (before) queryClient.setQueryData(USER_SETTINGS_QK, before);
        showActionError(result);
      }
    },
    [queryClient],
  );

  return { savedShown, settled: !isPending, save };
}

/**
 * `columns` arranged as `shown` says: those shown first in that order, checked; every other one after, unchecked,
 * in its own order. A saved id the reader can no longer see is skipped.
 */
export function arrangeColumns<C extends { id: string; checked: boolean }>(columns: C[], shown: string[]): C[] {
  const byId = new Map(columns.map((c) => [c.id, c]));
  const on = shown.filter((id) => byId.has(id)).map((id) => ({ ...byId.get(id)!, checked: true }));
  const placed = new Set(on.map((c) => c.id));
  const off = columns.filter((c) => !placed.has(c.id)).map((c) => ({ ...c, checked: false }));
  return [...on, ...off];
}
