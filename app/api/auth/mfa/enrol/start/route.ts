import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { MFA_CHALLENGE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/** The company requires a factor the person has not got: the key to scan, inside the sign-in. */
export const POST = withErrorMiddleware(async (req) => {
  const subdomain = companyOfRequest(req.headers) ?? "";
  const challengeToken = (await cookies()).get(MFA_CHALLENGE_COOKIE)?.value ?? "";
  return NextResponse.json(await hrisAuthSessionService.enrolAtSignInStart(challengeToken, subdomain));
});
