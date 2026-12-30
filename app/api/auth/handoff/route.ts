import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { setMfaChallengeCookie, setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { rememberCompany } from "@/api/modules/companyAddress";
import { secondStepPath } from "@/api/modules/sso";
import publicConfig from "@/config/publicConfig";
import { TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest, requestOrigin } from "@/lib/companyAddress";

/**
 * `GET <company>/api/auth/handoff?token=…` — the end of a registration that happened on the root. The token
 * opens the owner's session here, on the company's own address, or its second step; then `/setup` (the app's gate
 * sends a set-up company on to its home). A dead or foreign token lands on the login.
 */
export const GET = async (req: NextRequest) => {
  const company = companyOfRequest(req.headers);
  const origin = requestOrigin(req.headers, publicConfig.web);
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  if (!company) return to("/login");
  try {
    const trusted = (await cookies()).get(TRUSTED_DEVICE_COOKIE)?.value;
    const result = await hrisAuthSessionService.handoff(req.nextUrl.searchParams.get("token") ?? "", company, trusted);
    if (result.kind === "mfa") {
      const res = to(secondStepPath(result.mfa, "/setup"));
      setMfaChallengeCookie(res, result.challengeToken, result.mfa);
      return res;
    }
    const res = to("/setup");
    setSessionCookies(res, result.tokens);
    rememberCompany(res, company);
    return res;
  } catch {
    return to("/login");
  }
};
