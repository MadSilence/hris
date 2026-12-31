import { errorCodes } from "@/lib/errors/codes";
import type { NextRequest } from "next/server";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ValidationError } from "@/components/clients/exceptions";
import { UPLOAD_CEILING_MB, megabytes } from "@/config/uploadCeiling";

/** Under this a broken body is a dropped connection; above it, the proxy's ceiling. */
const PROXY_CEILING_BYTES = megabytes(UPLOAD_CEILING_MB);

const codeForBroken = (req: NextRequest): string =>
  Number(req.headers.get("content-length") ?? 0) > PROXY_CEILING_BYTES ? errorCodes.common.UPLOAD_TOO_LARGE : errorCodes.common.UPLOAD_UNREADABLE;

/**
 * A multipart upload passed through as it comes, so the browser can show progress — which a server action cannot
 * report. The backend's answer goes back whatever its status, with the request id support looks up; Java checks the
 * right, the type and the size. Wrapped in `withErrorMiddleware`, a backend out of reach answers as every other route.
 */
export const forwardUpload = async (req: NextRequest, path: string): Promise<Response> => {
  const formData = await req.formData().catch((cause) => {
    // Past `proxyClientMaxBodySize` the body arrives cut short, which reads as a broken form.
    throw new ValidationError("The upload did not arrive whole", { cause, status: 422, code: codeForBroken(req) });
  });
  const response = await hrisApiClient.raw(path, { method: "POST", body: formData });
  const requestId = response.headers.get("X-Request-Id");
  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
      ...(requestId ? { "X-Request-Id": requestId } : {}),
    },
  });
};
