"use client";

import { errorCodes } from "@/lib/errors/codes";
import { toast } from "sonner";
import { fallbackErrorMessage, isFallbackErrorMessage, isUnexpectedCode, messageForCode, messageForError } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/**
 * A toast has no full stop at its end. An error text is shared with the in-form message, which is a sentence, so the
 * last stop is dropped here; an ellipsis and the stops between sentences stay.
 */
export const toastText = (message: string): string => message.replace(/(?<!\.)\.\s*$/, "");

/** What a failure says of itself beside its text. */
type Facts = { reference?: string; code?: string; status?: number; unexpected?: boolean };

/**
 * The sliding card, for failures with nowhere else to go (the action's context is closed). Never for input
 * validation. An unexpected failure does not auto-dismiss; its request id goes to the console, not the person.
 */
const show = (message: string, facts: Facts = {}) => {
  const { reference, code, status } = facts;
  // By what failed, not by its words: a server error with a sentence of its own is still nobody's refusal.
  const unexpected =
    facts.unexpected ||
    isUnexpectedCode(code) ||
    (status !== undefined && status >= 500) ||
    isFallbackErrorMessage(message) ||
    message === messageForCode(errorCodes.web.BACKEND_UNAVAILABLE);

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
export const showActionError = (result: Pick<ActionResult, "errorMessage" | "requestId" | "code" | "unexpected">) =>
  show(result.errorMessage ?? fallbackErrorMessage(), {
    reference: result.requestId,
    code: result.code,
    unexpected: result.unexpected,
  });

/** For an error caught on the client — a mutation hook, a drag handler. */
export const showError = (error: unknown) => show(messageForError(error), factsOf(error));

/** Confirmation that something worked, for actions whose result is otherwise invisible. */
export const showSuccess = (message: string) => toast.success(toastText(message));

/** What a caught error says of itself beside its text; `unwrapAction` carries the code and the id over from an action. */
const factsOf = (error: unknown): Facts => {
  if (typeof error !== "object" || error === null) return {};
  const { requestId, code, status, unexpected } = error as Partial<Record<"requestId" | "code" | "status" | "unexpected", unknown>>;
  return {
    reference: typeof requestId === "string" ? requestId : undefined,
    code: typeof code === "string" ? code : undefined,
    status: typeof status === "number" ? status : undefined,
    unexpected: unexpected === true,
  };
};
