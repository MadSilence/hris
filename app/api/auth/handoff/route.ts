import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import publicConfig from "@/config/publicConfig";
import { TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest, requestOrigin } from "@/lib/companyAddress";

/**
 * `GET <company>/api/auth/handoff?token=…` — the end of a registration that happened on the root. The token
 * opens the owner's session here, on the company's own address, or its second step; then `/setup` (the app's gate
 * sends a set-up company on to its home). A dead or foreign token lands on the login.
 */
export const GET = async (req: NextRequest) => {
  const company = companyOfRequest(req.headers);
  const origin = requestOrigin(req.headers, publicConfig.web);
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  if (!company) return to("/login");
  try {
    const trusted = (await cookies()).get(TRUSTED_DEVICE_COOKIE)?.value;
    const result = await hrisAuthSessionService.handoff(req.nextUrl.searchParams.get("token") ?? "", company, trusted);
    return endSignIn(result, { company, returnTo: "/setup", answer: to });
  } catch {
    return to("/login");
  }
};
