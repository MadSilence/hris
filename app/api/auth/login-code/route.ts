import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { emailCodeBrowserToken, setEmailCodeCookie, setLoginNextCookie } from "@/api/modules/auth/services/sessionCookies";
import { companyOfRequest, safeReturnPath } from "@/lib/companyAddress";

/**
 * "Email me a login code": a code and a one-click link to the typed address, bound to this
 * browser's `__Host-code`. The company is the host, never the body. The answer is the same whatever exists.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const company = companyOfRequest(req.headers);
  const browserToken = emailCodeBrowserToken(await cookies());
  await hrisAuthSessionService.loginCodeSend(company ?? "", String(payload?.email ?? ""), browserToken);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  setEmailCodeCookie(res, browserToken);
  setLoginNextCookie(res, safeReturnPath(typeof payload?.next === "string" ? payload.next : null));
  return res;
});
