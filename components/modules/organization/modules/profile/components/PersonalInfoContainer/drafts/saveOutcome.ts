/** How one draft's save ended: written, refused on a field of its own, or refused with a sentence for the save bar. */
export type SaveOutcome = "saved" | "onField" | { refused: string | undefined };
