import type { ErrorEvent } from "@sentry/nextjs";

/**
 * What leaves for Sentry from the web app, trimmed to what finds a bug (P10, HARDENING_PLAN 7.10) — the same rules as
 * the backend's `SentryEventScrubber`, so "errors, which may carry ids" stays true on the sub-processor page.
 *
 * - A query string goes whole: People's filters name people (`?f=…`), and links carry tokens.
 * - A run of 24 or more URL-safe characters that is not a UUID is a token (ours are 43, base64url) and becomes
 *   `[token]`; a UUID stays, it is an id. An email address becomes `[email]`.
 * - No user, no cookies, no body; of the headers only those that say what called.
 */
export const TOKEN = "[token]";
export const EMAIL = "[email]";

const LONG_RUN = /[A-Za-z0-9_-]{24,}/g;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_ADDRESS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const KEPT_HEADERS = new Set(["user-agent", "x-request-id", "content-type", "accept", "referer"]);

/** A sentence or an address with its tokens and email addresses taken out. */
export const scrubText = (text: string): string =>
  text.replace(EMAIL_ADDRESS, EMAIL).replace(LONG_RUN, (run) => (UUID.test(run) ? run : TOKEN));

/** An address without its query string or fragment, then scrubbed. */
export const scrubUrl = (url: string): string => scrubText(url.replace(/[?#].*$/, ""));

const scrubMaybe = <T>(value: T): T => (typeof value === "string" ? (scrubUrlOrText(value) as T) : value);
const scrubUrlOrText = (value: string): string => (/^(https?:\/\/|\/)/.test(value) ? scrubUrl(value) : scrubText(value));

export const scrubEvent = (event: ErrorEvent): ErrorEvent => {
  delete event.user;
  if (event.request) {
    const { request } = event;
    delete request.query_string;
    delete request.cookies;
    delete request.data;
    delete request.env;
    if (request.url) request.url = scrubUrl(request.url);
    if (request.headers) {
      request.headers = Object.fromEntries(
        Object.entries(request.headers)
          .filter(([name]) => KEPT_HEADERS.has(name.toLowerCase()))
          .map(([name, value]) => [name, name.toLowerCase() === "referer" ? scrubUrl(value) : value]),
      );
    }
  }
  if (event.message) event.message = scrubText(event.message);
  for (const exception of event.exception?.values ?? []) {
    if (exception.value) exception.value = scrubText(exception.value);
  }
  for (const crumb of event.breadcrumbs ?? []) {
    if (crumb.message) crumb.message = scrubText(crumb.message);
    if (crumb.data) {
      // A navigation crumb's `from` / `to`, a fetch crumb's `url`: addresses, with their queries.
      crumb.data = Object.fromEntries(Object.entries(crumb.data).map(([key, value]) => [key, scrubMaybe(value)]));
    }
  }
  return event;
};
