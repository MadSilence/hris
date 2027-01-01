import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { ownerEmailService } from "@/api/modules/auth/services/ownerEmailService";
import { emailCodeBrowserToken, setEmailCodeCookie } from "@/api/modules/auth/services/sessionCookies";

/** A code to the owner's own address, bound to this browser's `__Host-code` like every emailed code. */
export const POST = withErrorMiddleware(async () => {
  const browserToken = emailCodeBrowserToken(await cookies());
  await ownerEmailService.sendCode(browserToken);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  setEmailCodeCookie(res, browserToken);
  return res;
});
