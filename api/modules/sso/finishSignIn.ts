import { NextResponse } from "next/server";
import {
  setMfaChallengeCookie,
  setSessionCookies,
} from "@/api/modules/auth/services/sessionCookies";
import { rememberCompany } from "@/api/modules/companyAddress";
import { SSO_STATE_COOKIE } from "@/config/security/sessionCookieNames";
import { APP_HOME, safeReturnPath } from "@/lib/companyAddress";
import type { SsoOutcome, SsoStarted } from "./ssoService";

const STATE_COOKIE = { name: SSO_STATE_COOKIE, httpOnly: true, secure: true, path: "/" } as const;

/** Keeps the state's hash in the browser that asked, for ten minutes, in a cookie its answer can ride back with. */
export const keepSsoState = (res: NextResponse, started: SsoStarted): void => {
  res.cookies.set({ ...STATE_COOKIE, value: started.stateHash, sameSite: started.answeredByPost ? "none" : "lax", maxAge: 10 * 60 });
};

const dropSsoState = (res: NextResponse): void => {
  res.cookies.set({ ...STATE_COOKIE, value: "", sameSite: "lax", maxAge: 0 });
};

/**
 * The second step's own route (sign-in-second-step): the code, or setting a factor up when the company requires one
 * the person has not got. `next` travels with it, already checked.
 */
export const secondStepPath = (mfa: "CHALLENGE" | "ENROL", returnTo: string | null): string => {
  const next = safeReturnPath(returnTo);
  const query = next && next !== APP_HOME ? `?next=${encodeURIComponent(next)}` : "";
  return `${mfa === "ENROL" ? "/login/set-up-two-step" : "/login/second-step"}${query}`;
};

/**
 * Turns the IdP's answer into a redirect on this company's host: a session's cookies and the page the person
 * was going to; the second step's challenge and the login page in that state; or, for Connect, back to
 * My Preferences. The SSO cookie goes in every case. 303, so a SAML POST becomes a GET.
 */
export const finishSignIn = (origin: string, subdomain: string, result: SsoOutcome): NextResponse => {
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  let res: NextResponse;
  if (result.kind === "linked") {
    res = to("/preferences?sso=connected");
  } else if (result.kind === "mfa") {
    res = to(secondStepPath(result.mfa, result.returnTo));
    setMfaChallengeCookie(res, result.challengeToken, result.mfa);
  } else {
    res = to(safeReturnPath(result.returnTo));
    setSessionCookies(res, result.tokens);
    rememberCompany(res, subdomain);
  }
  dropSsoState(res);
  return res;
};

/** Every refusal is one sentence on the login page; the reason is in the journal. */
export const ssoFailed = (origin: string): NextResponse => {
  const res = NextResponse.redirect(new URL("/login?sso=failed", origin), 303);
  dropSsoState(res);
  return res;
};
