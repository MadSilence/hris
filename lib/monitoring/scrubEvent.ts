import type { ErrorEvent } from "@sentry/nextjs";

/**
 * What leaves for Sentry, trimmed by the same rules as the backend's `SentryEventScrubber`: query strings dropped
 * (filters name people, links carry tokens); non-UUID runs of 24+ URL-safe characters become `[token]`, emails
 * `[email]`; no user, cookies or body.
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
