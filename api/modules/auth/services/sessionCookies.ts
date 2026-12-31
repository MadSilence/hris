import type { NextResponse } from "next/server";

import type { SessionTokens } from "@/api/modules/auth/services/sessionTokens";
import {
  ACCESS_COOKIE,
  EMAIL_CODE_COOKIE,
  MFA_CHALLENGE_COOKIE,
  REFRESH_COOKIE,
  SESSION_MARKER_COOKIE,
  TRUSTED_DEVICE_COOKIE,
} from "@/config/security/sessionCookieNames";

/**
 * 30 days, the backend's absolute session lifetime (`app.sessions.absolute-days`). The session itself lives on the
 * server and may end sooner, whatever the cookie says.
 */
const REFRESH_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/**
 * The access token lives 30 minutes; its cookie gets the session's lifetime on purpose. As a browser-session cookie it
 * vanished on close while the refresh token stayed, and every gate rendered a refusal. The expired value inside is
 * what triggers renew-and-replay.
 */
const SESSION_MAX_AGE_SECONDS = REFRESH_MAX_AGE_SECONDS;

/**
 * Where a session's cookies can be written: a route handler's response, or the request's own cookie store
 * (`{ cookies: await cookies() }`), which is how a server action renews an expired token.
 */
type CookieTarget = { cookies: Pick<NextResponse["cookies"], "set"> };

/** The readable marker the app checks. It always says the same, so writing it also asks whether cookies can be written. */
export const setSessionMarker = (res: CookieTarget): void => {
  res.cookies.set({
    name: SESSION_MARKER_COOKIE,
    value: "1",
    httpOnly: false,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
};

/**
 * Writes the session onto the browser — the access token, the refresh token and the readable marker the app checks —
 * shared by login, refresh and impersonation so the three cannot drift apart. Always `Secure` (the `__Host-` prefix
 * demands it). The refresh token is `SameSite=Strict`; the access cookie stays `Lax`, so a link from a mail lands
 * signed in.
 */
export const setSessionCookies = (res: CookieTarget, tokens: SessionTokens): void => {
  res.cookies.set({
    name: ACCESS_COOKIE,
    value: tokens.accessToken,
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  // The backend rotates it on every login and refresh; a response without one leaves the cookie standing.
  if (tokens.refreshToken) {
    res.cookies.set({
      name: REFRESH_COOKIE,
      value: tokens.refreshToken,
      httpOnly: true,
      sameSite: "strict",
      secure: true,
      path: "/",
      maxAge: REFRESH_MAX_AGE_SECONDS,
    });
  }

  setSessionMarker(res);
};

/**
 * The sign-in challenge: five minutes to answer the code, fifteen to set one up.
 * The cookie outlives neither.
 */
export const setMfaChallengeCookie = (res: NextResponse, token: string, purpose: "CHALLENGE" | "ENROL"): void => {
  res.cookies.set({
    name: MFA_CHALLENGE_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "strict",
    secure: true,
    path: "/",
    maxAge: purpose === "CHALLENGE" ? 5 * 60 : 15 * 60,
  });
};

export const clearMfaChallengeCookie = (res: NextResponse): void => {
  res.cookies.set({ name: MFA_CHALLENGE_COOKIE, value: "", httpOnly: true, sameSite: "strict", secure: true, path: "/", maxAge: 0 });
};

/** "Remember this device": its own cookie, for at most the 30 days a company may choose. */
export const setTrustedDeviceCookie = (res: NextResponse, token: string): void => {
  res.cookies.set({
    name: TRUSTED_DEVICE_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
};

/**
 * The browser an emailed code was asked for in, for the ten minutes the code lives. `Lax`, so the link in the email
 * finds it; registration has no such link and keeps it `Strict`.
 */
type EmailCodeCookieOptions = { sameSite?: "lax" | "strict" };

export const setEmailCodeCookie = (res: CookieTarget, browserToken: string, { sameSite = "lax" }: EmailCodeCookieOptions = {}): void => {
  res.cookies.set({ name: EMAIL_CODE_COOKIE, value: browserToken, httpOnly: true, secure: true, sameSite, path: "/", maxAge: 10 * 60 });
};

export const clearEmailCodeCookie = (res: CookieTarget, { sameSite = "lax" }: EmailCodeCookieOptions = {}): void => {
  res.cookies.set({ name: EMAIL_CODE_COOKIE, value: "", httpOnly: true, secure: true, sameSite, path: "/", maxAge: 0 });
};

/** Removes all three, with the same attributes they were set with — a `__Host-` cookie is not cleared otherwise. */
export const clearSessionCookies = (res: CookieTarget): void => {
  for (const [name, httpOnly, sameSite] of [
    [ACCESS_COOKIE, true, "lax"],
    [REFRESH_COOKIE, true, "strict"],
    [SESSION_MARKER_COOKIE, false, "lax"],
  ] as const) {
    res.cookies.set({ name, value: "", httpOnly, sameSite, secure: true, path: "/", maxAge: 0 });
  }
};
