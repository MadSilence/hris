import { errorCodes } from "@/lib/errors/codes";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { setMfaChallengeCookie, setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { rememberCompany } from "@/api/modules/companyAddress";
import { backPage, dropCookie, failedPage, providerService } from "@/api/modules/provider";
import { secondStepPath } from "@/api/modules/sso";
import { ApiError } from "@/components/clients/exceptions";
import publicConfig from "@/config/publicConfig";
import { PROVIDER_BACK_COOKIE, PROVIDER_ORIGIN_COOKIE, SIGNUP_PROVIDER_COOKIE, TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { APP_HOME, companyOfRequest, safeReturnPath, requestOrigin } from "@/lib/companyAddress";


/**
 * Back on the origin. With a handoff, Java spends it only here and only with
 * this browser's `__Host-provider-origin`, then does what the round trip was for: a session and the page the person
 * was going to (an invitation's `/welcome`), the second step, or — Connect, re-authentication — back to the page it
 * started from. Without one, the provider refused on the way: back to the page the button was on.
 */
export const GET = async (req: NextRequest) => {
  const company = companyOfRequest(req.headers);
  const origin = requestOrigin(req.headers, publicConfig.web);
  const params = req.nextUrl.searchParams;
  const store = await cookies();
  const to = (path: string) => {
    const res = NextResponse.redirect(new URL(path, origin), 303);
    dropCookie(res, PROVIDER_ORIGIN_COOKIE);
    dropCookie(res, PROVIDER_BACK_COOKIE);
    return res;
  };
  const failed = (inUse: boolean) => to(failedPage(backPage(store.get(PROVIDER_BACK_COOKIE)?.value), params.get("p"), inUse));

  const handoff = params.get("h");
  if (!handoff) return failed(false);
  try {
    const result = await providerService.finish({
      handoff,
      originBinding: store.get(PROVIDER_ORIGIN_COOKIE)?.value ?? null,
      subdomain: company,
      trustedDevice: store.get(TRUSTED_DEVICE_COOKIE)?.value ?? null,
    });
    if (result.kind === "signup") {
      // A registration asks for the company; the draft waits in a cookie of the root's own, never in the address bar.
      const res = to("/signup/company");
      res.cookies.set({ name: SIGNUP_PROVIDER_COOKIE, value: result.draft, httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 10 * 60 });
      return res;
    }
    if (result.kind === "linked") {
      const page = safeReturnPath(result.returnTo ?? "/preferences");
      // Home has nothing to say about it, and the query would stay in the address bar.
      if (page === APP_HOME) return to(page);
      const mark = result.purpose === "REAUTH" ? "confirmed" : "connected";
      return to(`${page}${page.includes("?") ? "&" : "?"}provider=${mark}`);
    }
    if (result.kind === "mfa") {
      const res = to(secondStepPath(result.mfa, result.returnTo));
      setMfaChallengeCookie(res, result.challengeToken, result.mfa);
      return res;
    }
    const res = to(safeReturnPath(result.returnTo));
    setSessionCookies(res, result.tokens);
    if (company) rememberCompany(res, company);
    return res;
  } catch (error) {
    return failed(error instanceof ApiError && error.code === errorCodes.identity.PROVIDER_ACCOUNT_IN_USE);
  }
};
