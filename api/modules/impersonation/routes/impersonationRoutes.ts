import { NextResponse } from "next/server";

import { setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { hrisApiImpersonationService } from "@/api/modules/impersonation/services/hrisImpersonationService";

export class ImpersonationRoutes {
  public async start(req: Request) {
    const body = await req.json().catch(() => ({}));

    const result = await hrisApiImpersonationService.start({
      targetUserId: body.targetUserId,
    });

    const res = NextResponse.json(
      {
        ok: true,
        impersonating: result.impersonating,
        actorId: result.actorId,
        subjectId: result.subjectId,
      },
      { status: 200 }
    );

    this.setAuthCookies(res, result.accessToken, result.refreshToken);

    return res;
  }

  public async stop(_req: Request) {
    const result = await hrisApiImpersonationService.stop();

    const res = NextResponse.json(
      {
        ok: true,
        impersonating: result.impersonating,
        actorId: result.actorId,
        subjectId: result.subjectId,
      },
      { status: 200 }
    );

    this.setAuthCookies(res, result.accessToken, result.refreshToken);

    return res;
  }

  /**
   * Through the same helper login uses, so the three cookies cannot drift apart. The refresh token is the impersonated
   * subject's, from the backend's `Set-Cookie`.
   */
  private setAuthCookies(res: NextResponse, accessToken: string, refreshToken?: string) {
    setSessionCookies(res, { accessToken, refreshToken });
  }
}

export const impersonationRoutes = new ImpersonationRoutes();
