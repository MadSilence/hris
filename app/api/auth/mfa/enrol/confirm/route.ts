import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { clearMfaChallengeCookie } from "@/api/modules/auth/services/sessionCookies";
import { MFA_CHALLENGE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/** The first code of an enrolment inside a sign-in: the session opens, and the backup codes are shown once. */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const subdomain = companyOfRequest(req.headers) ?? "";
  const challengeToken = (await cookies()).get(MFA_CHALLENGE_COOKIE)?.value ?? "";

  const verified = await hrisAuthSessionService.enrolAtSignInConfirm(
    challengeToken,
    typeof payload?.code === "string" ? payload.code : "",
    subdomain,
  );
  const res = endSignIn({ kind: "session", tokens: verified.tokens }, {
    company: subdomain,
    returnTo: null,
    answer: () => NextResponse.json({ ok: true, backupCodes: verified.backupCodes ?? [] }),
  });
  clearMfaChallengeCookie(res);
  return res;
});
