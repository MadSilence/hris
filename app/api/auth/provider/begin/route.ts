import { NextResponse, type NextRequest } from "next/server";
import { providerProblem, providerService } from "@/api/modules/provider";
import { setSsoStateCookie } from "@/api/modules/auth/services/sessionCookies";

/**
 * On the auth host: the ticket from `start` is spent, the state's hash kept in this host's `__Host-sso`, and the
 * browser sent to the provider's account chooser.
 */
export const GET = async (req: NextRequest) => {
  try {
    const begun = await providerService.begin(req.nextUrl.searchParams.get("r") ?? "");
    const res = NextResponse.redirect(begun.authorizeUrl, 303);
    setSsoStateCookie(res, begun.stateHash);
    return res;
  } catch {
    return providerProblem();
  }
};
