import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ApiError } from "@/components/clients/exceptions";

type RouteContext = {
  params: Promise<{ token: string }>;
};

/**
 * Streams an ICS feed from the backend. Deliberately not wrapped in `apiRequestWrapper`: calendar apps fetch it with no
 * cookie and no Authorization header; the token in the path is the credential, and the backend checks it. Proxied so
 * the URL a person copies is on the app's own origin, not the backend's.
 */
export async function GET(_req: Request, context: RouteContext) {
  const { token: segment } = await context.params;

  // The segment carries the extension ("<token>.ics"): strip it, or the dot fails the check below.
  const token = segment.replace(/\.ics$/i, "");

  // Any path segment is a token, so refuse anything that could climb out of the feed namespace.
  if (!/^[A-Za-z0-9_-]+$/.test(token)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const upstream = await hrisApiClient.fetch(`/calendar-feeds/ics/${token}.ics`, "text/calendar");
    const body = await upstream.text();

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'inline; filename="calendar.ics"',
        "Cache-Control": "private, max-age=900",
      },
    });
  } catch (error) {
    // Read too often: a calendar app told "not found" drops the subscription, so it is told to come back later.
    if (error instanceof ApiError && error.status === 429) {
      return new Response("Too many requests", { status: 429, headers: { "Retry-After": "3600" } });
    }
    // A revoked or invented token must not confirm that anything was ever there.
    return new Response("Not found", { status: 404 });
  }
}
