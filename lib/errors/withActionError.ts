import { errorCodes } from "@/lib/errors/codes";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ApiError, BackendUnavailableError, UnauthorizedError } from "@/components/clients/exceptions";
import { getLocale } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { clearSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { type AppLocale, DEFAULT_LOCALE } from "@/i18n/locales";
import { fallbackErrorMessage, hasMessageForCode, messageForCode, messageForFieldRule } from "@/lib/errors/errorMessages";
import { reportError } from "@/lib/monitoring/reportError";

/**
 * What every server action answers with. `code` lets a caller branch on the reason, `fieldErrors` puts a message
 * next to its field, and `requestId` makes an unexpected failure quotable to support.
 */
export type ActionResult<T = unknown> = {
  status: ActionStatus;
  data?: T;
  errorMessage?: string;
  code?: string;
  fieldErrors?: Record<string, string>;
  requestId?: string;
  /** Nobody meant this failure: the server broke or was out of reach. A refusal does not carry it. */
  unexpected?: true;
};


/**
 * The field-bound half of the answer, in the dictionary's words. For a domain error naming a field, the backend fills
 * `fieldErrors` with its own `ex.getMessage()`; that case — identified by the equality — is rewritten so the field and
 * the top of the form say the same. A bean-validation text is the library's English and is put into the reader's words;
 * a map the backend built deliberately (one entry per date) passes through untouched.
 */
const translateBoundField = (error: ApiError, locale: AppLocale): Record<string, string> | undefined => {
  const fieldErrors = error.fieldErrors;
  if (!fieldErrors || !error.code) return fieldErrors;
  if (error.code === errorCodes.validation.VALIDATION_ERROR) {
    return Object.fromEntries(Object.entries(fieldErrors).map(([field, text]) => [field, messageForFieldRule(text, locale)]));
  }

  const entries = Object.entries(fieldErrors);
  if (entries.length !== 1) return fieldErrors;

  const [field, text] = entries[0];
  if (text !== error.message) return fieldErrors;

  return hasMessageForCode(error.code)
    ? { [field]: messageForCode(error.code, error.message, error.params, locale) }
    : fieldErrors;
};

/** The request's language — the resolution the page was rendered with; English outside a request. */
const requestLocale = async (): Promise<AppLocale> => {
  try {
    return await getLocale();
  } catch {
    return DEFAULT_LOCALE;
  }
};

/**
 * The backend's words for "this session is over" — a wrong password or code is a 401 too, and stays an error. The
 * expired token was already renewed once by the client, so `TOKEN_INVALID` here means it could not be. A renewal lost to
 * another one (`REFRESH_RACE`) is not among them: that session lives, and the person tries again.
 */
const SESSION_GONE = new Set(["SESSION_ENDED", "TOKEN_INVALID", "USER_NOT_FOUND"]);

/**
 * A server action whose session ended goes to the login, as a browser read does: a toast would leave the person
 * pressing buttons on a page that can no longer save anything. The page comes from the referer so signing in again
 * returns to it; only its path, never another host. The dead session's cookies go: a way in that carries the session
 * when there is one would be refused for it.
 */
const sessionEndedRedirect = async (): Promise<never> => {
  let next = "/";
  let atLogin: string | null = null;
  try {
    const referer = (await headers()).get("referer");
    if (referer) {
      const url = new URL(referer);
      next = `${url.pathname}${url.search}`;
      if (url.pathname === "/login") atLogin = next;
    }
  } catch {
    // no request to read: the login's own default
  }
  try {
    clearSessionCookies({ cookies: await cookies() });
  } catch {
    // nowhere to write them: the login still opens
  }
  // A save still on its way when the page became the login: the page to return to is already in its address.
  if (atLogin) redirect(atLogin);
  redirect(`/login?${new URLSearchParams({ next, reason: "ended" }).toString()}`);
};

/** Turns a caught error into the answer a caller reads. Exported for an action that answers more than its body returns. */
export const toActionError = async (error: unknown, context?: string): Promise<ActionResult<never>> => {
  if (error instanceof UnauthorizedError && error.code && SESSION_GONE.has(error.code)) await sessionEndedRedirect();
  const locale = await requestLocale();
  if (error instanceof ApiError) {
    // A 4xx is a refusal the backend meant and the user reads; only a failure on the far side is a fault worth
    // reporting. The user gets the dictionary either way.
    const unexpected = error instanceof BackendUnavailableError || (error.status ?? 500) >= 500;
    if (unexpected) {
      reportError(error, context ?? "action");
      // Sentry is off without a DSN; the server log keeps the request id the backend printed as its traceId.
      console.error(`${context ?? "action"} failed:`, error.code ?? error.name, error.message,
        error.requestId ? `requestId=${error.requestId}` : "");
    }

    return {
      status: ActionStatus.ERROR,
      errorMessage: messageForCode(error.code, error.message, error.params, locale),
      code: error.code,
      fieldErrors: translateBoundField(error, locale),
      // Only worth showing for a failure nobody expected; a refused business rule has nothing to
      // look up. BackendUnavailableError never has one — nothing on the far side issued it.
      requestId: error instanceof BackendUnavailableError ? undefined : error.requestId,
      ...(unexpected && { unexpected }),
    };
  }

  // Not an ApiError at all: a bug in our own code, a bad JSON parse, a thrown string. There is no
  // code to look up and nothing useful to tell the user beyond the generic sentence.
  reportError(error, context ?? "action");
  console.error(`${context ?? "action"} failed with a non-API error:`, error);
  return { status: ActionStatus.ERROR, errorMessage: fallbackErrorMessage(locale), unexpected: true };
};

/**
 * The body of a server action, answered in the one shape — the mirror of `withErrorMiddleware`. A server action cannot
 * reach a toast or a boundary, so its error is decided here: do not catch inside the body.
 */
export const runAction = async <T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> => {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
};
