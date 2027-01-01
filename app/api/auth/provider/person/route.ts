import { NextResponse, type NextRequest } from "next/server";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { isPersonPurpose, providerService } from "@/api/modules/provider";
import { isSharedProvider } from "@/models/identity";
import { setProviderRoundTripCookies } from "@/api/modules/auth/services/sessionCookies";
import { safeReturnPath } from "@/lib/companyAddress";

/**
 * Signed in: connect one's own Google or Microsoft account, or the company's domain (CONNECT, DOMAIN_CONNECT). The page then
 * navigates to `redirectUrl`. A failed round trip comes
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
  setProviderRoundTripCookies(res, {
    originBinding: started.originBinding,
    back: body.backTo ? safeReturnPath(body.backTo) : returnTo,
  });
  return res;
});
