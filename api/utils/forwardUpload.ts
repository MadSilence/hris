import { errorCodes } from "@/lib/errors/codes";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { BackendUnavailableError, ValidationError } from "@/components/clients/exceptions";
import publicConfig from "@/config/publicConfig";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

const backendUrl = (): string => process.env.BACKEND_URL || new URL(publicConfig.auth.issuerUri).origin;

/** Under this a broken body is a dropped connection; above it, the proxy's ceiling. */
const PROXY_CEILING_BYTES = 26 * 1024 * 1024;

const codeForBroken = (req: NextRequest): string =>
  Number(req.headers.get("content-length") ?? 0) > PROXY_CEILING_BYTES ? errorCodes.common.UPLOAD_TOO_LARGE : errorCodes.common.UPLOAD_UNREADABLE;

/**
 * A multipart upload passed through as it comes, so the browser can show progress — which a server action cannot
 * report. The backend's answer goes back whatever its status, with the request id support looks up; Java checks the
 * right, the type and the size. Wrapped in `withErrorMiddleware`, a backend out of reach answers as every other route.
 */
export const forwardUpload = async (req: NextRequest, path: string): Promise<Response> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value ?? "";
  const formData = await req.formData().catch((cause) => {
    // Past `proxyClientMaxBodySize` the body arrives cut short, which reads as a broken form.
    throw new ValidationError("The upload did not arrive whole", { cause, status: 422, code: codeForBroken(req) });
  });
  let response: Response;
  try {
    response = await fetch(`${backendUrl()}${path}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
      cache: "no-store",
    });
  } catch (cause) {
    throw new BackendUnavailableError("Cannot reach the API for an upload", { cause });
  }
  const requestId = response.headers.get("X-Request-Id");
  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
      ...(requestId ? { "X-Request-Id": requestId } : {}),
    },
  });
};
