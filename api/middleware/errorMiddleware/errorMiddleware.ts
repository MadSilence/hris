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
        return NextResponse.json(response, { status: response.status.valueOf() });
      }
    };

const getErrorResponse = (e: unknown): ErrorResponse => ({
  status: getStatusCode(e),
  error: e instanceof Error ? e.name : "",
  code: e instanceof ApiError ? e.code : undefined,
  message: e instanceof Error ? e.message : "",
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
