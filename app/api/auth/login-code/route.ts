import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { EMAIL_CODE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/**
 * "Email me a login code": a code and a one-click link to the typed address, bound to this
 * browser's `__Host-code`. The company is the host, never the body. The answer is the same whatever exists.
 */
export const POST = withErrorMiddleware(async (req) => {
  const payload = await req.json();
  const company = companyOfRequest(req.headers);
  const store = await cookies();
  const browserToken = store.get(EMAIL_CODE_COOKIE)?.value ?? randomBytes(32).toString("base64url");
  await hrisAuthSessionService.loginCodeSend(company ?? "", String(payload?.email ?? ""), browserToken);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set({ name: EMAIL_CODE_COOKIE, value: browserToken, httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 10 * 60 });
  return res;
});
