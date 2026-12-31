import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { UnauthorizedError } from "@/components/clients/exceptions";
import { REFRESH_RACE } from "@/api/clients/hrisApiClient/sharedRenewal";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { clearSessionCookies, setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { REFRESH_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * Trades the refresh token for a new pair; the backend rotates it on every call, so the new one is written back.
 *
 * `REFRESH_RACE` (another tab just renewed; the shared cookie jar already holds the new cookies) tells the caller to
 * retry rather than sign out. Every other 401 clears the cookies, so the next page goes to sign-in.
 */
export const POST = withErrorMiddleware(async () => {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;

  if (!refreshToken) {
    // No token to trade: not an error worth a stack trace, just a session that has to start again.
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const tokens = await hrisAuthSessionService.refresh(refreshToken);
    const res = NextResponse.json({ ok: true }, { status: 200 });
    setSessionCookies(res, tokens);
    return res;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      if (error.code === REFRESH_RACE) {
        return NextResponse.json({ ok: true, raced: true }, { status: 200 });
      }
      const res = NextResponse.json({ ok: false }, { status: 401 });
      clearSessionCookies(res);
      return res;
    }
    throw error;
  }
});
