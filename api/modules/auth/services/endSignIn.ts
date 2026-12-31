import type { NextResponse } from "next/server";

import { setMfaChallengeCookie, setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import type { SignInResult } from "@/api/modules/auth/services/sessionTokens";
import { rememberCompany } from "@/api/modules/companyAddress";
import { safeReturnPath, secondStepPath } from "@/lib/companyAddress";

/**
 * How every sign-in ends, whichever way it began: the session's cookies and the page the person was going to, or the
 * second step's challenge and its route. `answer` makes the response for that path — a redirect, or JSON for a form.
 */
export const endSignIn = (
  result: SignInResult,
  { company, returnTo, answer }: { company: string | null | undefined; returnTo: string | null | undefined; answer: (path: string) => NextResponse },
): NextResponse => {
  const page = safeReturnPath(returnTo);
  if (result.kind === "mfa") {
    const res = answer(secondStepPath(result.mfa, page));
    setMfaChallengeCookie(res, result.challengeToken, result.mfa);
    return res;
  }
  const res = answer(page);
  setSessionCookies(res, result.tokens);
  if (company) rememberCompany(res, company);
  return res;
};
