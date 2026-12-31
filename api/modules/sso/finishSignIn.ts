import { NextResponse } from "next/server";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { SSO_STATE_COOKIE } from "@/config/security/sessionCookieNames";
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
 * Turns the IdP's answer into a redirect on this company's host: a session's cookies and the page the person
 * was going to; the second step's challenge and the login page in that state; or, for Connect, back to
 * My Preferences. The SSO cookie goes in every case. 303, so a SAML POST becomes a GET.
 */
export const finishSignIn = (origin: string, subdomain: string, result: SsoOutcome): NextResponse => {
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  const res = result.kind === "linked"
    ? to("/preferences?sso=connected")
    : endSignIn(result, { company: subdomain, returnTo: result.returnTo, answer: to });
  dropSsoState(res);
  return res;
};

/** Every refusal is one sentence on the login page; the reason is in the journal. */
export const ssoFailed = (origin: string): NextResponse => {
  const res = NextResponse.redirect(new URL("/login?sso=failed", origin), 303);
  dropSsoState(res);
  return res;
};
