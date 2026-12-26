import * as React from "react";

/** A person picked in a search carries more than the one stored: they are told apart by id. */
const written = (values: object) =>
  JSON.stringify(values, (key, value) => (key && typeof value?.id === "string" ? value.id : value));

/**
 * What has been typed over a stored record. The version is taken with the first change: a background refetch must not
 * put a newer version under older values, or a colleague's save would be overwritten unseen.
 */
export function usePlaceDraft<T extends object, V = number>(stored: T, version: V | undefined) {
  const [draft, setDraft] = React.useState<{ from: T; values: T; version: V | undefined } | null>(null);
  return {
    values: draft?.values ?? stored,
    /** What the change started from; `stored` may have been read again since. */
    from: draft?.from ?? stored,
    version: draft ? draft.version : version,
    dirty: draft !== null,
    change: (part: Partial<T>) =>
      setDraft((before) => {
        const from = before?.from ?? stored;
        const values = { ...(before?.values ?? stored), ...part };
        return written(values) === written(from) ? null : { from, values, version: before ? before.version : version };
      }),
    clear: () => setDraft(null),
  };
}
