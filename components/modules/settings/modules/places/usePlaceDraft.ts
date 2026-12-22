import * as React from "react";

/**
 * What has been typed over a stored record. The version is taken with the first change: a background refetch must not
 * put a newer version under older values, or a colleague's save would be overwritten unseen.
 */
export function usePlaceDraft<T extends object, V = number>(stored: T, version: V | undefined) {
  const [draft, setDraft] = React.useState<{ values: T; version: V | undefined } | null>(null);
  const same = (values: T) => JSON.stringify(values) === JSON.stringify(stored);
  return {
    values: draft?.values ?? stored,
    version: draft ? draft.version : version,
    dirty: draft !== null,
    change: (part: Partial<T>) =>
      setDraft((before) => {
        const values = { ...(before?.values ?? stored), ...part };
        return same(values) ? null : { values, version: before ? before.version : version };
      }),
    clear: () => setDraft(null),
  };
}
