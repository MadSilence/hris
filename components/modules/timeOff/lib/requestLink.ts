import { APP_HOME } from "@/lib/companyAddress";

/** A request opens over the page you were on: any page with `?leaveRequest={id}` shows it (`LeaveRequestHost`). */
export const REQUEST_PARAM = "leaveRequest";

/**
 * Where a link to a request goes when there is no page it was on (a notification, an email's button): Home with the
 * request open over it. Home's own path, not `/`: the company host's `/` redirects to Home and drops the query.
 */
export const requestOnHome = (requestId: string): string =>
  `${APP_HOME}?${REQUEST_PARAM}=${encodeURIComponent(requestId)}`;

/** The request a link opens, when it is one (`…?leaveRequest=id`); null otherwise. */
export const requestIdOf = (href: string | null | undefined): string | null => {
  if (!href) return null;
  const query = href.indexOf("?");
  if (query < 0) return null;
  return new URLSearchParams(href.slice(query + 1)).get(REQUEST_PARAM);
};
