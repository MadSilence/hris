import { NextResponse, type NextRequest } from "next/server";
import publicConfig from "@/config/publicConfig";
import { requestOrigin } from "@/lib/companyAddress";
import { clearSignupProviderCookie } from "@/api/modules/auth/services/sessionCookies";

/**
 * *Not you?* on the provider draft: the draft is forgotten and registration starts again from the beginning. The provider shows its account chooser
 * next time (`prompt=select_account`), so another account can be picked there.
 */
export const GET = async (req: NextRequest) => {
  const res = NextResponse.redirect(new URL("/signup", requestOrigin(req.headers, publicConfig.web)), 303);
  clearSignupProviderCookie(res);
  return res;
};
