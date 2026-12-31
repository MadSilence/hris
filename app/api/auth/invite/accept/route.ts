import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/**
 * "Join Acme": accepting an invitation with a password ends where a login ends — the session's cookies and the
 * welcome, or the second step's cookie and its route when the company requires a factor.
 * A route handler, not an action: it sets cookies.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const company = companyOfRequest(req.headers);
  const trusted = (await cookies()).get(TRUSTED_DEVICE_COOKIE)?.value;
  const result = await hrisAuthSessionService.acceptInvite(String(payload?.token ?? ""), String(payload?.password ?? ""), trusted);
  return endSignIn(result, { company, returnTo: "/welcome", answer: (next) => NextResponse.json({ ok: true, next }) });
});
