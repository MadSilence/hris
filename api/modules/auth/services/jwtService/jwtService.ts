import { cookies, headers } from "next/headers";
import jsonwebtoken, { JsonWebTokenError, Jwt, JwtPayload, TokenExpiredError } from "jsonwebtoken";
import { jwksClient } from "@/api/clients/auth/jwksClient/jwksClient";
import publicConfig from "@/config/publicConfig";
import { AuthErrorMessage, UnauthorizedError } from "@/api/modules/auth/services/jwtService/unauthorizedError";
import { SigningKeyUnavailableError } from "@/api/modules/auth/services/jwtService/signingKeyUnavailableError";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

export type TokenPayload = JwtPayload & {
  email?: string;
  roles?: string[];
  permissions?: string[];
  modules?: string[];
};

export class JwtService {
  public async verifyToken(): Promise<TokenPayload> {
    try {
      const encodedToken = await this.getEncodedToken();
      const decoded = this.getDecodedToken(encodedToken);
      const publicKey = await this.getPublicKeyFromToken(decoded);

      return jsonwebtoken.verify(encodedToken, publicKey) as TokenPayload;
    } catch (e) {
      // An unreachable JWKS keeps its own class, so `withAuthMiddleware` can tell an outage from a dead session.
      if (e instanceof SigningKeyUnavailableError) throw e;

      throw e instanceof UnauthorizedError ? e : new UnauthorizedError(this.getErrorMessage(e), e);
    }
  }

  public getDecodedToken(token: string): Jwt {
    const decoded = jsonwebtoken.decode(token, { complete: true });
    if (!decoded) throw new UnauthorizedError(AuthErrorMessage.MALFORMED);
    return decoded as Jwt;
  }

  public async getEncodedToken(): Promise<string> {
    const cookieToken = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (cookieToken) return cookieToken;

    const authHeader = (await headers()).get("Authorization");
    const tokenPart = authHeader?.split(" ")?.[1];
    if (!tokenPart) {
      throw new UnauthorizedError(AuthErrorMessage.MALFORMED);
    }

    return tokenPart;
  }

  /**
   * Two failures that must not be merged: `SigningKeyNotFoundError` (the JWKS answered and does not know this `kid`)
   * is about the token and stays a 401; anything else means the key source could not be read at all.
   */
  private async getPublicKeyFromToken(jwt: Jwt) {
    try {
      const signingKey = await jwksClient.getSigningKey(jwt.header.kid);
      return signingKey.getPublicKey();
    } catch (e) {
      if (e instanceof Error && e.name === "SigningKeyNotFoundError") {
        throw new UnauthorizedError(AuthErrorMessage.INVALID, e);
      }

      throw new SigningKeyUnavailableError(
        `Cannot read the signing key from ${publicConfig.auth.issuerUri} — is the backend running?`,
        e,
      );
    }
  }

  private getErrorMessage(e: unknown): AuthErrorMessage {
    if (e instanceof TokenExpiredError) return AuthErrorMessage.EXPIRED;
    if (e instanceof JsonWebTokenError) return AuthErrorMessage.INVALID;
    return AuthErrorMessage.DEFAULT;
  }
}

export const jwtService = new JwtService();
export const getJwtService = () => jwtService;
