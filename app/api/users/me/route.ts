import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { decodeJwt } from "jose";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

type HrisJwtPayload = {
  sub?: string;
  id?: string;
  act?: string;
  imp?: boolean;
};

/**
 * Who the session cookie says it is, decoded without asking Java — for the impersonation banner. Not a session check:
 * `decodeJwt` verifies neither signature nor `exp`. The session probe is `/api/me/access`.
 */
export const GET = apiRequestWrapper(async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;

  if (!accessToken) {
    // i18n-exempt: an API body for the client code, never shown
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = decodeJwt(accessToken) as HrisJwtPayload;

  const userId = String(payload.sub ?? payload.id ?? "");
  const impersonating = Boolean(payload.imp);

  return NextResponse.json({
    id: userId,
    impersonating,
    actorId: payload.act ? String(payload.act) : undefined,
    subjectId: userId,
  });
});
