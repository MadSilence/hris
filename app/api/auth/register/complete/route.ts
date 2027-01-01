import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { handoffAddress } from "@/api/modules/auth/services/handoffAddress";
import { clearEmailCodeCookie, clearSignupDraftCookie } from "@/api/modules/auth/services/sessionCookies";
import { SIGNUP_DRAFT_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * The company, its owner and a password. The session belongs to the new company's own address, which this host
 * cannot set cookies for, so the answer is where to go: that address's handoff, with a one-minute token.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const draftToken = (await cookies()).get(SIGNUP_DRAFT_COOKIE)?.value ?? "";
  const registered = await hrisAuthSessionService.registrationComplete({
    draftToken,
    firstName: String(payload?.firstName ?? ""),
    lastName: String(payload?.lastName ?? ""),
    companyName: String(payload?.companyName ?? ""),
    subdomain: String(payload?.subdomain ?? ""),
    password: String(payload?.password ?? ""),
  });
  const res = NextResponse.json({ ok: true, next: handoffAddress(registered) }, { status: 200 });
  clearSignupDraftCookie(res);
  clearEmailCodeCookie(res, { sameSite: "strict" });
  return res;
});
