/**
 * Everything the backend can tell us about a refusal. `code` is what the user-facing dictionary looks up; `message`
 * is the backend's technical English and is never rendered as-is. `requestId` is the `X-Request-Id` quoted to support.
 */
import { errorCodes } from "@/lib/errors/codes";
export type ApiErrorInit = ErrorOptions & {
  status?: number;
  code?: string;
  fieldErrors?: Record<string, string>;
  requestId?: string;
  /** The values the backend interpolated into its own message, sent separately so the dictionary entry can carry the placeholders. */
  params?: string[];
  /** The login's wrong-password refusal from the third in a row for the address: offer the reset link. */
  offerPasswordReset?: boolean;
};

/** Base for every failure that came back from an API — ours or the backend's. */
export class ApiError extends Error {
  public readonly status?: number;
  public readonly code?: string;
  public readonly fieldErrors?: Record<string, string>;
  public readonly requestId?: string;
  public readonly params?: string[];
  public readonly offerPasswordReset?: boolean;

  public constructor(message?: string, init: ApiErrorInit = {}) {
    super(message, init);
    this.name = new.target.name;
    this.status = init.status;
    this.code = init.code;
    this.fieldErrors = init.fieldErrors;
    this.requestId = init.requestId;
    this.params = init.params;
    this.offerPasswordReset = init.offerPasswordReset;
  }
}

/** 500 and friends, a response we could not parse, or a status with no class of its own; `status` tells them apart. */
export class ServerError extends ApiError {}

export class NotFoundError extends ApiError {}

/** A 400: the request itself could not be read. Domain refusals answer 409 or 422. */
export class BadRequestError extends ApiError {}

/**
 * 409 — the request was fine, the current state refuses it: already archived, in use, not empty.
 * The user cannot fix this by editing a field, so it belongs in a card, not under an input.
 */
export class ConflictError extends ApiError {}

/**
 * 422 — the input is wrong and the user can fix it. `fieldErrors` says which field when the backend
 * knows; the form stays open either way.
 */
export class ValidationError extends ApiError {}

export class UnauthorizedError extends ApiError {}

export class ForbiddenError extends ApiError {}

/**
 * 402 — the company has not bought this, or its trial has ended. Not a ForbiddenError on purpose: only the company's
 * owner can fix it by going live, so it never sends the reader to ask for a permission or dispatches `hris:forbidden`.
 */
export class NotEntitledError extends ApiError {}


/**
 * The backend could not be reached at all. Distinct from ServerError: "the API is down" leaves no trace in the
 * backend logs, so it carries no `requestId`.
 */
export class BackendUnavailableError extends ApiError {
  public constructor(message?: string, init: ApiErrorInit = {}) {
    super(message, { code: errorCodes.web.BACKEND_UNAVAILABLE, ...init });
  }
}

/** The server did not answer in the time a person waits for a page. */
export class RequestTimeoutError extends BackendUnavailableError {}

/** The class of a refusal by the status it came with, on the server and in the browser alike. Anything unlisted keeps its status. */
export const errorForStatus = (message: string, init: ApiErrorInit & { status: number }): ApiError => {
  switch (init.status) {
    case 400:
      return new BadRequestError(message, init);
    case 401:
      return new UnauthorizedError(message, init);
    case 402:
      return new NotEntitledError(message, init);
    case 403:
      return new ForbiddenError(message, init);
    case 404:
      return new NotFoundError(message, init);
    case 409:
      return new ConflictError(message, init);
    case 422:
      return new ValidationError(message, init);
    default:
      return new ServerError(message, init);
  }
};
