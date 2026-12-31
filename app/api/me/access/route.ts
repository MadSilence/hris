import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { AuthErrorMessage, UnauthorizedError } from "@/api/modules/auth/services/jwtService";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

export const dynamic = "force-dynamic";

const PASSED = ["ETag", "X-Request-Id"];

/**
 * The reader's rights, passed through as the server says them, so `ETag`, `If-None-Match` and 304 work and a refusal
 * keeps its status. Also the probe of whether the session is still alive.
 */
export const GET = withErrorMiddleware<unknown>(async (req: NextRequest) => {
  if (!(await cookies()).get(ACCESS_COOKIE)?.value) {
    throw new UnauthorizedError(AuthErrorMessage.INVALID);
  }
  const ifNoneMatch = req.headers.get("if-none-match");
  const answer = await hrisApiClient.raw("/me/access", {
    method: "GET",
    headers: ifNoneMatch ? { "If-None-Match": ifNoneMatch } : undefined,
  });

  const headers = new Headers();
  for (const name of PASSED) {
    const value = answer.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (answer.status === 304) return new Response(null, { status: 304, headers });
  headers.set("Content-Type", answer.headers.get("content-type") ?? "application/json");
  return new Response(await answer.text(), { status: answer.status, headers });
});
