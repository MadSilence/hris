import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { setSignupDraftCookie } from "@/api/modules/auth/services/sessionCookies";
import { EMAIL_CODE_COOKIE } from "@/config/security/sessionCookieNames";

/** The sign-up's emailed code, in the browser that asked. Right, it opens the details form for half an hour. */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const browserToken = (await cookies()).get(EMAIL_CODE_COOKIE)?.value ?? "";
  const draftToken = await hrisAuthSessionService.registrationVerify(
    String(payload?.email ?? ""), String(payload?.code ?? ""), browserToken);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  setSignupDraftCookie(res, draftToken);
  return res;
});
