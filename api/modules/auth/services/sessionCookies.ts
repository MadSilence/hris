import { randomBytes } from "node:crypto";
import type { NextResponse } from "next/server";

import type { SessionTokens } from "@/api/modules/auth/services/sessionTokens";
import {
  ACCESS_COOKIE,
  EMAIL_CODE_COOKIE,
  LOGIN_NEXT_COOKIE,
  MFA_CHALLENGE_COOKIE,
  PROVIDER_BACK_COOKIE,
  PROVIDER_ORIGIN_COOKIE,
  REFRESH_COOKIE,
  SESSION_MARKER_COOKIE,
  SIGNUP_DRAFT_COOKIE,
  SIGNUP_PROVIDER_COOKIE,
  SSO_STATE_COOKIE,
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

/** The value an emailed code is bound to: the browser's own, or a new one the first time it asks. */
export const emailCodeBrowserToken = (store: { get: (name: string) => { value: string } | undefined }): string =>
  store.get(EMAIL_CODE_COOKIE)?.value ?? randomBytes(32).toString("base64url");

/** Out of reach of the page's script, for this host alone. Cleared by the same attributes with no time left. */
const HOST_COOKIE = { httpOnly: true, secure: true, path: "/" } as const;

const TEN_MINUTES = 10 * 60;

/** The page the emailed link will go to. `Lax`: the link comes from a mail. */
export const setLoginNextCookie = (res: CookieTarget, next: string): void => {
  res.cookies.set({ ...HOST_COOKIE, name: LOGIN_NEXT_COOKIE, value: next, sameSite: "lax", maxAge: TEN_MINUTES });
};

export const clearLoginNextCookie = (res: CookieTarget): void => {
  res.cookies.set({ ...HOST_COOKIE, name: LOGIN_NEXT_COOKIE, value: "", sameSite: "lax", maxAge: 0 });
};

export const setSignupDraftCookie = (res: CookieTarget, draftToken: string): void => {
  res.cookies.set({ ...HOST_COOKIE, name: SIGNUP_DRAFT_COOKIE, value: draftToken, sameSite: "strict", maxAge: 30 * 60 });
};

export const clearSignupDraftCookie = (res: CookieTarget): void => {
  res.cookies.set({ ...HOST_COOKIE, name: SIGNUP_DRAFT_COOKIE, value: "", sameSite: "strict", maxAge: 0 });
};

/** `Lax`: it is set on the way back from the provider, and read by the page that navigation opens. */
export const setSignupProviderCookie = (res: CookieTarget, draft: string): void => {
  res.cookies.set({ ...HOST_COOKIE, name: SIGNUP_PROVIDER_COOKIE, value: draft, sameSite: "lax", maxAge: TEN_MINUTES });
};

export const clearSignupProviderCookie = (res: CookieTarget): void => {
  res.cookies.set({ ...HOST_COOKIE, name: SIGNUP_PROVIDER_COOKIE, value: "", sameSite: "lax", maxAge: 0 });
};

/** `answeredByPost`: a SAML answer is a cross-site POST, which only a `None` cookie rides back with. */
export const setSsoStateCookie = (res: CookieTarget, stateHash: string, { answeredByPost = false }: { answeredByPost?: boolean } = {}): void => {
  res.cookies.set({ ...HOST_COOKIE, name: SSO_STATE_COOKIE, value: stateHash, sameSite: answeredByPost ? "none" : "lax", maxAge: TEN_MINUTES });
};

export const clearSsoStateCookie = (res: CookieTarget): void => {
  res.cookies.set({ ...HOST_COOKIE, name: SSO_STATE_COOKIE, value: "", sameSite: "lax", maxAge: 0 });
};

/** What a provider's round trip leaves on the host it began on: its binding to this browser, and the button's page. */
export const setProviderRoundTripCookies = (res: CookieTarget, { originBinding, back }: { originBinding: string; back: string }): void => {
  res.cookies.set({ ...HOST_COOKIE, name: PROVIDER_ORIGIN_COOKIE, value: originBinding, sameSite: "lax", maxAge: TEN_MINUTES });
  res.cookies.set({ ...HOST_COOKIE, name: PROVIDER_BACK_COOKIE, value: back, sameSite: "lax", maxAge: TEN_MINUTES });
};

export const clearProviderRoundTripCookies = (res: CookieTarget): void => {
  res.cookies.set({ ...HOST_COOKIE, name: PROVIDER_ORIGIN_COOKIE, value: "", sameSite: "lax", maxAge: 0 });
  res.cookies.set({ ...HOST_COOKIE, name: PROVIDER_BACK_COOKIE, value: "", sameSite: "lax", maxAge: 0 });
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
