import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { setEmailCodeCookie } from "@/api/modules/auth/services/sessionCookies";
import { EMAIL_CODE_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * Registration's code and its *resend*: a six-digit code to the address. The browser gets a `__Host-code`
 * value the first time; the code is bound to it, so it works only here. The answer is the same whatever the address.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const store = await cookies();
  const browserToken = store.get(EMAIL_CODE_COOKIE)?.value ?? randomBytes(32).toString("base64url");
  await hrisAuthSessionService.registrationCode(String(payload?.email ?? ""), browserToken);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  setEmailCodeCookie(res, browserToken, { sameSite: "strict" });
  return res;
});
