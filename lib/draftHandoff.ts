/**
 * Hands a draft from the chat to the editor this tab opens next, under an id the editor's address carries. Session
 * storage, not the server: what was drafted exists only once the person saves it there.
 */
export const draftHandoff = <T>(prefix: string, isDraft: (value: unknown) => value is T) => {
  // What this page already took, so a second read in the same page load gets the same draft.
  const taken = new Map<string, T | null>();

  const read = (id: string): T | null => {
    try {
      const raw = sessionStorage.getItem(prefix + id);
      if (raw === null) return null;
      sessionStorage.removeItem(prefix + id);
      const value: unknown = JSON.parse(raw);
      return isDraft(value) ? value : null;
    } catch {
      return null;
    }
  };

  return {
    save: (draft: T): string => {
      const id = Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 8)).join("");
      try {
        sessionStorage.setItem(prefix + id, JSON.stringify(draft));
      } catch {
        // A full or blocked storage leaves the editor empty, which is still something to write in.
      }
      return id;
    },
    /** Storage gives a draft once; a repeated read in the same page load is answered from memory. */
    take: (id: string): T | null => {
      if (typeof window === "undefined") return null;
      if (!taken.has(id)) taken.set(id, read(id));
      return taken.get(id) ?? null;
    },
  };
};
