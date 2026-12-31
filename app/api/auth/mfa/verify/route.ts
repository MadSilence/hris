import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { clearMfaChallengeCookie, setTrustedDeviceCookie } from "@/api/modules/auth/services/sessionCookies";
import { MFA_CHALLENGE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/**
 * The second step of a sign-in: a code or a backup code against the challenge in `__Host-mfa`. On
 * success the session's cookies are set, the challenge cookie goes, and — if asked and allowed — the
 * device is remembered. A wrong code keeps the challenge: five tries, then sign in again.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const subdomain = companyOfRequest(req.headers) ?? "";
  const challengeToken = (await cookies()).get(MFA_CHALLENGE_COOKIE)?.value ?? "";

  const verified = await hrisAuthSessionService.verifyMfa({
    challengeToken,
    code: typeof payload?.code === "string" ? payload.code : undefined,
    backupCode: typeof payload?.backupCode === "string" ? payload.backupCode : undefined,
    rememberDevice: payload?.rememberDevice === true,
    subdomain,
  });

  const res = endSignIn({ kind: "session", tokens: verified.tokens }, {
    company: subdomain,
    returnTo: null,
    answer: () => NextResponse.json({ ok: true, backupCodesLeft: verified.backupCodesLeft ?? null }),
  });
  clearMfaChallengeCookie(res);
  if (verified.trustedDeviceToken) setTrustedDeviceCookie(res, verified.trustedDeviceToken);
  return res;
});
