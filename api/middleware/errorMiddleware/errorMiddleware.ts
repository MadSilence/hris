import { NextRequestHandler } from "@/api/utils/apiRequestWrapper";
import { NextRequest, NextResponse } from "next/server";
import { UnauthorizedError as JwtUnauthorizedError } from "@/api/modules/auth/services/jwtService";
import { HttpStatusCode } from "@/api/models/http";
import {
  ApiError,
  BackendUnavailableError,
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  NotEntitledError,
  ValidationError,
} from "@/components/clients/exceptions";
import { reportError } from "@/lib/monitoring/reportError";

/**
 * What a route handler answers when it fails. `code` is the user-facing dictionary key; `message` is the backend's
 * technical English, for logs and diagnosis.
 */
export type ErrorResponse = {
  status: HttpStatusCode;
  error?: string;
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** The values the backend interpolated into its own message, so the dictionary can use them. */
  params?: string[];
  requestId?: string;
  /** The login's refusal from the third wrong password in a row: the alert offers the reset link. */
  offerPasswordReset?: boolean;
}

export const withErrorMiddleware =
  <T>(handler: NextRequestHandler<T>) =>
    async (request: NextRequest, params: T) => {
      try {
        return await handler(request, params);
      } catch (e) {
        const response = getErrorResponse(e);
        if (isFault(e, response.status)) {
          reportError(e, "route");
          console.error("route handler failed:", e instanceof ApiError ? e.code ?? e.name : e,
            e instanceof Error ? e.message : "", response.requestId ? `requestId=${response.requestId}` : "");
        }
        return NextResponse.json(response, {
          status: response.status.valueOf(),
          headers: response.requestId ? { "X-Request-Id": response.requestId } : undefined,
        });
      }
    };

/** Something broke, on the far side or here — a refusal is an answer and is not reported. */
const isFault = (e: unknown, status: HttpStatusCode): boolean => status.valueOf() >= 500 && !(e instanceof JwtUnauthorizedError);

/**
 * The backend's own words for a refusal, and nothing else: a fault's text names our code or an inner address, and
 * belongs to the log.
 */
const refusalText = (e: unknown, status: HttpStatusCode): string | undefined =>
  e instanceof ApiError && status.valueOf() < 500 ? e.message : undefined;

const getErrorResponse = (e: unknown): ErrorResponse => ({
  status: getStatusCode(e),
  error: e instanceof ApiError ? e.name : undefined,
  code: e instanceof ApiError ? e.code : undefined,
  message: refusalText(e, getStatusCode(e)),
  fieldErrors: e instanceof ApiError ? e.fieldErrors : undefined,
  params: e instanceof ApiError ? e.params : undefined,
  requestId: e instanceof ApiError ? e.requestId : undefined,
  offerPasswordReset: e instanceof ApiError ? e.offerPasswordReset : undefined,
});

const getStatusCode = (e: unknown): HttpStatusCode => {
  if (e instanceof JwtUnauthorizedError || e instanceof UnauthorizedError) return HttpStatusCode.UNAUTHORIZED;
  if (e instanceof ForbiddenError) return HttpStatusCode.FORBIDDEN;
  if (e instanceof NotEntitledError) return HttpStatusCode.PAYMENT_REQUIRED;
  if (e instanceof NotFoundError) return HttpStatusCode.NOT_FOUND;
  if (e instanceof ConflictError) return HttpStatusCode.CONFLICT;
  if (e instanceof ValidationError) return HttpStatusCode.UNPROCESSABLE_ENTITY;
  if (e instanceof BadRequestError) return HttpStatusCode.BAD_REQUEST;
  if (e instanceof BackendUnavailableError) return HttpStatusCode.SERVICE_UNAVAILABLE;
  // A refusal for asking too often stays 429 (the fifth wrong code, a resend too soon), not a 500.
  if (e instanceof ApiError && e.status === HttpStatusCode.TOO_MANY_REQUESTS) return HttpStatusCode.TOO_MANY_REQUESTS;
  return HttpStatusCode.INTERNAL_SERVER_ERROR;
}
