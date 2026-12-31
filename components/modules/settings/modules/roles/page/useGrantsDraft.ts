"use client";

import * as React from "react";
import { putOver } from "@/lib/changedFields";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";

type Edited<T> = {
  from: T;
  version?: number;
  value: T;
  /** `waiting`: refused for a colleague's save, until theirs is read; `over`: stands on theirs. */
  elsewhere?: "waiting" | "over";
};

/**
 * What a role gives, being changed. The draft remembers what it was started from: a save goes with that version, so
 * a colleague's change in between is refused — unless only the role's number moved, by its other tab or its name.
 */
export function useGrantsDraft<T extends object>(saved: T, version: number | undefined, same: (a: T, b: T) => boolean) {
  const [kept, setEdited] = React.useState<Edited<T> | null>(null);
  let edited = kept;
  // Refused, the draft moves onto what they saved: a box left alone takes theirs, the ones changed here stay.
  if (edited?.elsewhere === "waiting" && !same(edited.from, saved)) {
    const value = putOver(saved, edited.from, edited.value);
    edited = same(saved, value) ? null : { from: saved, version, value, elsewhere: "over" };
    setEdited(edited);
  }
  const from = edited?.from ?? saved;
  return {
    /** What the changes are counted against. */
    saved: from,
    value: edited?.value ?? saved,
    dirty: edited !== null,
    version: edited && !same(edited.from, saved) ? edited.version : version,
    change: (value: T) =>
      setEdited((before) => {
        const start = before ?? { from: saved, version };
        return same(start.from, value) ? null : { ...start, value };
      }),
    drop: () => setEdited(null),
    savedElsewhere: Boolean(edited?.elsewhere),
    refused: (refusal: unknown) => {
      if (isSavedElsewhere(refusal)) setEdited((before) => before && { ...before, elsewhere: "waiting" });
    },
  };
}
