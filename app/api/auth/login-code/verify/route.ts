import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { EMAIL_CODE_COOKIE, TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/** The login code as typed. A session, or the second step — answered as where the browser goes next. */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const subdomain = companyOfRequest(req.headers) ?? "";
  const store = await cookies();
  const result = await hrisAuthSessionService.loginCodeLogIn(
    { subdomain, email: String(payload?.email ?? ""), code: String(payload?.code ?? ""), browserToken: store.get(EMAIL_CODE_COOKIE)?.value ?? "" },
    store.get(TRUSTED_DEVICE_COOKIE)?.value,
  );
  return endSignIn(result, {
    company: subdomain,
    returnTo: typeof payload?.next === "string" ? payload.next : null,
    answer: (next) => NextResponse.json({ ok: true, next }),
  });
});
