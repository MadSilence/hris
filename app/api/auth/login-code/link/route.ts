import { errorCodes } from "@/lib/errors/codes";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { ApiError } from "@/components/clients/exceptions";
import publicConfig from "@/config/publicConfig";
import { EMAIL_CODE_COOKIE, LOGIN_NEXT_COOKIE, TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest, requestOrigin } from "@/lib/companyAddress";

/**
 * `GET <company>/api/auth/login-code/link?token=…` — "Log in with one click" in the login-code email. It works only in the browser that
 * asked for the code; anywhere else the login says so, and the code can still be typed there.
 */
export const GET = async (req: NextRequest) => {
  const company = companyOfRequest(req.headers);
  const origin = requestOrigin(req.headers, publicConfig.web);
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  if (!company) return to("/login");
  const store = await cookies();
  const returnTo = store.get(LOGIN_NEXT_COOKIE)?.value;
  try {
    const result = await hrisAuthSessionService.loginCodeLogIn(
      { subdomain: company, linkToken: req.nextUrl.searchParams.get("token") ?? "", browserToken: store.get(EMAIL_CODE_COOKIE)?.value ?? "" },
      store.get(TRUSTED_DEVICE_COOKIE)?.value,
    );
    const res = endSignIn(result, { company, returnTo, answer: to });
    res.cookies.set({ name: LOGIN_NEXT_COOKIE, value: "", httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
    return res;
  } catch (error) {
    const otherBrowser = error instanceof ApiError && error.code === errorCodes.auth.EMAIL_CODE_OTHER_BROWSER;
    const next = returnTo ? `&next=${encodeURIComponent(returnTo)}` : "";
    return to(`/login?code=${otherBrowser ? "other-browser" : "expired"}${next}`);
  }
};
