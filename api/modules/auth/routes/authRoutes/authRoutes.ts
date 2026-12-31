import { LoginRequest } from "@/api/modules/auth/dto";
import { BadRequestError } from "@/components/clients/exceptions";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import type { SignInResult } from "@/api/modules/auth/services/sessionTokens";

export class AuthRoutes {
  /**
   * Returns both tokens. The refresh one comes back as a `Set-Cookie` addressed to this server, so
   * it has to be read off the response — see `hrisAuthSessionService`.
   */
  public async login(payload: LoginRequest, trustedDeviceToken?: string): Promise<SignInResult> {
    if (!payload?.email || !payload?.password) {
      throw new BadRequestError("Missing email or password");
    }
    // Only a company's own address has a login form; the root has no company to sign in to.
    if (!payload.subdomain) {
      throw new BadRequestError("Sign in at your company's address");
    }

    return hrisAuthSessionService.login(payload, trustedDeviceToken);
  }
}

export const authRoutes = new AuthRoutes();
