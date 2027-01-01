import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { handoffAddress } from "@/api/modules/auth/services/handoffAddress";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { clearSignupProviderCookie } from "@/api/modules/auth/services/sessionCookies";
import { SIGNUP_PROVIDER_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * The company from a Google or Microsoft draft. As with the password registration the session belongs to the new company's own address,
 * so the answer is where to go: that address's handoff.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const registered = await hrisAuthSessionService.registrationProviderComplete({
    draftToken: (await cookies()).get(SIGNUP_PROVIDER_COOKIE)?.value ?? "",
    firstName: String(payload?.firstName ?? ""),
    lastName: String(payload?.lastName ?? ""),
    companyName: String(payload?.companyName ?? ""),
    subdomain: String(payload?.subdomain ?? ""),
  });
  const res = NextResponse.json({ ok: true, next: handoffAddress(registered) }, { status: 200 });
  clearSignupProviderCookie(res);
  return res;
});
