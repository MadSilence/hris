import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { clearSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { REFRESH_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * Ends the session on the server first, then on this browser. An unreachable backend does not keep the person signed
 * in: the cookies go regardless. All three of them: a leftover refresh token would quietly renew the ended session on
 * the next 401, and a leftover marker tells the app there is a session.
 */
export const POST = async () => {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    try {
      await hrisAuthSessionService.logout(refreshToken);
    } catch (error) {
      console.warn("Sign-out could not reach the backend; the cookies are cleared anyway.", error);
    }
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookies(res);
  return res;
};
