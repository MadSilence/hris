import * as React from "react";

type Edited<T> = { from: T; version?: number; value: T };

/**
 * What a role gives, being changed. The draft remembers what it was started from: a save goes with that version, so
 * a colleague's change in between is refused — unless only the role's number moved, by its other tab or its name.
 */
export function useGrantsDraft<T>(saved: T, version: number | undefined, same: (a: T, b: T) => boolean) {
  const [edited, setEdited] = React.useState<Edited<T> | null>(null);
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
  };
}
