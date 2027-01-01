import { NextResponse } from "next/server";
import { clearSsoStateCookie } from "@/api/modules/auth/services/sessionCookies";
import publicConfig from "@/config/publicConfig";
import { PROVIDER_PROBLEM, rootOrigin } from "@/lib/companyAddress";

/**
 * On the root's own address, which the auth host is an alias of: nobody knows which company the person came
 * from, so the only way on is the root's login.
 */
export const providerProblem = (): NextResponse => {
  const res = NextResponse.redirect(`${rootOrigin(publicConfig.web)}${PROVIDER_PROBLEM}`, 303);
  clearSsoStateCookie(res);
  return res;
};
