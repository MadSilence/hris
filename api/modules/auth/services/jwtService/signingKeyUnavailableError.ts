import { RootError } from "@/api/models/errors";

/**
 * The signing key could not be fetched — says nothing about the token, so it must not become a 401 (an outage would
 * log people out). Deliberately not an {@link UnauthorizedError}: `withAuthMiddleware` tells the two apart by class.
 */
export class SigningKeyUnavailableError extends RootError {
  public constructor(message?: string, cause?: unknown) {
    super("SigningKeyUnavailableError", message, cause);
  }
}
