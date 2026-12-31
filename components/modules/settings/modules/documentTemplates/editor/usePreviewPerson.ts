"use client";

import * as React from "react";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";

const KEY = "noddo.templatePreview";

/** Whose values the preview and the "/" list show: whoever was picked last in this browser, the reader at first. */
export const usePreviewPerson = (me: PickedUser | null): [PickedUser | null, (person: PickedUser) => void] => {
  const [picked, setPicked] = React.useState<PickedUser | null>(null);
  const key = me ? `${KEY}.${me.id}` : null;
  React.useEffect(() => {
    if (!key) return;
    try {
      const kept: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
      if (kept && typeof kept === "object" && typeof (kept as PickedUser).id === "string") setPicked(kept as PickedUser);
    } catch {
      // Storage may be closed to the page; the reader is shown then.
    }
  }, [key]);
  const pick = React.useCallback(
    (person: PickedUser) => {
      const { id, firstName, lastName, preferredName } = person;
      setPicked(person);
      try {
        if (key) window.localStorage.setItem(key, JSON.stringify({ id, firstName, lastName, preferredName }));
      } catch {
        // Kept for this visit only.
      }
    },
    [key],
  );
  return [picked ?? me, pick];
};
