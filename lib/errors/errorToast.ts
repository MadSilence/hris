"use client";

import { toast } from "sonner";
import { fallbackErrorMessage, isFallbackErrorMessage, messageForCode, messageForError } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/**
 * A toast has no full stop at its end. An error text is shared with the in-form message, which is a sentence, so the
 * last stop is dropped here; an ellipsis and the stops between sentences stay.
 */
export const toastText = (message: string): string => message.replace(/(?<!\.)\.\s*$/, "");

/**
 * The sliding card, for failures with nowhere else to go (the action's context is closed). Never for input
 * validation. An unexpected failure does not auto-dismiss; its request id goes to the console, not the person.
 */
const show = (message: string, reference?: string) => {
  // A server out of reach is as unexpected as it gets, and the person has to read what failed.
  const unexpected = isFallbackErrorMessage(message) || message === messageForCode("E00503");

  if (reference) {
    console.warn(`[error] ${message} (request ${reference})`);
    remember(reference);
  }

  toast.error(toastText(message), {
    duration: unexpected ? Infinity : undefined,
    closeButton: true,
  });
};

const RECENT_LIMIT = 3;

/**
 * The request ids of the last error cards this tab showed, newest first — what a feedback report attaches. Memory
 * only, never stored: a reload empties it, and the card being reported is still on screen.
 */
let recent: string[] = [];

const remember = (reference: string) => {
  recent = [reference, ...recent.filter((id) => id !== reference)].slice(0, RECENT_LIMIT);
};

/** The request ids of the last three error cards shown in this tab, newest first. */
export const recentRequestIds = (): string[] => [...recent];

/** For the result of a server action. */
export const showActionError = (result: Pick<ActionResult, "errorMessage" | "requestId">) =>
  show(result.errorMessage ?? fallbackErrorMessage(), result.requestId);

/** For an error caught on the client — a mutation hook, a drag handler. */
export const showError = (error: unknown) => show(messageForError(error), referenceOf(error));

/** Confirmation that something worked, for actions whose result is otherwise invisible. */
export const showSuccess = (message: string) => toast.success(toastText(message));

const referenceOf = (error: unknown): string | undefined =>
  typeof error === "object" && error !== null && "requestId" in error
    ? ((error as { requestId?: string }).requestId ?? undefined)
    : undefined;
