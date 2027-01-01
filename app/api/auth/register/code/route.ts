import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { emailCodeBrowserToken, setEmailCodeCookie } from "@/api/modules/auth/services/sessionCookies";

/**
 * Registration's code and its *resend*: a six-digit code to the address. The browser gets a `__Host-code`
 * value the first time; the code is bound to it, so it works only here. The answer is the same whatever the address.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const browserToken = emailCodeBrowserToken(await cookies());
  await hrisAuthSessionService.registrationCode(String(payload?.email ?? ""), browserToken);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  setEmailCodeCookie(res, browserToken, { sameSite: "strict" });
  return res;
});
