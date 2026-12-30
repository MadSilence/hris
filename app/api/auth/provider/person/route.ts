import { NextResponse, type NextRequest } from "next/server";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { isPersonPurpose, isSharedProvider, keepCookie, providerService } from "@/api/modules/provider";
import { PROVIDER_BACK_COOKIE, PROVIDER_ORIGIN_COOKIE } from "@/config/security/sessionCookieNames";
import { safeReturnPath } from "@/lib/companyAddress";

/**
 * Signed in: connect one's own Google or Microsoft account, prove it is you again with it, or connect the company's
 * domain (CONNECT, REAUTH, DOMAIN_CONNECT). Java asks a connect for a fresh proof first
 * (`AUTH00009`, answered by the step-up dialog); the page then navigates to `redirectUrl`. A failed round trip comes
 * back to `backTo`, or to `returnTo` when the two are one page.
 */
export const POST = withErrorMiddleware(async (req: NextRequest) => {
  const body = (await req.json()) as { purpose?: string; provider?: string; returnTo?: string; backTo?: string };
  if (!isPersonPurpose(body.purpose) || !isSharedProvider(body.provider)) {
    return NextResponse.json({ code: "VALIDATION_ERROR" }, { status: 400 });
  }
  const returnTo = safeReturnPath(body.returnTo ?? "/preferences");
  const started = await providerService.startForPerson({ purpose: body.purpose, provider: body.provider, returnTo });
  const res = NextResponse.json({ redirectUrl: started.beginUrl });
  keepCookie(res, PROVIDER_ORIGIN_COOKIE, started.originBinding);
  keepCookie(res, PROVIDER_BACK_COOKIE, body.backTo ? safeReturnPath(body.backTo) : returnTo);
  return res;
});
