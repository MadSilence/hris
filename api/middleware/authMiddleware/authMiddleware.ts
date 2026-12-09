import { NextRequestHandler } from "@/api/utils/apiRequestWrapper";
import { NextRequest } from "next/server";
import { AuthErrorMessage, jwtService, UnauthorizedError } from "@/api/modules/auth/services/jwtService";
import { BackendUnavailableError } from "@/components/clients/exceptions";

export const withAuthMiddleware =
  <T>(handler: NextRequestHandler<T>) =>
    async (request: NextRequest, params: T) => {
      try {
        await jwtService.verifyToken();
      } catch (e) {
        // A bad token is an answer; an unreachable signing key is not. `verifyToken` reads the key from the backend's
        // JWKS, so an outage must not become a 401 — the session probe would log people out. jwtService throws
        // UnauthorizedError for every real token problem; anything else is infrastructure and answers 503.
        if (e instanceof UnauthorizedError) throw e;

        // Keep the key source's reason: the default message points at the token, which is not the problem here.
        const reason = e instanceof Error && e.message ? e.message : AuthErrorMessage.DEFAULT;

        throw new BackendUnavailableError(reason, { cause: e });
      }

      return handler(request, params);
    }
