import { NextResponse } from "next/server";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { keepSsoState, ssoService } from "@/api/modules/sso";

/**
 * Connect — the signed-in person links their own account to the IdP (the only way a System Owner is
 * linked). The page then navigates to `redirectUrl`.
 */
export const POST = withErrorMiddleware(async () => {
  const started = await ssoService.connect("/preferences");
  const res = NextResponse.json({ redirectUrl: started.redirectUrl });
  keepSsoState(res, started);
  return res;
});
