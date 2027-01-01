"use client";

import * as React from "react";
import { changedFields, putOver } from "@/lib/changedFields";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";

type Draft<T, V> = {
  from: T;
  values: T;
  version: V | undefined;
  /** Refused because somebody else saved first; until their version is read. */
  waiting?: boolean;
  /** Stands on what somebody else saved while it was typed. */
  overTheirs?: boolean;
};

/**
 * What has been typed over a stored record. The version is taken with the first change: a background refetch must not
 * put a newer version under older values, or a colleague's save would be overwritten unseen. Only a save refused for it
 * moves the draft onto theirs: the fields left alone take their values, and the next save keeps the ones typed here.
 */
export function usePlaceDraft<T extends object, V = number>(stored: T, version: V | undefined) {
  const [kept, setKept] = React.useState<Draft<T, V> | null>(null);
  let draft = kept;
  if (draft?.waiting && JSON.stringify(draft.version) !== JSON.stringify(version)) {
    const values = putOver(stored, draft.from, draft.values);
    draft = changedFields(stored, values).length === 0 ? null : { from: stored, values, version, overTheirs: true };
    setKept(draft);
  }
  return {
    values: draft?.values ?? stored,
    /** What the change started from; `stored` may have been read again since. */
    from: draft?.from ?? stored,
    version: draft ? draft.version : version,
    dirty: draft !== null,
    /** How many fields differ. */
    changes: draft ? changedFields(draft.from, draft.values).length : 0,
    savedElsewhere: Boolean(draft?.waiting || draft?.overTheirs),
    change: (part: Partial<T>) =>
      setKept((before) => {
        const base: Draft<T, V> = before ?? { from: stored, values: stored, version };
        const values = { ...base.values, ...part };
        return changedFields(base.from, values).length === 0 ? null : { ...base, values };
      }),
    /** A save that was refused: for a colleague's save, waits for the record to be read again. */
    refused: (refusal: unknown) => {
      if (isSavedElsewhere(refusal)) setKept((before) => before && { ...before, waiting: true });
    },
    clear: () => setKept(null),
  };
}
