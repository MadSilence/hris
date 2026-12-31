import { endSignIn } from "@/api/modules/auth/services/endSignIn";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { authRoutes } from "@/api/modules/auth/routes/authRoutes";
import { TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest } from "@/lib/companyAddress";

/**
 * Signs in with a password. Two answers: a session — its cookies set here — or a
 * second step, `{ next: "mfa" }`, with the challenge kept in an httpOnly cookie the page never reads.
 */
export const POST = withErrorMiddleware(async (req) => {
    const payload = await req.json();
    // The company is the host the form was opened at, never a field in the body: the browser's address
    // bar is what the person sees, and it is what they are signing in to.
    const subdomain = companyOfRequest(req.headers) ?? "";
    const trustedDevice = (await cookies()).get(TRUSTED_DEVICE_COOKIE)?.value;

    const result = await authRoutes.login({
        email: payload?.email,
        password: payload?.password,
        subdomain,
    }, trustedDevice);

    return endSignIn(result, {
        company: subdomain,
        returnTo: null,
        // The login form knows where it goes next; it is only told whether a second step stands in between.
        answer: () => NextResponse.json(result.kind === "mfa" ? { ok: true, next: "mfa", mfa: result.mfa } : { ok: true }),
    });
});
