import { messageForError } from "./errorMessages";

/** A save refused because somebody else saved the same thing first: thrown, or as an action's answer. */
export const isSavedElsewhere = (refusal: unknown): boolean =>
  typeof refusal === "object" && refusal !== null && (refusal as { code?: unknown }).code === "E00409";

/** What to say beside Save. Nothing for a colleague's save: the page says that above its card. */
export const saveRefusal = (refusal: unknown): string | null =>
  !refusal || isSavedElsewhere(refusal) ? null : messageForError(refusal);
